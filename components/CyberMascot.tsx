import { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '@/constants/Colors';

type CyberMascotProps = {
  size?: number;
  animated?: boolean;
};

export function CyberMascot({ size = 72, animated = true }: CyberMascotProps) {
  const [bob] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (!animated) return;
    const motion = Animated.loop(Animated.sequence([
      Animated.timing(bob, { toValue: -size * 0.055, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      Animated.timing(bob, { toValue: 0, duration: 1100, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
    ]));
    motion.start();
    return () => motion.stop();
  }, [animated, bob, size]);

  return (
    <Animated.View
      accessible={false}
      style={[styles.frame, { width: size, height: size * 1.1 }, animated && { transform: [{ translateY: bob }] }]}
    >
      <View style={[styles.glow, { width: size * 0.96, height: size * 0.7, top: size * 0.1 }]} />
      <View style={[styles.ear, { width: size * 0.1, height: size * 0.2, left: size * 0.03, top: size * 0.34 }]} />
      <View style={[styles.ear, { width: size * 0.1, height: size * 0.2, right: size * 0.03, top: size * 0.34 }]} />
      <View style={[styles.head, { width: size * 0.78, height: size * 0.6, left: size * 0.11, top: size * 0.12, borderRadius: size * 0.22 }]}>
        <View style={[styles.eye, { width: size * 0.09, height: size * 0.13, left: size * 0.16, top: size * 0.22, borderRadius: size * 0.08 }]} />
        <View style={[styles.eye, { width: size * 0.09, height: size * 0.13, right: size * 0.16, top: size * 0.22, borderRadius: size * 0.08 }]} />
        <View style={[styles.mouth, { width: size * 0.18, height: size * 0.035, bottom: size * 0.1, borderRadius: size * 0.03 }]} />
      </View>
      <View style={[styles.arm, { width: size * 0.13, height: size * 0.18, left: size * 0.18, top: size * 0.75 }]} />
      <View style={[styles.arm, { width: size * 0.13, height: size * 0.18, right: size * 0.18, top: size * 0.75 }]} />
      <View style={[styles.body, { width: size * 0.42, height: size * 0.28, left: size * 0.29, top: size * 0.7, borderRadius: size * 0.1 }]}>
        <Feather name="shield" size={size * 0.2} color={COLORS.cyan} />
      </View>
      <View style={[styles.foot, { width: size * 0.16, height: size * 0.08, left: size * 0.31, bottom: size * 0.02 }]} />
      <View style={[styles.foot, { width: size * 0.16, height: size * 0.08, right: size * 0.31, bottom: size * 0.02 }]} />
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  frame: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', borderRadius: 999, backgroundColor: '#00E5FF12' },
  ear: { position: 'absolute', backgroundColor: '#12303B', borderWidth: 1.5, borderColor: COLORS.cyan, borderRadius: 8 },
  head: {
    position: 'absolute',
    backgroundColor: '#0B1720',
    borderWidth: 2,
    borderColor: COLORS.cyan,
    shadowColor: COLORS.cyan,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  eye: { position: 'absolute', backgroundColor: COLORS.cyan, shadowColor: COLORS.cyan, shadowOpacity: 0.8, shadowRadius: 5, elevation: 2 },
  mouth: { position: 'absolute', alignSelf: 'center', backgroundColor: '#3D8491' },
  arm: { position: 'absolute', backgroundColor: '#12303B', borderWidth: 1, borderColor: '#00E5FF88', borderRadius: 10 },
  body: { position: 'absolute', backgroundColor: '#12303B', borderWidth: 1, borderColor: '#00E5FF88', alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', backgroundColor: '#1C4553', borderRadius: 8 },
});
