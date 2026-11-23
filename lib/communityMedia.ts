import { supabase } from '@/lib/supabase';

export const COMMUNITY_MEDIA_BUCKET = 'community-media';
export const COMMUNITY_MEDIA_MAX_BYTES = 50 * 1024 * 1024;

export type CommunityMediaType = 'image' | 'video';
export type CommunityMediaScope = 'posts' | 'ctf';

export function getCommunityMediaUrl(path: string) {
  return supabase.storage.from(COMMUNITY_MEDIA_BUCKET).getPublicUrl(path).data.publicUrl;
}

export function inferCommunityMediaType(mimeType?: string | null, fileName?: string | null): CommunityMediaType {
  if (mimeType?.toLowerCase().startsWith('video/')) return 'video';
  if (mimeType?.toLowerCase().startsWith('image/')) return 'image';
  return /\.(mp4|mov|m4v|webm|3gp)$/i.test(fileName ?? '') ? 'video' : 'image';
}

export function getCommunityMediaMimeType(mimeType?: string | null, fileName?: string | null) {
  if (mimeType) return mimeType.toLowerCase();
  const extension = fileName?.split('.').pop()?.toLowerCase();
  const knownTypes: Record<string, string> = {
    jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp', gif: 'image/gif',
    heic: 'image/heic', heif: 'image/heif', mp4: 'video/mp4', mov: 'video/quicktime',
    m4v: 'video/x-m4v', webm: 'video/webm', '3gp': 'video/3gpp',
  };
  return (extension && knownTypes[extension]) || 'application/octet-stream';
}

export async function uploadCommunityMedia(
  asset: { uri: string; fileName?: string | null; mimeType?: string | null; fileSize?: number | null },
  userId: string,
  scope: CommunityMediaScope,
) {
  if (asset.fileSize && asset.fileSize > COMMUNITY_MEDIA_MAX_BYTES) {
    throw new Error('MEDIA_TOO_LARGE');
  }

  const mediaType = inferCommunityMediaType(asset.mimeType, asset.fileName);
  const contentType = getCommunityMediaMimeType(asset.mimeType, asset.fileName);
  if (!contentType.startsWith(`${mediaType}/`)) throw new Error('MEDIA_UNSUPPORTED');

  const response = await fetch(asset.uri);
  if (!response.ok) throw new Error('MEDIA_READ_FAILED');
  const fileData = await response.arrayBuffer();
  if (fileData.byteLength > COMMUNITY_MEDIA_MAX_BYTES) throw new Error('MEDIA_TOO_LARGE');

  const extension = asset.fileName?.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '')
    || contentType.split('/')[1]?.replace(/[^a-z0-9]/g, '')
    || (mediaType === 'video' ? 'mp4' : 'jpg');
  const objectName = `${Date.now()}-${Math.random().toString(36).slice(2, 10)}.${extension}`;
  const path = `${userId}/${scope}/${objectName}`;
  const { error } = await supabase.storage.from(COMMUNITY_MEDIA_BUCKET).upload(path, fileData, {
    cacheControl: '3600',
    contentType,
    upsert: false,
  });

  if (error) throw error;
  return { path, type: mediaType };
}

export async function removeCommunityMedia(path: string) {
  const { error } = await supabase.storage.from(COMMUNITY_MEDIA_BUCKET).remove([path]);
  if (error) console.warn('Unable to clean up an unused community attachment:', error.message);
}
