import { useCallback } from 'react';
import { usePinnedStore } from '../state/usePinnedStore';

export function usePinned() {
  const pinnedIds = usePinnedStore((state) => state.pinnedIds);
  const toggle = usePinnedStore((state) => state.toggle);
  const isPinned = useCallback((id: string) => pinnedIds.includes(id), [pinnedIds]);

  return { pinnedIds, isPinned, toggle };
}
