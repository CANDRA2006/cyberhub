import AsyncStorage from '@react-native-async-storage/async-storage';

const BOOKMARKS_STORAGE_KEY = 'cyberhub.bookmarks.v1';

export async function getBookmarkedPostIds(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function toggleBookmarkPostId(postId: string): Promise<{ isBookmarked: boolean; allIds: string[] }> {
  try {
    const current = await getBookmarkedPostIds();
    const exists = current.includes(postId);
    const updated = exists ? current.filter((id) => id !== postId) : [...current, postId];
    await AsyncStorage.setItem(BOOKMARKS_STORAGE_KEY, JSON.stringify(updated));
    return { isBookmarked: !exists, allIds: updated };
  } catch {
    return { isBookmarked: false, allIds: [] };
  }
}

export async function isPostBookmarked(postId: string): Promise<boolean> {
  const all = await getBookmarkedPostIds();
  return all.includes(postId);
}
