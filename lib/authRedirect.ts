import { Platform } from 'react-native';
import * as Linking from 'expo-linking';

/** Use a browser route on web and the app scheme on native, matching Expo Router's callback route. */
export function getAuthRedirectUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return new URL('/auth/callback', window.location.origin).toString();
  }

  // Expo Go uses a temporary exp:// URL. The app's production scheme is not
  // registered in Expo Go, so prefer its runtime URL during QR-code testing.
  const runtimeRedirect = Linking.createURL('auth/callback');
  if (/^exps?:\/\//i.test(runtimeRedirect)) return runtimeRedirect;

  const configuredRedirect = process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL?.trim();
  return configuredRedirect || runtimeRedirect;
}

/** Prefer the public web app for password recovery so links also work on a device without the app installed. */
export function getPasswordResetRedirectUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return new URL('/auth/callback', window.location.origin).toString();
  }

  const webAppUrl = process.env.EXPO_PUBLIC_WEB_APP_URL?.trim();
  if (webAppUrl) {
    try {
      const parsed = new URL(webAppUrl);
      if (parsed.protocol === 'https:' || parsed.hostname === 'localhost') {
        const basePath = parsed.pathname.replace(/\/+$/, '');
        return new URL(`${basePath}/auth/callback`, parsed.origin).toString();
      }
    } catch {
      // Fall back to the native deep link when the optional web URL is not configured correctly.
    }
  }

  return getAuthRedirectUrl();
}

export function withTimeout<T>(request: PromiseLike<T>, durationMs: number, message: string): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    Promise.resolve(request),
    new Promise<T>((_, reject) => {
      timeout = setTimeout(() => reject(new Error(message)), durationMs);
    }),
  ]).finally(() => {
    if (timeout) clearTimeout(timeout);
  });
}
