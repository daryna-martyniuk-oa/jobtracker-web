import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toApiError } from '../api/client';
import type { Application } from '../api/schemas';
import { applicationFormSchema, type ApplicationFormValues } from '../forms/applicationFormSchema';
import {
  APPLICATION_CONFLICT,
  APPLICATION_FIELD_MAP,
  getApplicationFormDefaults,
  toApplicationPayload,
} from '../forms/applicationFormData';
import { useCreateApplication, useUpdateApplication } from '../hooks/mutations';
import { useCompaniesQuery, useSkillsQuery } from '../hooks/queries';
import { useServerErrors } from '../hooks/useServerErrors';
import { useUiStore } from '../state/useUiStore';
import { ApplicationAttributesFields } from './ApplicationAttributesFields';
import { ApplicationMainFields } from './ApplicationMainFields';

type Props = {
  application?: Application;
  onSaved: (id: string) => void;
};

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
    defaultValues: getApplicationFormDefaults(application),
  });

  useEffect(() => {
    reset(getApplicationFormDefaults(application));
  }, [application, reset]);

  const applyServerError = useServerErrors<ApplicationFormValues>(setError, {
    fieldMap: APPLICATION_FIELD_MAP,
    conflict: APPLICATION_CONFLICT,
  });

  async function onSubmit(values: ApplicationFormValues) {
    try {
      const payload = toApplicationPayload(values);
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
      <ApplicationMainFields
        application={application}
        companies={companies.data ?? []}
        skills={skills.data ?? []}
        control={control}
        register={register}
        errors={errors}
      />
      <ApplicationAttributesFields register={register} errors={errors} />
      <div className="form__actions">
        <button type="submit" className="button" disabled={isSubmitting}>
          {isEdit ? 'Зберегти зміни' : 'Додати відгук'}
        </button>
      </div>
    </form>
  );
}
