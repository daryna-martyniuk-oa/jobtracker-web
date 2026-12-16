import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import type { ApplicationPayload, AttributesPayload } from '../api/applications';
import { toApiError } from '../api/client';
import type { Application } from '../api/schemas';
import { applicationFormSchema, type ApplicationFormValues } from '../forms/applicationFormSchema';
import { useCreateApplication, useUpdateApplication } from '../hooks/mutations';
import { useCompaniesQuery, useSkillsQuery } from '../hooks/queries';
import { useServerErrors } from '../hooks/useServerErrors';
import { useUiStore } from '../state/useUiStore';
import {
  CURRENCIES,
  EMPLOYMENT_TYPES,
  EMPLOYMENT_TYPE_LABELS,
  WORK_FORMATS,
  WORK_FORMAT_LABELS,
} from '../types/lookups';
import { formatDate } from '../utils/dates';
import { toOptionalNumber, todayIso } from '../utils/format';
import { FormField } from './FormField';
import { SkillsPicker } from './SkillsPicker';

type Props = {
  application?: Application;
  onSaved: (id: string) => void;
};

const FIELD_MAP = {
  companyid: 'companyId',
  title: 'title',
  description: 'description',
  appliedat: 'appliedAt',
  workformat: 'workFormat',
  employmenttype: 'employmentType',
  skillids: 'skillIds',
  'attributes.salarymin': 'salaryMin',
  'attributes.salarymax': 'salaryMax',
  'attributes.currency': 'currency',
  'attributes.location': 'location',
  'attributes.source': 'source',
  'attributes.vacancyurl': 'vacancyUrl',
  'attributes.priority': 'priority',
  'attributes.responsedeadline': 'responseDeadline',
} as const;

const CONFLICT = { field: 'title', message: 'Відгук з такою назвою вже існує' } as const;

function getDefaultValues(application?: Application): ApplicationFormValues {
  if (!application) {
    return {
      companyId: '',
      title: '',
      description: '',
      appliedAt: todayIso(),
      workFormat: '',
      employmentType: '',
      skillIds: [],
      salaryMin: undefined,
      salaryMax: undefined,
      currency: '',
      location: '',
      source: '',
      vacancyUrl: '',
      priority: undefined,
      responseDeadline: '',
    };
  }

  const { attributes } = application;

  return {
    companyId: application.companyId,
    title: application.title,
    description: application.description ?? '',
    appliedAt: application.appliedAt,
    workFormat: application.workFormat ?? '',
    employmentType: application.employmentType ?? '',
    skillIds: application.skills.map((skill) => skill.id),
    salaryMin: attributes.salaryMin ?? undefined,
    salaryMax: attributes.salaryMax ?? undefined,
    currency: attributes.currency ?? '',
    location: attributes.location ?? '',
    source: attributes.source ?? '',
    vacancyUrl: attributes.vacancyUrl ?? '',
    priority: attributes.priority ?? undefined,
    responseDeadline: attributes.responseDeadline ?? '',
  };
}

function emptyToNull(value: string): string | null {
  return value.trim() === '' ? null : value.trim();
}

function toAttributes(values: ApplicationFormValues): AttributesPayload {
  return {
    salaryMin: values.salaryMin ?? null,
    salaryMax: values.salaryMax ?? null,
    currency: values.currency === '' ? null : values.currency,
    location: emptyToNull(values.location),
    source: emptyToNull(values.source),
    vacancyUrl: emptyToNull(values.vacancyUrl),
    priority: values.priority ?? null,
    responseDeadline: emptyToNull(values.responseDeadline),
  };
}

function toPayload(values: ApplicationFormValues): ApplicationPayload {
  return {
    companyId: values.companyId,
    title: values.title,
    description: emptyToNull(values.description),
    appliedAt: values.appliedAt,
    workFormat: values.workFormat === '' ? null : values.workFormat,
    employmentType: values.employmentType === '' ? null : values.employmentType,
    attributes: toAttributes(values),
    skillIds: values.skillIds,
  };
}

