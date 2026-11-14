import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import {
  ALL_LEARNING_MODULES,
  getLearningItemId,
  getLearningPracticeItemId,
  getLearningQuizItemId,
  type FocusId,
} from '@/constants/learningModules';
import { useAuth } from '@/context/AuthContext';

type StoredProgress = {
  completed: Record<string, boolean>;
  pending: Record<string, boolean>;
};

type LearningProgressValue = {
  completedByItemId: Record<string, boolean>;
  isLoading: boolean;
  savingItemIds: string[];
  hasPendingSync: boolean;
  refresh: () => Promise<void>;
  setModuleCompleted: (focusId: FocusId, moduleId: string, completed: boolean) => Promise<'synced' | 'local' | 'failed'>;
  setModuleQuizPassed: (focusId: FocusId, moduleId: string, passed: boolean) => Promise<'synced' | 'local' | 'failed'>;
  setModulePracticeCompleted: (focusId: FocusId, moduleId: string, completed: boolean) => Promise<'synced' | 'local' | 'failed'>;
};

const STORAGE_PREFIX = 'cyberhub.learningProgress.v1';
const EMPTY_STORED: StoredProgress = { completed: {}, pending: {} };
const LearningProgressContext = createContext<LearningProgressValue | null>(null);
const ALL_ITEM_IDS = ALL_LEARNING_MODULES.flatMap(({ focusId, item }) => [
  getLearningItemId(focusId, item.id),
  getLearningQuizItemId(focusId, item.id),
  getLearningPracticeItemId(focusId, item.id),
]);
const storageQueues = new Map<string, Promise<void>>();

function storageKey(userId: string | null) {
  return `${STORAGE_PREFIX}.${userId ?? 'guest'}`;
}

async function readStoredProgress(key: string): Promise<StoredProgress> {
  try {
    const serialized = await AsyncStorage.getItem(key);
    if (!serialized) return EMPTY_STORED;
    const parsed = JSON.parse(serialized) as Partial<StoredProgress>;
    return {
      completed: parsed.completed && typeof parsed.completed === 'object' ? parsed.completed : {},
      pending: parsed.pending && typeof parsed.pending === 'object' ? parsed.pending : {},
    };
  } catch {
    return EMPTY_STORED;
  }
}

function updateStoredProgress(key: string, update: (current: StoredProgress) => StoredProgress) {
  const previous = storageQueues.get(key) ?? Promise.resolve();
  const operation = previous.catch(() => {}).then(async () => {
    const current = await readStoredProgress(key);
    const next = update(current);
    await AsyncStorage.setItem(key, JSON.stringify(next));
    return next;
  });
  storageQueues.set(key, operation.then(() => undefined, () => undefined));
  return operation;
}

function withTimeout<T>(request: PromiseLike<T>, durationMs: number): Promise<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;
  return Promise.race([
    request,
    new Promise<T>((_, reject) => {
      timeout = setTimeout(() => reject(new Error('Learning progress request timed out.')), durationMs);
    }),
  ]).finally(() => {
    if (timeout) clearTimeout(timeout);
  });
}

