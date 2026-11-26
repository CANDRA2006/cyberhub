// Deprecated: CyberHUB uses SpaceMono directly via StyleSheet font family.
import React from 'react';
import { Text, type TextProps } from 'react-native';

export function MonoText(props: TextProps) {
  return <Text {...props} style={[props.style, { fontFamily: 'SpaceMono' }]} />;
}
