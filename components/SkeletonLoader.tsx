import React, { useEffect, useState } from 'react';
import { Animated, StyleSheet, View, type ViewStyle } from 'react-native';
import { COLORS, LIGHT_COLORS } from '@/constants/Colors';
import { useTheme } from '@/context/ThemeContext';

type SkeletonProps = {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: ViewStyle;
};

export function SkeletonBox({ width = '100%', height = 16, borderRadius = 8, style }: SkeletonProps) {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const [opacity] = useState(() => new Animated.Value(0.3));

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, { toValue: 0.7, duration: 800, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 0.3, duration: 800, useNativeDriver: true }),
      ]),
    );
    animation.start();
    return () => animation.stop();
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width: width as number,
          height,
          borderRadius,
          backgroundColor: isDark ? COLORS.surfaceLight : LIGHT_COLORS.surfaceLight,
          opacity,
        },
        style,
      ]}
    />
  );
}

export function SkeletonCard() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  return (
    <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.cardHeader}>
        <SkeletonBox width={36} height={36} borderRadius={18} />
        <View style={styles.cardHeaderText}>
          <SkeletonBox width={120} height={12} />
          <SkeletonBox width={80} height={10} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={60} height={24} borderRadius={7} />
      </View>
      <SkeletonBox width="90%" height={14} style={{ marginTop: 4 }} />
      <SkeletonBox width="70%" height={12} style={{ marginTop: 8 }} />
      <SkeletonBox width="60%" height={12} style={{ marginTop: 6 }} />
    </View>
  );
}

export function SkeletonRoadmapCard() {
  const { theme } = useTheme();
  const isDark = theme === 'dark';
  const colors = isDark ? COLORS : LIGHT_COLORS;

  return (
    <View style={[styles.roadmapCard, { backgroundColor: colors.surface, borderColor: colors.cardBorder }]}>
      <View style={styles.roadmapHeader}>
        <SkeletonBox width={37} height={37} borderRadius={12} />
        <View style={{ flex: 1 }}>
          <SkeletonBox width="80%" height={14} />
          <SkeletonBox width="50%" height={10} style={{ marginTop: 6 }} />
        </View>
        <SkeletonBox width={30} height={12} />
      </View>
    </View>
  );
}

export function SkeletonList({ count = 3, type = 'card' }: { count?: number; type?: 'card' | 'roadmap' }) {
  return (
    <View style={styles.list}>
      {Array.from({ length: count }).map((_, i) =>
        type === 'roadmap' ? <SkeletonRoadmapCard key={i} /> : <SkeletonCard key={i} />,
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 13,
  },
  cardHeaderText: {
    flex: 1,
  },
  roadmapCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
    marginBottom: 10,
    overflow: 'hidden',
  },
  roadmapHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
  },
  list: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
});
