import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type PinnedState = {
  pinnedIds: string[];
  toggle: (id: string) => void;
  clear: () => void;
};

export const usePinnedStore = create<PinnedState>()(
  persist(
    (set) => ({
      pinnedIds: [],
      toggle: (id) =>
        set((state) => ({
          pinnedIds: state.pinnedIds.includes(id)
            ? state.pinnedIds.filter((item) => item !== id)
            : [...state.pinnedIds, id],
        })),
      clear: () => set({ pinnedIds: [] }),
    }),
    { name: 'jobtracker:pinned' },
  ),
);
