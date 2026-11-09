import { Platform } from 'react-native';
import * as Linking from 'expo-linking';

/** Use a browser route on web and the app scheme on native, matching Expo Router's callback route. */
export function getAuthRedirectUrl() {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    return new URL('/auth/callback', window.location.origin).toString();
  }

  const configuredRedirect = process.env.EXPO_PUBLIC_AUTH_REDIRECT_URL?.trim();
  return configuredRedirect || Linking.createURL('auth/callback');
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
