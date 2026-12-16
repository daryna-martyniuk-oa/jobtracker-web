export const queryKeys = {
  applications: {
    all: ['applications'] as const,
    list: () => [...queryKeys.applications.all, 'list'] as const,
    detail: (id: string) => [...queryKeys.applications.all, 'detail', id] as const,
  },
  companies: {
    all: ['companies'] as const,
  },
  skills: {
    all: ['skills'] as const,
  },
};
