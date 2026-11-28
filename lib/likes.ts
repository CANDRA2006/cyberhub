import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

const LIKES_STORAGE_KEY = 'cyberhub.likes.v1';

async function readStoredLikedPostIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

async function storeLikedPostIds(ids: string[]) {
  try {
    await AsyncStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(ids));
  } catch (error) {
    console.warn('Unable to cache liked posts:', error);
  }
}

export async function getLikedPostIds(): Promise<string[]> {
  const cachedIds = await readStoredLikedPostIds();

  try {
    const { data, error } = await supabase.from('post_likes').select('post_id');
    if (error) throw error;

    const ids = (data ?? []).map((like) => like.post_id).filter((id): id is string => typeof id === 'string');
    await storeLikedPostIds(ids);
    return ids;
  } catch (error) {
    console.warn('Unable to load liked posts from server:', error);
    return cachedIds;
  }
}

export async function toggleLikePost(
  postId: string,
  currentCount = 0,
): Promise<{ isLiked: boolean; newCount: number; synced: boolean }> {
  const current = await readStoredLikedPostIds();
  const isCurrentlyLiked = current.includes(postId);
  const isLiked = !isCurrentlyLiked;
  const newCount = Math.max(0, currentCount + (isLiked ? 1 : -1));
  const updated = isLiked ? [...current, postId] : current.filter((id) => id !== postId);

  if (postId.startsWith('demo-')) {
    await storeLikedPostIds(updated);
    return { isLiked, newCount, synced: true };
  }

  try {
    const { data, error } = await supabase.rpc('toggle_post_like', { target_post_id: postId });
    if (error) throw error;

    const result = data as { isLiked?: unknown; newCount?: unknown } | null;
    if (typeof result?.isLiked !== 'boolean' || typeof result.newCount !== 'number') {
      throw new Error('The server returned an invalid post like result.');
    }

    const serverIds = result.isLiked
      ? [...current.filter((id) => id !== postId), postId]
      : current.filter((id) => id !== postId);
    await storeLikedPostIds(serverIds);
    return { isLiked: result.isLiked, newCount: result.newCount, synced: true };
  } catch (error) {
    console.warn('Unable to sync post like to server:', error);
    await storeLikedPostIds(updated);
    return { isLiked, newCount, synced: false };
  }
}
