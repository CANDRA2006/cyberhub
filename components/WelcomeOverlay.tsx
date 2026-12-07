import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import type { Language } from '@/constants/translations';
import { CyberMascot } from '@/components/CyberMascot';

const COPY: Record<Language, { eyebrow: string; title: string; subtitle: string; status: string }> = {
  ID: {
    eyebrow: 'CYBERHUB • RUANG BELAJAR SIBER',
    title: 'Selamat datang!',
    subtitle: 'Belajar aman. Bertumbuh bersama.',
    status: 'SIAP MENJELAJAH',
  },
  EN: {
    eyebrow: 'CYBERHUB • CYBER LEARNING SPACE',
    title: 'Welcome back!',
    subtitle: 'Learn safely. Grow together.',
    status: 'READY TO EXPLORE',
  },
  ZH: {
    eyebrow: 'CYBERHUB • 网络安全学习空间',
    title: '欢迎！',
    subtitle: '安全学习，一起成长。',
    status: '准备开始',
  },
};

export default function WelcomeOverlay({
  isDark,
  language,
  onFinish,
}: {
  isDark: boolean;
  language: Language;
  onFinish: () => void;
}) {
  const opacity = useState(() => new Animated.Value(0))[0];
  const lift = useState(() => new Animated.Value(16))[0];
  const onFinishRef = useRef(onFinish);
  const colors = isDark ? COLORS : LIGHT_COLORS;
  const copy = COPY[language];

  useEffect(() => {
    onFinishRef.current = onFinish;
  }, [onFinish]);

  useEffect(() => {
    const welcomeMotion = Animated.sequence([
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 340, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
        Animated.timing(lift, { toValue: 0, duration: 420, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
      ]),
      Animated.delay(1750),
      Animated.timing(opacity, { toValue: 0, duration: 320, easing: Easing.in(Easing.quad), useNativeDriver: true }),
    ]);
    welcomeMotion.start(({ finished }) => {
      if (finished) onFinishRef.current();
    });

    return () => welcomeMotion.stop();
  }, [lift, opacity]);

  return (
    <Animated.View
      pointerEvents="none"
      accessibilityViewIsModal
      accessibilityLabel={`${copy.title} ${copy.subtitle}`}
      style={[
        styles.overlay,
        { backgroundColor: colors.background, opacity },
      ]}
    >
      <View style={[styles.glow, styles.glowTop, { backgroundColor: isDark ? '#00E5FF12' : '#00A9B810' }]} />
      <View style={[styles.glow, styles.glowBottom, { backgroundColor: isDark ? '#10B98110' : '#10B9810D' }]} />

      <Animated.View style={[styles.content, { transform: [{ translateY: lift }] }]}>
        <View style={styles.eyebrowRow}>
          <View style={styles.liveDot} />
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>{copy.eyebrow}</Text>
        </View>

        <View style={styles.mascotStage}>
          <View style={[styles.mascotHalo, { borderColor: isDark ? '#00E5FF24' : '#00A9B824' }]} />
          <CyberMascot size={112} status="welcome" animated />
        </View>

        <Text style={[styles.title, { color: colors.textPrimary }]}>{copy.title}</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>{copy.subtitle}</Text>

        <View style={[styles.statusPill, { backgroundColor: isDark ? '#00E5FF12' : '#00A9B812', borderColor: isDark ? '#00E5FF30' : '#00A9B830' }]}>
          <Text style={styles.statusText}>{copy.status}</Text>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFill,
    zIndex: 1000,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glow: { position: 'absolute', width: 290, height: 290, borderRadius: 145 },
  glowTop: { top: -110, right: -125 },
  glowBottom: { bottom: -145, left: -115 },
  content: { alignItems: 'center', paddingHorizontal: 26, maxWidth: 480 },
  eyebrowRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 22 },
  liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: COLORS.emerald },
  eyebrow: { fontSize: 10, fontWeight: '800', letterSpacing: 1.35, textAlign: 'center' },
  mascotStage: { width: 190, height: 180, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  mascotHalo: { position: 'absolute', width: 164, height: 164, borderRadius: 82, borderWidth: 1, backgroundColor: '#00E5FF06' },
  title: { fontSize: 30, fontWeight: '900', letterSpacing: -0.7, textAlign: 'center' },
  subtitle: { fontSize: 14, lineHeight: 21, textAlign: 'center', marginTop: 7 },
  statusPill: { marginTop: 24, borderWidth: 1, borderRadius: 999, paddingHorizontal: 13, paddingVertical: 7 },
  statusText: { color: COLORS.cyan, fontSize: 9, fontWeight: '900', letterSpacing: 1.2 },
});
