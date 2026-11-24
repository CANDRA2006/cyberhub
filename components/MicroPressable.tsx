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
  hoverStyle?: StyleProp<ViewStyle>;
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
  hoverStyle,
  children,
  disabled,
  ...rest
}: MicroPressableProps) {
  const scale = useState(() => new Animated.Value(1))[0];
  const [isPressed, setIsPressed] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const handlePressIn = (e: GestureResponderEvent) => {
    if (disabled) return;
    setIsPressed(true);
    const now = Date.now();
    if (haptic && hapticType === 'medium' && Platform.OS !== 'web' && now - lastHapticAt >= 300) {
      lastHapticAt = now;
      try {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      } catch {
        // Haptics not available
      }
    }
    if (haptic && hapticType === 'selection' && Platform.OS !== 'web' && now - lastHapticAt >= 150) {
      lastHapticAt = now;
      try {
        void Haptics.selectionAsync();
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
    setIsPressed(false);
    Animated.timing(scale, {
      toValue: 1,
      duration: 100,
      useNativeDriver: Platform.OS !== 'web',
    }).start();

    onPressOut?.(e);
  };

  // Web-only hover handlers
  const hoverHandlers = Platform.OS === 'web' ? {
    onHoverIn: () => setIsHovered(true),
    onHoverOut: () => setIsHovered(false),
  } : {};
  const resolvedStyle = typeof style === 'function'
    ? style({ pressed: isPressed, hovered: isHovered })
    : style;

  return (
    <AnimatedPressable
      {...rest}
      {...hoverHandlers}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={onPress}
      style={[
        resolvedStyle,
        isHovered && hoverStyle,
        { transform: [{ scale }] },
      ]}
    >
      {children}
    </AnimatedPressable>
  );
}
