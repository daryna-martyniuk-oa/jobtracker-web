import type { ApplicationPayload, AttributesPayload } from '../api/applications';
import type { Application } from '../api/schemas';
import type { ApplicationFormValues } from './applicationFormSchema';
import { todayIso } from '../utils/format';

export const APPLICATION_FIELD_MAP = {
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

export const APPLICATION_CONFLICT = {
  field: 'title',
  message: 'Відгук з такою назвою вже існує',
} as const;

export function getApplicationFormDefaults(application?: Application): ApplicationFormValues {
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

export function toApplicationPayload(values: ApplicationFormValues): ApplicationPayload {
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
