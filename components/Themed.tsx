// Deprecated: CyberHUB uses ThemeContext and Colors directly.
import React from 'react';
import { Text as DefaultText, View as DefaultView } from 'react-native';

export type TextProps = React.ComponentProps<typeof DefaultText>;
export type ViewProps = React.ComponentProps<typeof DefaultView>;

export function Text(props: TextProps) {
  return <DefaultText {...props} />;
}

export function View(props: ViewProps) {
  return <DefaultView {...props} />;
}
