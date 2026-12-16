import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import type { Company, Application, Skill } from '../api/schemas';
import type { ApplicationFormValues } from '../forms/applicationFormSchema';
import {
  WORK_FORMATS,
  WORK_FORMAT_LABELS,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
} from '../types/lookups';
import { formatDate } from '../utils/dates';
import { FormField } from './FormField';
import { SkillsPicker } from './SkillsPicker';

type Props = {
  application?: Application;
  companies: readonly Company[];
  skills: readonly Skill[];
  control: Control<ApplicationFormValues>;
  register: UseFormRegister<ApplicationFormValues>;
  errors: FieldErrors<ApplicationFormValues>;
};

export function ApplicationMainFields({
  application,
  companies,
  skills,
  control,
  register,
  errors,
}: Props) {
  return (
    <>
      <div className="form__row">
        {application ? (
          <div className="field">
            <span className="field__label">Компанія</span>
            <p>{application.companyName ?? 'Без компанії'}</p>
          </div>
        ) : (
          <FormField id="companyId" label="Компанія" error={errors.companyId?.message}>
            {(aria) => (
              <select className="select" {...aria} {...register('companyId')}>
                <option value="">Обери компанію</option>
                {companies.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        )}
        {application ? (
          <div className="field">
            <span className="field__label">Дата відгуку</span>
            <p>{formatDate(application.appliedAt)}</p>
          </div>
        ) : (
          <FormField id="appliedAt" label="Дата відгуку" error={errors.appliedAt?.message}>
            {(aria) => <input className="input" type="date" {...aria} {...register('appliedAt')} />}
          </FormField>
        )}
      </div>

      <FormField
        id="title"
        label="Назва відгуку"
        hint="Наприклад: Junior Python Developer, Acme"
        error={errors.title?.message}
      >
        {(aria) => <input className="input" {...aria} {...register('title')} />}
      </FormField>

      <FormField id="description" label="Нотатки" error={errors.description?.message}>
        {(aria) => <textarea className="textarea" {...aria} {...register('description')} />}
      </FormField>

      <div className="form__row">
        <FormField id="workFormat" label="Формат роботи" error={errors.workFormat?.message}>
          {(aria) => (
            <select className="select" {...aria} {...register('workFormat')}>
              <option value="">Не вказано</option>
              {WORK_FORMATS.map((format) => (
                <option key={format} value={format}>
                  {WORK_FORMAT_LABELS[format]}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField
          id="employmentType"
          label="Тип зайнятості"
          error={errors.employmentType?.message}
        >
          {(aria) => (
            <select className="select" {...aria} {...register('employmentType')}>
              <option value="">Не вказано</option>
              {EMPLOYMENT_TYPES.map((type) => (
                <option key={type} value={type}>
                  {EMPLOYMENT_TYPE_LABELS[type]}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <Controller
        control={control}
        name="skillIds"
        render={({ field }) => (
          <SkillsPicker
            skills={skills}
            value={field.value}
            onChange={field.onChange}
            error={errors.skillIds?.message}
          />
        )}
      />
    </>
  );
}
