import React from 'react';
import { Image, Linking, StyleSheet, Text, View } from 'react-native';
import { Feather } from '@expo/vector-icons';
import MicroPressable from '@/components/MicroPressable';
import { getCommunityMediaUrl } from '@/lib/communityMedia';

type CommunityMediaProps = {
  path?: string | null;
  uri?: string | null;
  type?: 'image' | 'video' | null;
  label: string;
  videoHint: string;
  backgroundColor: string;
  borderColor: string;
  textColor: string;
  mutedColor: string;
  compact?: boolean;
};

export default function CommunityMedia({
  path,
  uri,
  type,
  label,
  videoHint,
  backgroundColor,
  borderColor,
  textColor,
  mutedColor,
  compact = false,
}: CommunityMediaProps) {
  if (!type || (!path && !uri)) return null;

  const mediaUri = uri ?? (path ? getCommunityMediaUrl(path) : null);
  if (!mediaUri) return null;

  if (type === 'image') {
    return (
      <Image
        source={{ uri: mediaUri }}
        resizeMode="cover"
        accessibilityLabel={label}
        style={[styles.image, compact && styles.compactImage, { borderColor }]}
      />
    );
  }

  return (
    <MicroPressable
      haptic
      hapticType="light"
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={() => {
        void Linking.openURL(mediaUri).catch((error: unknown) => {
          console.warn('Unable to open community video:', error);
        });
      }}
      style={[styles.video, compact && styles.compactVideo, { backgroundColor, borderColor }]}
    >
      <View style={styles.videoIcon}>
        <Feather name="play" size={18} color="#06131A" />
      </View>
      <View style={styles.videoCopy}>
        <Text numberOfLines={1} style={[styles.videoTitle, { color: textColor }]}>{label}</Text>
        <Text numberOfLines={1} style={[styles.videoHint, { color: mutedColor }]}>{videoHint}</Text>
      </View>
      <Feather name="external-link" size={16} color={mutedColor} />
    </MicroPressable>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', aspectRatio: 16 / 9, borderRadius: 12, borderWidth: 1, marginTop: 12 },
  compactImage: { aspectRatio: 16 / 10, marginTop: 10 },
  video: { minHeight: 72, borderWidth: 1, borderRadius: 12, marginTop: 12, padding: 12, flexDirection: 'row', alignItems: 'center', gap: 10 },
  compactVideo: { minHeight: 64, marginTop: 10, padding: 10 },
  videoIcon: { width: 38, height: 38, borderRadius: 12, backgroundColor: '#00E5FF', alignItems: 'center', justifyContent: 'center' },
  videoCopy: { flex: 1, minWidth: 0 },
  videoTitle: { fontSize: 13, fontWeight: '700' },
  videoHint: { fontSize: 11, marginTop: 3 },
});
