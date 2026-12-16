import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type Theme = 'light' | 'dark';
export type ToastKind = 'success' | 'error';
export type Toast = { id: string; kind: ToastKind; message: string };

type UiState = {
  theme: Theme;
  toasts: Toast[];
  toggleTheme: () => void;
  pushToast: (kind: ToastKind, message: string) => void;
  dismissToast: (id: string) => void;
};

function getSystemTheme(): Theme {
  if (typeof window.matchMedia !== 'function') {
    return 'light';
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export const useUiStore = create<UiState>()(
  persist(
    (set) => ({
      theme: getSystemTheme(),
      toasts: [],
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      pushToast: (kind, message) =>
        set((state) => ({
          toasts: [...state.toasts, { id: crypto.randomUUID(), kind, message }],
        })),
      dismissToast: (id) =>
        set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),
    }),
    {
      name: 'jobtracker:ui',
      // У localStorage зберігається лише тема, сповіщення живуть у пам'яті
      partialize: (state) => ({ theme: state.theme }),
    },
  ),
);
