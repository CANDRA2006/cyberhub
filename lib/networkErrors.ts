export type StandardErrorCode =
  | 'ERR_NETWORK_DISCONNECTED'
  | 'ERR_CONNECTION_TIMED_OUT'
  | 'ERR_SERVICE_UNAVAILABLE'
  | 'HTTP_500_INTERNAL_ERROR'
  | 'HTTP_404_NOT_FOUND'
  | 'PGRST301_DB_UNREACHABLE'
  | 'ERR_AUTH_SESSION_EXPIRED'
  | 'ERR_RATE_LIMITED'
  | 'ERR_UNKNOWN_FAULT';

export type DiagnosticErrorInfo = {
  code: StandardErrorCode;
  titleKey: string;
  messageKey: string;
  technicalDetail: string;
  isOffline: boolean;
  timestamp: string;
};

export function parseStandardError(error: unknown, fallbackCode: StandardErrorCode = 'ERR_NETWORK_DISCONNECTED'): DiagnosticErrorInfo {
  const timestamp = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  let rawMessage = '';
  let errorCode: StandardErrorCode = fallbackCode;
  let isOffline = false;

  if (typeof error === 'string') {
    rawMessage = error;
  } else if (error instanceof Error) {
    rawMessage = error.message;
  } else if (typeof error === 'object' && error !== null) {
    const obj = error as Record<string, unknown>;
    rawMessage = String(obj.message || obj.error_description || obj.error || JSON.stringify(obj));
    if (obj.code) {
      const c = String(obj.code);
      if (c === 'PGRST301' || c === 'PGRST205' || c === '42P01') {
        errorCode = 'PGRST301_DB_UNREACHABLE';
      } else if (c === '42501') {
        errorCode = 'ERR_AUTH_SESSION_EXPIRED';
      }
    }
  }

  const lower = rawMessage.toLowerCase();

  if (
    lower.includes('network request failed') ||
    lower.includes('failed to fetch') ||
    lower.includes('networkerror') ||
    lower.includes('offline') ||
    lower.includes('internet') ||
    lower.includes('net::err') ||
    lower.includes('enotfound') ||
    lower.includes('econnrefused')
  ) {
    errorCode = 'ERR_NETWORK_DISCONNECTED';
    isOffline = true;
  } else if (lower.includes('timeout') || lower.includes('timed out') || lower.includes('abort')) {
    errorCode = 'ERR_CONNECTION_TIMED_OUT';
    isOffline = true;
  } else if (lower.includes('503') || lower.includes('service unavailable')) {
    errorCode = 'ERR_SERVICE_UNAVAILABLE';
  } else if (lower.includes('500') || lower.includes('internal server error')) {
    errorCode = 'HTTP_500_INTERNAL_ERROR';
  } else if (lower.includes('404') || lower.includes('not found')) {
    errorCode = 'HTTP_404_NOT_FOUND';
  } else if (lower.includes('rate limit') || lower.includes('429')) {
    errorCode = 'ERR_RATE_LIMITED';
  } else if (lower.includes('unauthorized') || lower.includes('session expired') || lower.includes('jwt')) {
    errorCode = 'ERR_AUTH_SESSION_EXPIRED';
  }

  let titleKey = 'error_network_title';
  let messageKey = 'error_network_desc';

  switch (errorCode) {
    case 'ERR_NETWORK_DISCONNECTED':
      titleKey = 'error_network_title';
      messageKey = 'error_network_desc';
      isOffline = true;
      break;
    case 'ERR_CONNECTION_TIMED_OUT':
      titleKey = 'error_timeout_title';
      messageKey = 'error_timeout_desc';
      isOffline = true;
      break;
    case 'ERR_SERVICE_UNAVAILABLE':
    case 'PGRST301_DB_UNREACHABLE':
      titleKey = 'error_service_title';
      messageKey = 'error_service_desc';
      break;
    case 'HTTP_500_INTERNAL_ERROR':
      titleKey = 'error_server_title';
      messageKey = 'error_server_desc';
      break;
    case 'ERR_RATE_LIMITED':
      titleKey = 'error_ratelimit_title';
      messageKey = 'error_ratelimit_desc';
      break;
    case 'ERR_AUTH_SESSION_EXPIRED':
      titleKey = 'error_auth_title';
      messageKey = 'error_auth_desc';
      break;
    default:
      titleKey = 'error_unknown_title';
      messageKey = 'error_unknown_desc';
      break;
  }

  return {
    code: errorCode,
    titleKey,
    messageKey,
    technicalDetail: rawMessage || errorCode,
    isOffline,
    timestamp,
  };
}
