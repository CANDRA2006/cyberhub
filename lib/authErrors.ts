type AuthFailure = {
  message?: string;
  code?: string;
  status?: number;
};

type Translate = (key: string) => string;
type AuthAction = 'register' | 'login' | 'resend' | 'reset' | 'verify' | 'verifyCode';

/** Maps Supabase/provider errors to safe copy without exposing raw server details. */
export function getFriendlyAuthError(error: AuthFailure | unknown, action: AuthAction, t: Translate) {
  const failure = error && typeof error === 'object' ? error as AuthFailure : {};
  const message = typeof failure.message === 'string' ? failure.message.toLowerCase() : '';
  const code = typeof failure.code === 'string' ? failure.code.toLowerCase() : '';

  if (code === 'email_not_confirmed' || message.includes('email not confirmed')) return t('auth_error_unverified');
  if (code === '23505' || message.includes('username already') || message.includes('duplicate key')) return t('auth_error_username_race');
  if (failure.status === 429 || code.includes('rate') || message.includes('rate limit') || message.includes('too many requests')) return t('auth_error_rate_limit');
  if (message.includes('timed out') || message.includes('timeout')) return t('auth_error_timeout');
  if (message.includes('redirect') && (message.includes('not allowed') || message.includes('mismatch') || message.includes('invalid'))) return t('auth_error_redirect');
  if (message.includes('provider') && (message.includes('not enabled') || message.includes('unsupported'))) return t('auth_error_google_setup');
  if (message.includes('invalid token') || message.includes('expired') || message.includes('otp')) return t(action === 'verifyCode' ? 'auth_error_verification_code' : 'auth_error_verification_link');
  if (message.includes('fetch') || message.includes('network') || message.includes('offline') || message.includes('failed to connect')) return t('auth_error_network');
  if (message.includes('password') && (message.includes('weak') || message.includes('length'))) return t('auth_error_password');
  if (action === 'login' && (code === 'invalid_credentials' || message.includes('invalid login credentials') || message.includes('user not found'))) return t('auth_error_credentials');
  if (action === 'register' && (code === 'user_already_exists' || message.includes('already registered') || message.includes('already exists'))) return t('auth_error_register');
  if (action === 'verify') return t('auth_error_verification_link');
  if (action === 'verifyCode') return t('auth_error_verification_code');
  if (action === 'reset') return t('auth_error_reset');
  return t(action === 'register' ? 'auth_error_register' : 'auth_error_generic');
}