export function LearningProgressProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const [completedByItemId, setCompletedByItemId] = useState<Record<string, boolean>>({});
  const [isLoading, setIsLoading] = useState(true);
  const [savingItemIds, setSavingItemIds] = useState<string[]>([]);
  const [hasPendingSync, setHasPendingSync] = useState(false);
  const loadVersion = useRef(0);
  const busyItems = useRef(new Set<string>());

  const refresh = useCallback(async () => {
    const version = ++loadVersion.current;
    const key = storageKey(userId);
    const cached = await readStoredProgress(key);
    if (version !== loadVersion.current) return;
    setCompletedByItemId(cached.completed);
    setHasPendingSync(Object.keys(cached.pending).length > 0);

    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await withTimeout(
        supabase
          .from('user_roadmap_progress')
          .select('item_id, is_completed')
          .eq('user_id', userId)
          .in('item_id', ALL_ITEM_IDS),
        8_000,
      );
      if (error) throw error;
      if (version !== loadVersion.current) return;

      const latestCache = await readStoredProgress(key);
      const serverProgress: Record<string, boolean> = {};
      for (const row of data ?? []) serverProgress[row.item_id] = row.is_completed;
      const merged = { ...latestCache.completed, ...serverProgress, ...latestCache.pending };
      setCompletedByItemId(merged);

      const pendingRows = Object.entries(latestCache.pending).map(([itemId, completed]) => ({
        user_id: userId,
        item_id: itemId,
        is_completed: completed,
        updated_at: new Date().toISOString(),
      }));
      if (pendingRows.length > 0) {
        const { error: syncError } = await supabase
          .from('user_roadmap_progress')
          .upsert(pendingRows, { onConflict: 'user_id,item_id' });
        if (syncError) throw syncError;
        if (version !== loadVersion.current) return;
        const updatedCache = await updateStoredProgress(key, (currentCache) => {
          const remainingPending = { ...currentCache.pending };
          for (const row of pendingRows) {
            if (remainingPending[row.item_id] === row.is_completed) delete remainingPending[row.item_id];
          }
          return { completed: { ...merged, ...currentCache.pending }, pending: remainingPending };
        });
        setCompletedByItemId(updatedCache.completed);
        setHasPendingSync(Object.keys(updatedCache.pending).length > 0);
      } else {
        const updatedCache = await updateStoredProgress(key, (currentCache) => ({
          completed: { ...merged, ...currentCache.pending },
          pending: currentCache.pending,
        }));
        setCompletedByItemId(updatedCache.completed);
        setHasPendingSync(Object.keys(updatedCache.pending).length > 0);
      }
    } catch (error) {
      if (version === loadVersion.current) {
        console.warn('Unable to sync learning progress:', error);
        const latestCache = await readStoredProgress(key);
        setCompletedByItemId(latestCache.completed);
        setHasPendingSync(Object.keys(latestCache.pending).length > 0);
      }
    } finally {
      if (version === loadVersion.current) setIsLoading(false);
    }
  }, [userId]);

  useEffect(() => {
    setCompletedByItemId({});
    setIsLoading(true);
    void refresh();
    return () => { loadVersion.current += 1; };
  }, [refresh]);

  const setItemCompleted = useCallback(async (itemId: string, completed: boolean) => {
    if (busyItems.current.has(itemId)) return 'failed' as const;
    busyItems.current.add(itemId);
    setSavingItemIds((current) => [...current, itemId]);

    const key = storageKey(userId);
    let localSaved = false;
    try {
      const nextStored = await updateStoredProgress(key, (stored) => ({
        completed: { ...stored.completed, [itemId]: completed },
        pending: userId ? { ...stored.pending, [itemId]: completed } : stored.pending,
      }));
      localSaved = true;
      setCompletedByItemId(nextStored.completed);

      if (!userId) return 'local' as const;
      const { error } = await withTimeout(
        supabase.from('user_roadmap_progress').upsert(
          { user_id: userId, item_id: itemId, is_completed: completed, updated_at: new Date().toISOString() },
          { onConflict: 'user_id,item_id' },
        ),
        8_000,
      );
      if (error) throw error;

      const updatedStored = await updateStoredProgress(key, (latestStored) => {
        const pending = { ...latestStored.pending };
        if (pending[itemId] === completed) delete pending[itemId];
        return { completed: latestStored.completed, pending };
      });
      setCompletedByItemId(updatedStored.completed);
      setHasPendingSync(Object.keys(updatedStored.pending).length > 0);
      return 'synced' as const;
    } catch (error) {
      console.warn('Unable to save learning progress:', error);
      if (localSaved && userId) setHasPendingSync(true);
      return localSaved ? 'local' as const : 'failed' as const;
    } finally {
      busyItems.current.delete(itemId);
      setSavingItemIds((current) => current.filter((id) => id !== itemId));
    }
  }, [userId]);

  const setModuleCompleted = useCallback(
    (focusId: FocusId, moduleId: string, completed: boolean) => setItemCompleted(getLearningItemId(focusId, moduleId), completed),
    [setItemCompleted],
  );
  const setModuleQuizPassed = useCallback(
    (focusId: FocusId, moduleId: string, passed: boolean) => setItemCompleted(getLearningQuizItemId(focusId, moduleId), passed),
    [setItemCompleted],
  );
  const setModulePracticeCompleted = useCallback(
    (focusId: FocusId, moduleId: string, completed: boolean) => setItemCompleted(getLearningPracticeItemId(focusId, moduleId), completed),
    [setItemCompleted],
  );

  const value = useMemo(() => ({
    completedByItemId,
    isLoading,
    savingItemIds,
    hasPendingSync,
    refresh,
    setModuleCompleted,
    setModuleQuizPassed,
    setModulePracticeCompleted,
  }), [completedByItemId, isLoading, savingItemIds, hasPendingSync, refresh, setModuleCompleted, setModuleQuizPassed, setModulePracticeCompleted]);

  return <LearningProgressContext.Provider value={value}>{children}</LearningProgressContext.Provider>;
}

export function useLearningProgress() {
  const context = useContext(LearningProgressContext);
  if (!context) throw new Error('useLearningProgress must be used inside LearningProgressProvider.');
  return context;
}
