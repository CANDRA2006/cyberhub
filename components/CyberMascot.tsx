import React, { useEffect, useState } from 'react';
import { Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS } from '@/constants/Colors';

export type MascotStatus = 'awake' | 'sleeping' | 'error' | 'thinking' | 'welcome';

type CyberMascotProps = {
  size?: number;
  animated?: boolean;
  status?: MascotStatus;
};

export function CyberMascot({ size = 72, animated = true, status = 'awake' }: CyberMascotProps) {
  const isSleeping = status === 'sleeping';
  const isError = status === 'error';
  const isWelcome = status === 'welcome';
  // Breathing / bobbing animation
  const bob = useState(() => new Animated.Value(0))[0];

  // Sleeping Zzz animations
  const z1Anim = useState(() => new Animated.Value(0))[0];
  const z2Anim = useState(() => new Animated.Value(0))[0];
  const z3Anim = useState(() => new Animated.Value(0))[0];
  const wave = useState(() => new Animated.Value(0))[0];

  useEffect(() => {
    if (!animated) return;

    // Bobbing/breathing motion: slower and deeper when sleeping
    const duration = isSleeping ? 2400 : 1100;
    const motion = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, {
          toValue: isSleeping ? -size * 0.03 : -size * 0.055,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(bob, {
          toValue: 0,
          duration,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    motion.start();

    // Zzz float animation loop for sleeping status
    let zMotion: Animated.CompositeAnimation | null = null;
    if (isSleeping) {
      const createZSequence = (anim: Animated.Value, delay: number) =>
        Animated.sequence([
          Animated.delay(delay),
          Animated.loop(
            Animated.sequence([
              Animated.timing(anim, {
                toValue: 1,
                duration: 2200,
                easing: Easing.out(Easing.ease),
                useNativeDriver: true,
              }),
              Animated.timing(anim, {
                toValue: 0,
                duration: 0,
                useNativeDriver: true,
              }),
            ]),
          ),
        ]);

      zMotion = Animated.parallel([
        createZSequence(z1Anim, 0),
        createZSequence(z2Anim, 700),
        createZSequence(z3Anim, 1400),
      ]);
      zMotion.start();
    }

    return () => {
      motion.stop();
      if (zMotion) zMotion.stop();
    };
  }, [animated, bob, isSleeping, size, z1Anim, z2Anim, z3Anim]);

  useEffect(() => {
    if (!animated || !isWelcome) {
      wave.setValue(0);
      return;
    }

    const waveMotion = Animated.loop(
      Animated.sequence([
        Animated.timing(wave, { toValue: 1, duration: 190, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
        Animated.timing(wave, { toValue: 0, duration: 190, easing: Easing.inOut(Easing.ease), useNativeDriver: true }),
      ]),
      { iterations: 5 },
    );
    waveMotion.start();
    return () => waveMotion.stop();
  }, [animated, isWelcome, wave]);

  // Color theme adjustments for status
  const primaryAccent = isError ? COLORS.warning : isSleeping ? '#4E7A8A' : COLORS.cyan;
  const glowColor = isError ? '#F59E0B18' : isSleeping ? '#00E5FF08' : '#00E5FF16';
  const earColor = isSleeping ? '#0E222A' : '#12303B';
  const headColor = isSleeping ? '#081016' : '#0B1720';

  return (
    <View style={[styles.container, { width: size * 1.25, height: size * 1.2 }]}>
      {/* Animated floating Zzz bubbles for sleeping mascot */}
      {isSleeping && (
        <View style={[styles.zzzContainer, { left: size * 0.62, top: -size * 0.15, width: size * 0.6, height: size * 0.55 }]}>
          <Animated.View
            style={[
              styles.zCharWrapper,
              {
                opacity: z1Anim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.9, 0.8, 0] }),
                transform: [
                  { translateY: z1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.4] }) },
                  { translateX: z1Anim.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.12] }) },
                  { scale: z1Anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.6, 0.9, 1.1] }) },
                ],
              },
            ]}
          >
            <Text style={[styles.zText, { fontSize: size * 0.22, color: COLORS.cyan }]}>Z</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.zCharWrapper,
              {
                opacity: z2Anim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.85, 0.7, 0] }),
                transform: [
                  { translateY: z2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.45] }) },
                  { translateX: z2Anim.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.18] }) },
                  { scale: z2Anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.5, 0.75, 0.95] }) },
                ],
              },
            ]}
          >
            <Text style={[styles.zText, { fontSize: size * 0.17, color: '#38BDF8' }]}>z</Text>
          </Animated.View>

          <Animated.View
            style={[
              styles.zCharWrapper,
              {
                opacity: z3Anim.interpolate({ inputRange: [0, 0.2, 0.8, 1], outputRange: [0, 0.8, 0.6, 0] }),
                transform: [
                  { translateY: z3Anim.interpolate({ inputRange: [0, 1], outputRange: [0, -size * 0.48] }) },
                  { translateX: z3Anim.interpolate({ inputRange: [0, 1], outputRange: [0, size * 0.22] }) },
                  { scale: z3Anim.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0.4, 0.65, 0.8] }) },
                ],
              },
            ]}
          >
            <Text style={[styles.zText, { fontSize: size * 0.14, color: '#818CF8' }]}>z</Text>
          </Animated.View>
        </View>
      )}

      {/* Main Mascot Frame */}
      <Animated.View
        accessible={false}
        style={[
          styles.frame,
          { width: size, height: size * 1.1 },
          animated && { transform: [{ translateY: bob }] },
        ]}
      >
        {/* Ambient Glow */}
        <View style={[styles.glow, { width: size * 0.96, height: size * 0.7, top: size * 0.1, backgroundColor: glowColor }]} />

        {/* Antennas / Ears */}
        <View style={[styles.ear, { width: size * 0.1, height: size * 0.2, left: size * 0.03, top: size * 0.34, borderColor: primaryAccent, backgroundColor: earColor }]} />
        <View style={[styles.ear, { width: size * 0.1, height: size * 0.2, right: size * 0.03, top: size * 0.34, borderColor: primaryAccent, backgroundColor: earColor }]} />

        {/* Head */}
        <View
          style={[
            styles.head,
            {
              width: size * 0.78,
              height: size * 0.6,
              left: size * 0.11,
              top: size * 0.12,
              borderRadius: size * 0.22,
              borderColor: primaryAccent,
              backgroundColor: headColor,
              shadowColor: primaryAccent,
            },
          ]}
        >
          {isSleeping ? (
            /* Sleeping closed eyes (relaxed curved slits) */
            <>
              <View style={[styles.sleepingEye, { left: size * 0.15, top: size * 0.26, width: size * 0.13, height: size * 0.04, borderColor: primaryAccent }]} />
              <View style={[styles.sleepingEye, { right: size * 0.15, top: size * 0.26, width: size * 0.13, height: size * 0.04, borderColor: primaryAccent }]} />
            </>
          ) : isError ? (
            /* Error eyes (curious/worried slanted eyes) */
            <>
              <View style={[styles.eye, { width: size * 0.09, height: size * 0.11, left: size * 0.16, top: size * 0.23, borderRadius: size * 0.05, backgroundColor: COLORS.warning, transform: [{ rotate: '-12deg' }] }]} />
              <View style={[styles.eye, { width: size * 0.09, height: size * 0.11, right: size * 0.16, top: size * 0.23, borderRadius: size * 0.05, backgroundColor: COLORS.warning, transform: [{ rotate: '12deg' }] }]} />
            </>
          ) : (
            /* Normal glowing cyber eyes */
            <>
              <View style={[styles.eye, { width: size * 0.09, height: size * 0.13, left: size * 0.16, top: size * 0.22, borderRadius: size * 0.08, backgroundColor: primaryAccent, shadowColor: primaryAccent }]} />
              <View style={[styles.eye, { width: size * 0.09, height: size * 0.13, right: size * 0.16, top: size * 0.22, borderRadius: size * 0.08, backgroundColor: primaryAccent, shadowColor: primaryAccent }]} />
            </>
          )}

          {/* Mouth */}
          {isWelcome ? (
            <View
              style={[
                styles.happyMouth,
                {
                  width: size * 0.2,
                  height: size * 0.08,
                  bottom: size * 0.075,
                  borderBottomColor: primaryAccent,
                },
              ]}
            />
          ) : (
            <View
              style={[
                styles.mouth,
                {
                  width: isSleeping ? size * 0.12 : size * 0.18,
                  height: isSleeping ? size * 0.025 : size * 0.035,
                  bottom: size * 0.1,
                  borderRadius: size * 0.03,
                  backgroundColor: isSleeping ? '#254A56' : isError ? '#78350F' : '#3D8491',
                },
              ]}
            />
          )}
        </View>

        {/* Arms */}
        <View style={[styles.arm, { width: size * 0.13, height: size * 0.18, left: size * 0.18, top: size * 0.75, borderColor: primaryAccent + '88', backgroundColor: earColor }]} />
        <Animated.View
          style={[
            styles.arm,
            { width: size * 0.13, height: size * 0.18, right: size * 0.18, top: size * 0.75, borderColor: primaryAccent + '88', backgroundColor: earColor },
            isWelcome && { transform: [{ rotate: wave.interpolate({ inputRange: [0, 1], outputRange: ['-22deg', '24deg'] }) }] },
          ]}
        />

        {/* Body Shield */}
        <View
          style={[
            styles.body,
            {
              width: size * 0.42,
              height: size * 0.28,
              left: size * 0.29,
              top: size * 0.7,
              borderRadius: size * 0.1,
              borderColor: primaryAccent + '88',
              backgroundColor: earColor,
            },
          ]}
        >
          <Feather
            name={isSleeping ? 'moon' : isError ? 'alert-triangle' : 'shield'}
            size={size * 0.18}
            color={primaryAccent}
          />
        </View>

        {/* Feet */}
        <View style={[styles.foot, { width: size * 0.16, height: size * 0.08, left: size * 0.31, bottom: size * 0.02 }]} />
        <View style={[styles.foot, { width: size * 0.16, height: size * 0.08, right: size * 0.31, bottom: size * 0.02 }]} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  zzzContainer: {
    position: 'absolute',
    zIndex: 10,
    pointerEvents: 'none',
  },
  zCharWrapper: {
    position: 'absolute',
    bottom: 0,
    left: 0,
  },
  zText: {
    fontWeight: '900',
    fontFamily: 'SpaceMono',
    letterSpacing: 1,
  },
  frame: { position: 'relative', alignItems: 'center', justifyContent: 'center' },
  glow: { position: 'absolute', borderRadius: 999 },
  ear: { position: 'absolute', borderWidth: 1.5, borderRadius: 8 },
  head: {
    position: 'absolute',
    borderWidth: 2,
    shadowOpacity: 0.3,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 0 },
    elevation: 4,
  },
  eye: {
    position: 'absolute',
    shadowOpacity: 0.8,
    shadowRadius: 5,
    elevation: 2,
  },
  sleepingEye: {
    position: 'absolute',
    borderBottomWidth: 2.5,
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
  },
  mouth: { position: 'absolute', alignSelf: 'center' },
  happyMouth: {
    position: 'absolute',
    alignSelf: 'center',
    borderBottomWidth: 2.5,
    borderBottomLeftRadius: 999,
    borderBottomRightRadius: 999,
  },
  arm: { position: 'absolute', borderWidth: 1, borderRadius: 10 },
  body: { position: 'absolute', borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  foot: { position: 'absolute', backgroundColor: '#1C4553', borderRadius: 8 },
});
