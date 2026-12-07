import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import test from 'node:test';

const [modulesSource, quizzesSource, referencesSource, extensionsSource] = await Promise.all([
  readFile(new URL('../constants/learningModules.ts', import.meta.url), 'utf8'),
  readFile(new URL('../constants/learningQuizzes.ts', import.meta.url), 'utf8'),
  readFile(new URL('../constants/learningReferences.ts', import.meta.url), 'utf8'),
  readFile(new URL('../constants/learningExtensions.ts', import.meta.url), 'utf8'),
]);

const moduleIds = [...modulesSource.matchAll(/createModule\(\{\s*id: '([^']+)'/g)].map((match) => match[1]);
const quizIds = [...quizzesSource.matchAll(/^  '([^']+)': \{/gm)].map((match) => match[1]);
const referenceIds = [...referencesSource.matchAll(/^  '([^']+)': \[/gm)].map((match) => match[1]);
const extensionIds = [...extensionsSource.matchAll(/^  '([^']+)': \{/gm)].map((match) => match[1]);

test('curriculum has 12 modules in each of the four focus areas', () => {
  assert.equal(moduleIds.length, 48);
  assert.equal(new Set(moduleIds).size, moduleIds.length, 'module ids must be unique');

  for (const prefix of ['web-', 'forensics-', 'crypto-', 'network-']) {
    assert.equal(moduleIds.filter((id) => id.startsWith(prefix)).length, 12, `${prefix} focus must contain 12 modules`);
  }
});

test('every module has a quiz, references, and a depth extension', () => {
  for (const id of moduleIds) {
    assert.ok(quizIds.includes(id), `${id} is missing a quiz`);
    assert.ok(referenceIds.includes(id), `${id} is missing references`);
    assert.ok(extensionIds.includes(id), `${id} is missing its applied-study extension`);
  }
  assert.equal(quizIds.length, moduleIds.length, 'quiz map must not contain orphan entries');
  assert.equal(referenceIds.length, moduleIds.length, 'reference map must not contain orphan entries');
  assert.equal(extensionIds.length, moduleIds.length, 'extension map must not contain orphan entries');
});

test('each applied-study extension includes at least two substantial paragraphs', () => {
  const entries = [...extensionsSource.matchAll(/^  '([^']+)': \{([\s\S]*?)^  \},?/gm)];
  assert.equal(entries.length, moduleIds.length);

  for (const [, id, body] of entries) {
    const paragraphs = body.match(/paragraphs:\s*\[([\s\S]*?)\]/)?.[1];
    assert.ok(paragraphs, `${id} extension has no paragraphs`);
    const paragraphCount = [...paragraphs.matchAll(/'[^']+'/g)].length;
    assert.ok(paragraphCount >= 2, `${id} extension needs at least two paragraphs`);
    assert.ok(body.includes('title:'), `${id} extension needs a title`);
  }
});

test('every focus area has a complete set of module-to-extension mappings', () => {
  assert.deepEqual([...new Set(moduleIds.map((id) => id.split('-')[0]))].sort(), ['crypto', 'forensics', 'network', 'web']);
  assert.deepEqual([...new Set(extensionIds)].sort(), [...moduleIds].sort());
});
