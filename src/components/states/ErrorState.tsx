import type { ApiError } from '../../api/client';

type Props = {
  error: ApiError;
  onRetry: () => void;
};

export function ErrorState({ error, onRetry }: Props) {
  return (
    <div className="state state--error" role="alert">
      <h3>Не вдалося завантажити дані</h3>
      <p>{error.message}</p>
      <button type="button" className="button" onClick={onRetry}>
        Спробувати ще раз
      </button>
    </div>
  );
}
