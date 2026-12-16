import { useState, type KeyboardEvent } from 'react';
import type { Skill } from '../api/schemas';
import { useCreateSkill } from '../hooks/mutations';
import { useUiStore } from '../state/useUiStore';

type Props = {
  skills: readonly Skill[];
  value: string[];
  onChange: (value: string[]) => void;
  error?: string;
};

export function SkillsPicker({ skills, value, onChange, error }: Props) {
  const [name, setName] = useState('');
  const createSkill = useCreateSkill();
  const pushToast = useUiStore((state) => state.pushToast);

  function toggle(id: string) {
    onChange(value.includes(id) ? value.filter((item) => item !== id) : [...value, id]);
  }

  async function addSkill() {
    const trimmed = name.trim();

    if (trimmed === '') {
      return;
    }

    try {
      const skill = await createSkill.mutateAsync(trimmed);
      onChange([...value, skill.id]);
      setName('');
    } catch (caught) {
      const message =
        caught instanceof Error && caught.message !== ''
          ? caught.message
          : 'Не вдалося додати скіл';
      pushToast('error', message);
    }
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === 'Enter') {
      event.preventDefault();
      void addSkill();
    }
  }

  return (
    <fieldset className="fieldset" aria-describedby={error ? 'skills-error' : undefined}>
      <legend className="field__label">Скіли</legend>
      {skills.length === 0 ? (
        <p className="field__hint">Скілів ще немає. Додай перший нижче.</p>
      ) : (
        <ul className="checkbox-grid">
          {skills.map((skill) => (
            <li key={skill.id}>
              <label className="checkbox">
                <input
                  type="checkbox"
                  checked={value.includes(skill.id)}
                  onChange={() => toggle(skill.id)}
                />
                {skill.name}
              </label>
            </li>
          ))}
        </ul>
      )}
      <div className="skill-creator">
        <label className="visually-hidden" htmlFor="new-skill">
          Назва нового скіла
        </label>
        <input
          id="new-skill"
          className="input"
          value={name}
          placeholder="Новий скіл, наприклад TypeScript"
          onChange={(event) => setName(event.target.value)}
          onKeyDown={handleKeyDown}
        />
        <button
          type="button"
          className="button button--ghost"
          disabled={createSkill.isPending}
          onClick={() => void addSkill()}
        >
          Додати скіл
        </button>
      </div>
      {error && (
        <p id="skills-error" className="field__error">
          {error}
        </p>
      )}
    </fieldset>
  );
}
