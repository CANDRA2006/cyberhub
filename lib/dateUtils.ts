/**
 * Utility functions for safe, locale-aware date and time formatting.
 * Handles invalid date strings gracefully and respects language selection.
 */

function getLocale(language: string): string {
  const lang = (language || 'ID').toUpperCase();
  return lang === 'ZH' ? 'zh-CN' : lang === 'EN' ? 'en-US' : 'id-ID';
}

export function formatDisplayDate(
  dateValue: string | number | Date | null | undefined,
  language: string = 'ID',
): string {
  if (!dateValue) return '';
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString(getLocale(language), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return '';
  }
}

export function formatDisplayDateTime(
  dateValue: string | number | Date | null | undefined,
  language: string = 'ID',
): string {
  if (!dateValue) return '';
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleString(getLocale(language), {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export function formatDisplayTime(
  dateValue: string | number | Date | null | undefined,
  language: string = 'ID',
  includeSeconds = false,
): string {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return '';
  try {
    return d.toLocaleTimeString(getLocale(language), {
      hour: '2-digit',
      minute: '2-digit',
      ...(includeSeconds ? { second: '2-digit' } : {}),
    });
  } catch {
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const ss = String(d.getSeconds()).padStart(2, '0');
    return includeSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
  }
}

export function formatShortDisplayDate(
  dateValue: string | number | Date | null | undefined,
  language: string = 'ID',
): string {
  if (!dateValue) return '';
  const d = new Date(dateValue);
  if (isNaN(d.getTime())) return '';
  try {
    return d.toLocaleDateString(getLocale(language), {
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return `${d.getMonth() + 1}/${d.getDate()}`;
  }
}
