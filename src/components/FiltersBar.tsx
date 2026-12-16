import { memo } from 'react';
import {
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  STATUSES,
  STATUS_LABELS,
  WORK_FORMATS,
  WORK_FORMAT_LABELS,
} from '../types/lookups';
import type { Filters } from '../utils/filters';

type Props = {
  filters: Filters;
  onChange: (name: keyof Filters, value: string) => void;
};

export const FiltersBar = memo(function FiltersBar({ filters, onChange }: Props) {
  return (
    <form
      className="filters"
      role="search"
      aria-label="Фільтри відгуків"
      onSubmit={(event) => event.preventDefault()}
    >
      <div className="field">
        <label className="field__label" htmlFor="filter-q">
          Пошук
        </label>
        <input
          id="filter-q"
          className="input"
          type="search"
          value={filters.q}
          placeholder="Посада, компанія чи скіл"
          onChange={(event) => onChange('q', event.target.value)}
        />
      </div>
      <div className="field">
        <label className="field__label" htmlFor="filter-status">
          Статус
        </label>
        <select
          id="filter-status"
          className="select"
          value={filters.status ?? ''}
          onChange={(event) => onChange('status', event.target.value)}
        >
          <option value="">Усі</option>
          {STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="filter-work">
          Формат роботи
        </label>
        <select
          id="filter-work"
          className="select"
          value={filters.work ?? ''}
          onChange={(event) => onChange('work', event.target.value)}
        >
          <option value="">Усі</option>
          {WORK_FORMATS.map((format) => (
            <option key={format} value={format}>
              {WORK_FORMAT_LABELS[format]}
            </option>
          ))}
        </select>
      </div>
      <div className="field">
        <label className="field__label" htmlFor="filter-type">
          Тип зайнятості
        </label>
        <select
          id="filter-type"
          className="select"
          value={filters.type ?? ''}
          onChange={(event) => onChange('type', event.target.value)}
        >
          <option value="">Усі</option>
          {EMPLOYMENT_TYPES.map((type) => (
            <option key={type} value={type}>
              {EMPLOYMENT_TYPE_LABELS[type]}
            </option>
          ))}
        </select>
      </div>
      <label className="checkbox filters__pinned">
        <input
          type="checkbox"
          checked={filters.pinned}
          onChange={(event) => onChange('pinned', event.target.checked ? '1' : '')}
        />
        Лише закріплені
      </label>
    </form>
  );
});
