import React, { useMemo } from 'react';
import Markdown from 'react-native-markdown-display';
import { StyleSheet } from 'react-native';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';

export default function MarkdownRenderer({
  content,
  dark,
}: {
  content: string;
  dark?: boolean;
}) {
  const { theme } = useTheme();
  const isDark = dark !== undefined ? dark : theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  const markdownStyles = useMemo(
    () =>
      StyleSheet.create({
        body: { color: colors.textPrimary, fontSize: 15, lineHeight: 24 },
        heading1: { color: colors.textPrimary, fontWeight: '800', marginTop: 18, marginBottom: 8, fontSize: 20 },
        heading2: { color: colors.textPrimary, fontWeight: '700', marginTop: 16, marginBottom: 7, fontSize: 18 },
        heading3: { color: colors.textPrimary, fontWeight: '700', marginTop: 14, marginBottom: 6, fontSize: 16 },
        paragraph: { color: colors.textSecondary, fontSize: 15, lineHeight: 24, marginBottom: 12 },
        code_inline: {
          color: COLORS.cyan,
          backgroundColor: isDark ? '#0D1117' : '#F1F5F9',
          fontFamily: 'SpaceMono',
          paddingHorizontal: 6,
          paddingVertical: 2,
          borderRadius: 4,
          fontSize: 13,
        },
        code_block: {
          color: isDark ? '#E6EDE2' : '#0F172A',
          backgroundColor: isDark ? '#0D1117' : '#F8FAFC',
          borderColor: colors.cardBorder,
          borderWidth: 1,
          borderRadius: 8,
          padding: 12,
          fontFamily: 'SpaceMono',
          fontSize: 13,
          marginVertical: 8,
        },
        fence: {
          color: isDark ? '#E6EDE2' : '#0F172A',
          backgroundColor: isDark ? '#0D1117' : '#F8FAFC',
          borderColor: colors.cardBorder,
          borderWidth: 1,
          borderRadius: 8,
          padding: 12,
          fontFamily: 'SpaceMono',
          fontSize: 13,
          marginVertical: 8,
        },
        link: { color: COLORS.cyan, textDecorationLine: 'underline' },
        blockquote: {
          borderLeftColor: COLORS.cyan,
          borderLeftWidth: 3,
          backgroundColor: isDark ? '#0D1117' : '#F8FAFC',
          paddingHorizontal: 12,
          paddingVertical: 4,
          marginVertical: 8,
        },
        bullet_list: { color: colors.textSecondary, marginVertical: 6 },
        ordered_list: { color: colors.textSecondary, marginVertical: 6 },
        list_item: { marginVertical: 3 },
      }),
    [colors, isDark]
  );

  return <Markdown style={markdownStyles}>{content}</Markdown>;
}
