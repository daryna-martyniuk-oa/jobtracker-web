import { useCallback } from 'react';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import type { ApiError } from '../api/client';
import { useUiStore } from '../state/useUiStore';
import { normalizeFieldKey } from '../utils/formErrors';

type Options<T extends FieldValues> = {
  fieldMap: Record<string, Path<T>>;
  conflict?: { field: Path<T>; message: string };
};

// Спільна для всіх форм логіка: помилки бекенда лягають на поля, решта йде у сповіщення
export function useServerErrors<T extends FieldValues>(
  setError: UseFormSetError<T>,
  { fieldMap, conflict }: Options<T>,
) {
  const pushToast = useUiStore((state) => state.pushToast);

  return useCallback(
    (error: ApiError) => {
      let handled = false;

      for (const [key, messages] of Object.entries(error.fieldErrors)) {
        const field = fieldMap[normalizeFieldKey(key)];

        if (field) {
          setError(field, { type: 'server', message: messages.join(' ') });
          handled = true;
        }
      }

      if (!handled && error.status === 409 && conflict) {
        setError(conflict.field, { type: 'server', message: conflict.message });
        handled = true;
      }

      if (!handled) {
        pushToast('error', error.message);
      }
    },
    [setError, fieldMap, conflict, pushToast],
  );
}