export function ApplicationForm({ application, onSaved }: Props) {
  const isEdit = application !== undefined;
  const companies = useCompaniesQuery();
  const skills = useSkillsQuery();
  const createApplication = useCreateApplication();
  const updateApplication = useUpdateApplication(application?.id ?? '');
  const pushToast = useUiStore((state) => state.pushToast);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<ApplicationFormValues>({
    resolver: zodResolver(applicationFormSchema),
    defaultValues: getDefaultValues(application),
  });

  useEffect(() => {
    reset(getDefaultValues(application));
  }, [application, reset]);

  const applyServerError = useServerErrors<ApplicationFormValues>(setError, {
    fieldMap: FIELD_MAP,
    conflict: CONFLICT,
  });

  async function onSubmit(values: ApplicationFormValues) {
    try {
      const payload = toPayload(values);

      if (isEdit) {
        const { companyId, appliedAt, ...updatePayload } = payload;
        void companyId;
        void appliedAt;
        const saved = await updateApplication.mutateAsync(updatePayload);
        pushToast('success', 'Відгук оновлено');
        onSaved(saved.id);
      } else {
        const saved = await createApplication.mutateAsync(payload);
        pushToast('success', 'Відгук додано');
        onSaved(saved.id);
      }
    } catch (caught) {
      applyServerError(toApiError(caught));
    }
  }

  return (
    <form className="form" noValidate onSubmit={handleSubmit(onSubmit)} aria-label="Форма відгуку">
      <div className="form__row">
        {isEdit ? (
          <div className="field">
            <span className="field__label">Компанія</span>
            <p>{application.companyName ?? 'Без компанії'}</p>
          </div>
        ) : (
          <FormField id="companyId" label="Компанія" error={errors.companyId?.message}>
            {(aria) => (
              <select className="select" {...aria} {...register('companyId')}>
                <option value="">Обери компанію</option>
                {companies.data?.map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
              </select>
            )}
          </FormField>
        )}
        {isEdit ? (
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
            skills={skills.data ?? []}
            value={field.value}
            onChange={field.onChange}
            error={errors.skillIds?.message}
          />
        )}
      />

      <div className="form__row form__row--three">
        <FormField id="salaryMin" label="Зарплата від" error={errors.salaryMin?.message}>
          {(aria) => (
            <input
              className="input"
              type="number"
              min={0}
              {...aria}
              {...register('salaryMin', { setValueAs: toOptionalNumber })}
            />
          )}
        </FormField>
        <FormField id="salaryMax" label="Зарплата до" error={errors.salaryMax?.message}>
          {(aria) => (
            <input
              className="input"
              type="number"
              min={0}
              {...aria}
              {...register('salaryMax', { setValueAs: toOptionalNumber })}
            />
          )}
        </FormField>
        <FormField id="currency" label="Валюта" error={errors.currency?.message}>
          {(aria) => (
            <select className="select" {...aria} {...register('currency')}>
              <option value="">Не вказано</option>
              {CURRENCIES.map((currency) => (
                <option key={currency} value={currency}>
                  {currency}
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>

      <div className="form__row">
        <FormField id="location" label="Місце" error={errors.location?.message}>
          {(aria) => <input className="input" {...aria} {...register('location')} />}
        </FormField>
        <FormField id="source" label="Джерело" error={errors.source?.message}>
          {(aria) => <input className="input" {...aria} {...register('source')} />}
        </FormField>
      </div>

      <FormField id="vacancyUrl" label="Посилання на вакансію" error={errors.vacancyUrl?.message}>
        {(aria) => <input className="input" type="url" {...aria} {...register('vacancyUrl')} />}
      </FormField>

      <div className="form__row">
        <FormField id="priority" label="Пріоритет (1-5)" error={errors.priority?.message}>
          {(aria) => (
            <input
              className="input"
              type="number"
              min={1}
              max={5}
              {...aria}
              {...register('priority', { setValueAs: toOptionalNumber })}
            />
          )}
        </FormField>
        <FormField
          id="responseDeadline"
          label="Очікую відповідь до"
          error={errors.responseDeadline?.message}
        >
          {(aria) => (
            <input className="input" type="date" {...aria} {...register('responseDeadline')} />
          )}
        </FormField>
      </div>

      <div className="form__actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          {isEdit ? 'Зберегти зміни' : 'Додати відгук'}
        </button>
      </div>
    </form>
  );
}
