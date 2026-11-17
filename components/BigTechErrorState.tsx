import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';
import { CyberMascot } from './CyberMascot';
import MicroPressable from './MicroPressable';
import { parseStandardError, type StandardErrorCode } from '@/lib/networkErrors';
import { translate, type Language } from '@/constants/translations';

type BigTechErrorStateProps = {
  error?: unknown;
  errorCode?: StandardErrorCode;
  title?: string;
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
  language?: Language;
  compact?: boolean;
};

export default function BigTechErrorState({
  error,
  errorCode,
  title,
  message,
  onRetry,
  retryLabel,
  language = 'ID',
  compact = false,
}: BigTechErrorStateProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  const errorInfo = parseStandardError(error, errorCode ?? 'ERR_NETWORK_DISCONNECTED');
  const displayCode = errorCode ?? errorInfo.code;

  const t = (key: string) => translate(language, key);

  const displayTitle = title ?? t(errorInfo.titleKey);
  const displayMessage = message ?? t(errorInfo.messageKey);
  const displayRetry = retryLabel ?? t('retryText');

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      {/* Sleeping Mascot with animated Zzz */}
      <View style={styles.mascotWrapper}>
        <CyberMascot size={compact ? 68 : 88} status="sleeping" animated />
      </View>

      {/* Monospace Error Code Tag */}
      <View style={[styles.badgeContainer, { backgroundColor: isDark ? '#1F2937' : '#E5E7EB', borderColor: isDark ? '#374151' : '#D1D5DB' }]}>
        <View style={[styles.statusDot, { backgroundColor: COLORS.warning }]} />
        <Text style={[styles.codeText, { color: isDark ? '#9CA3AF' : '#4B5563' }]}>
          {displayCode}
        </Text>
      </View>

      {/* Title & Description */}
      <Text style={[styles.title, { color: colors.textPrimary }, compact && styles.titleCompact]}>
        {displayTitle}
      </Text>
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {displayMessage}
      </Text>

      {/* Diagnostics Bar */}
      <View style={[styles.diagBar, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
        <View style={styles.diagItem}>
          <Feather name="wifi-off" size={13} color={COLORS.warning} />
          <Text style={[styles.diagText, { color: colors.textMuted }]}>
            {t('mascot_sleeping_hint')}
          </Text>
        </View>
        <Text style={[styles.diagTime, { color: colors.textMuted }]}>
          {errorInfo.timestamp}
        </Text>
      </View>

      {/* MicroPressable Retry Action */}
      {onRetry && (
        <MicroPressable
          onPress={onRetry}
          haptic
          hapticType="medium"
          style={[styles.retryButton, { backgroundColor: COLORS.cyan }]}
        >
          <Feather name="refresh-cw" size={16} color={COLORS.background} />
          <Text style={styles.retryText}>{displayRetry}</Text>
        </MicroPressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 36,
    width: '100%',
    maxWidth: 520,
    alignSelf: 'center',
  },
  containerCompact: {
    paddingVertical: 18,
    paddingHorizontal: 16,
  },
  mascotWrapper: {
    marginBottom: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    borderWidth: 1,
    marginBottom: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  codeText: {
    fontFamily: 'SpaceMono',
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  title: {
    fontSize: 19,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  titleCompact: {
    fontSize: 16,
    marginBottom: 6,
  },
  message: {
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginBottom: 16,
    paddingHorizontal: 12,
  },
  diagBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    marginBottom: 18,
  },
  diagItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    flex: 1,
  },
  diagText: {
    fontSize: 11,
    fontWeight: '500',
  },
  diagTime: {
    fontSize: 11,
    fontFamily: 'SpaceMono',
  },
  retryButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
    minWidth: 160,
    elevation: 2,
    shadowColor: COLORS.cyan,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
  },
  retryText: {
    color: COLORS.background,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 0.3,
  },
});
