/**
 * Utility functions for safe, locale-aware date and time formatting.
 * Handles invalid date strings gracefully and respects language selection.
 */

export function formatDisplayDate(
  dateValue: string | number | Date | null | undefined,
  language: string = 'ID'
): string {
  if (!dateValue) return '';
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    const lang = (language || 'ID').toUpperCase();
    const locale = lang === 'ZH' ? 'zh-CN' : lang === 'EN' ? 'en-US' : 'id-ID';
    return d.toLocaleDateString(locale, {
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
  language: string = 'ID'
): string {
  if (!dateValue) return '';
  try {
    const d = new Date(dateValue);
    if (isNaN(d.getTime())) return '';
    const lang = (language || 'ID').toUpperCase();
    const locale = lang === 'ZH' ? 'zh-CN' : lang === 'EN' ? 'en-US' : 'id-ID';
    return d.toLocaleString(locale, {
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
