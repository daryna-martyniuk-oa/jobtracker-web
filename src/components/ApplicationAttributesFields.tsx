import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type { ApplicationFormValues } from '../forms/applicationFormSchema';
import { CURRENCIES } from '../types/lookups';
import { toOptionalNumber } from '../utils/format';
import { FormField } from './FormField';

type Props = {
  register: UseFormRegister<ApplicationFormValues>;
  errors: FieldErrors<ApplicationFormValues>;
};

export function ApplicationAttributesFields({ register, errors }: Props) {
  return (
    <>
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
    </>
  );
}
