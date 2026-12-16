import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { toApiError } from '../api/client';
import { companyFormSchema, type CompanyFormValues } from '../forms/companyFormSchema';
import { useCreateCompany } from '../hooks/mutations';
import { useServerErrors } from '../hooks/useServerErrors';
import { useUiStore } from '../state/useUiStore';
import { FormField } from './FormField';

const FIELD_MAP = { name: 'name', website: 'website', notes: 'notes' } as const;
const CONFLICT = { field: 'name', message: 'Компанія з такою назвою вже існує' } as const;

export function CompanyForm() {
  const createCompany = useCreateCompany();
  const pushToast = useUiStore((state) => state.pushToast);

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(companyFormSchema),
    defaultValues: { name: '', website: '', notes: '' },
  });

  const applyServerError = useServerErrors<CompanyFormValues>(setError, {
    fieldMap: FIELD_MAP,
    conflict: CONFLICT,
  });

  async function onSubmit(values: CompanyFormValues) {
    try {
      await createCompany.mutateAsync({
        name: values.name,
        website: values.website === '' ? null : values.website,
        notes: values.notes === '' ? null : values.notes,
      });
      pushToast('success', 'Компанію додано');
      reset();
    } catch (caught) {
      applyServerError(toApiError(caught));
    }
  }

  return (
    <form className="form" noValidate onSubmit={handleSubmit(onSubmit)} aria-label="Нова компанія">
      <FormField id="company-name" label="Назва" error={errors.name?.message}>
        {(aria) => <input className="input" {...aria} {...register('name')} />}
      </FormField>
      <FormField id="company-website" label="Сайт" error={errors.website?.message}>
        {(aria) => <input className="input" type="url" {...aria} {...register('website')} />}
      </FormField>
      <FormField id="company-notes" label="Нотатки" error={errors.notes?.message}>
        {(aria) => <textarea className="textarea" {...aria} {...register('notes')} />}
      </FormField>
      <div className="form__actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          Додати компанію
        </button>
      </div>
    </form>
  );
}
