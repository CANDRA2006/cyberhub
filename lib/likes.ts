import AsyncStorage from '@react-native-async-storage/async-storage';
import { supabase } from '@/lib/supabase';

const LIKES_STORAGE_KEY = 'cyberhub.likes.v1';

export async function getLikedPostIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(LIKES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function toggleLikePost(
  postId: string,
  currentCount: number = 0
): Promise<{ isLiked: boolean; newCount: number }> {
  try {
    const current = await getLikedPostIds();
    const isCurrentlyLiked = current.includes(postId);
    const isLiked = !isCurrentlyLiked;
    const newCount = Math.max(0, currentCount + (isLiked ? 1 : -1));
    const updated = isLiked ? [...current, postId] : current.filter((id) => id !== postId);
    await AsyncStorage.setItem(LIKES_STORAGE_KEY, JSON.stringify(updated));

    // Optimistically sync to Supabase if not a demo post
    if (!postId.startsWith('demo-')) {
      void supabase
        .from('posts')
        .update({ likes_count: newCount })
        .eq('id', postId)
        .then(({ error }) => {
          if (error) console.warn('Unable to sync post like count to server:', error.message);
        });
    }

    return { isLiked, newCount };
  } catch (error) {
    console.warn('Error toggling post like:', error);
    return { isLiked: false, newCount: currentCount };
  }
}
