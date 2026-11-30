import { Image, StyleSheet, Text, View } from 'react-native';
import { COLORS } from '@/constants/Colors';

type CyberHubLogoProps = {
  direction?: 'row' | 'column';
  iconSize?: number;
  textSize?: number;
  color: string;
  accentColor?: string;
};

export default function CyberHubLogo({
  direction = 'row',
  iconSize = 32,
  textSize = 18,
  color,
  accentColor = COLORS.cyanDark,
}: CyberHubLogoProps) {
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel="CyberHUB"
      style={[styles.lockup, direction === 'column' && styles.vertical]}
    >
      <Image
        source={require('../assets/brand/mark.png')}
        style={{ width: iconSize, height: iconSize, borderRadius: iconSize * 0.22 }}
        resizeMode="contain"
        accessible={false}
      />
      <Text style={[styles.wordmark, { color, fontSize: textSize }]}>
        Cyber<Text style={{ color: accentColor }}>HUB</Text>
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  lockup: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  vertical: {
    flexDirection: 'column',
    gap: 8,
  },
  wordmark: {
    fontWeight: '700',
    letterSpacing: 0.15,
  },
});
