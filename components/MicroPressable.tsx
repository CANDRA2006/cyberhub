import React, { useState } from 'react';
import {
  Animated,
  Platform,
  Pressable,
  type GestureResponderEvent,
  type PressableProps,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import * as Haptics from 'expo-haptics';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
let lastHapticAt = 0;

type MicroPressableProps = PressableProps & {
  scaleDownTo?: number;
  haptic?: boolean;
  hapticType?: 'light' | 'medium' | 'selection';
  style?: StyleProp<ViewStyle> | ((state: { pressed: boolean }) => StyleProp<ViewStyle>);
  children: React.ReactNode;
};

export default function MicroPressable({
  scaleDownTo = 0.99,
  haptic = false,
  hapticType = 'light',
  onPressIn,
  onPressOut,
  onPress,
  style,
  children,
  disabled,
  ...rest
}: MicroPressableProps) {
  const scale = useState(() => new Animated.Value(1))[0];

  const handlePressIn = (e: GestureResponderEvent) => {
    if (disabled) return;
    const now = Date.now();
    // Reserve haptics for explicitly marked, high-intent actions; routine taps stay quiet.
    if (haptic && hapticType === 'medium' && Platform.OS !== 'web' && now - lastHapticAt >= 300) {
      lastHapticAt = now;
      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {
        // Haptics not available
      }
    }

    Animated.timing(scale, {
      toValue: scaleDownTo,
      duration: 85,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    onPressIn?.(e);
  };

  const handlePressOut = (e: GestureResponderEvent) => {
    Animated.timing(scale, {
      toValue: 1,
      duration: 100,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    onPressOut?.(e);
  };

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={(state) => [typeof style === 'function' ? style(state) : style, { transform: [{ scale }] }]}
    >
      {children}
    </AnimatedPressable>
  );
}
