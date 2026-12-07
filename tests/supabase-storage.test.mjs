import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import Module, { createRequire } from 'node:module';
import path from 'node:path';
import test from 'node:test';
import ts from 'typescript';

const require = createRequire(import.meta.url);
const modulePath = path.resolve('lib/supabase.ts');
const source = readFileSync(modulePath, 'utf8');
const compiled = ts.transpileModule(source, {
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    esModuleInterop: true,
  },
}).outputText;

function loadStorageAdapter({ secureStoreUnavailable = false, initialAsyncStorage = new Map() } = {}) {
  const asyncValues = new Map(initialAsyncStorage);
  const secureValues = new Map();
  const asyncStorage = {
    async getItem(key) { return asyncValues.get(key) ?? null; },
    async setItem(key, value) { asyncValues.set(key, value); },
    async removeItem(key) { asyncValues.delete(key); },
  };
  const secureStore = {
    async getItemAsync(key) { return secureValues.get(key) ?? null; },
    async setItemAsync(key, value) {
      if (secureStoreUnavailable) throw new Error('SecureStore unavailable');
      secureValues.set(key, value);
    },
    async deleteItemAsync(key) { secureValues.delete(key); },
  };
  const mocks = {
    'react-native-url-polyfill/auto': {},
    '@react-native-async-storage/async-storage': { __esModule: true, default: asyncStorage },
    '@supabase/supabase-js': { createClient: () => ({}) },
    'expo-secure-store': secureStore,
    'react-native': { Platform: { OS: 'android' } },
  };
  const testModule = new Module(modulePath);
  testModule.filename = modulePath;
  testModule.paths = Module._nodeModulePaths(path.dirname(modulePath));
  const originalLoad = Module._load;
  const previousUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const previousKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'eyJ.test';
  Module._load = function loadWithMocks(request, parent, isMain) {
    return Object.hasOwn(mocks, request) ? mocks[request] : originalLoad.call(this, request, parent, isMain);
  };
  try {
    testModule._compile(compiled, modulePath);
  } finally {
    Module._load = originalLoad;
    if (previousUrl === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    else process.env.EXPO_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = previousKey;
  }

  return { adapter: testModule.exports.LargeSecureStoreAdapter, asyncValues, secureValues };
}

test('keeps the AsyncStorage session when migration to SecureStore fails', async () => {
  const legacySession = JSON.stringify({ access_token: 'legacy-session' });
  const { adapter, asyncValues } = loadStorageAdapter({
    secureStoreUnavailable: true,
    initialAsyncStorage: new Map([['auth-session', legacySession]]),
  });

  assert.equal(await adapter.getItem('auth-session'), legacySession);
  assert.equal(asyncValues.get('auth-session'), legacySession);
  assert.equal(await adapter.getItem('auth-session'), legacySession);
});

test('migrates a legacy session to SecureStore and removes the fallback copy', async () => {
  const legacySession = JSON.stringify({ access_token: 'secure-session' });
  const { adapter, asyncValues, secureValues } = loadStorageAdapter({
    initialAsyncStorage: new Map([['auth-session', legacySession]]),
  });

  assert.equal(await adapter.getItem('auth-session'), legacySession);
  assert.equal(asyncValues.has('auth-session'), false);
  assert.equal(secureValues.get('auth-session.0'), legacySession);
  assert.equal(await adapter.getItem('auth-session'), legacySession);
});

test('stores and reloads sessions split across SecureStore-sized chunks', async () => {
  const { adapter, secureValues } = loadStorageAdapter();
  const session = 'x'.repeat(4000);

  await adapter.setItem('auth-session', session);

  assert.equal(secureValues.get('auth-session.0').length, 1800);
  assert.equal(secureValues.get('auth-session.1').length, 1800);
  assert.equal(secureValues.get('auth-session.2').length, 400);
  assert.equal(await adapter.getItem('auth-session'), session);
});
