import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createApplication } from '../api/applications';
import { getCompanies } from '../api/companies';
import { getSkills } from '../api/skills';
import { ApplicationForm } from '../components/ApplicationForm';
import { companyFixture, applicationFixture, skillFixture } from './fixtures';
import { renderWithQueryClient } from './testUtils';

vi.mock('../api/applications', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/applications')>();
  return { ...actual, createApplication: vi.fn() };
});

vi.mock('../api/companies', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/companies')>();
  return { ...actual, getCompanies: vi.fn() };
});

vi.mock('../api/skills', async (importOriginal) => {
  const actual = await importOriginal<typeof import('../api/skills')>();
  return { ...actual, getSkills: vi.fn() };
});

describe('ApplicationForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getCompanies).mockResolvedValue([companyFixture]);
    vi.mocked(getSkills).mockResolvedValue([skillFixture]);
  });

  it('shows accessible validation errors for an empty form', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<ApplicationForm onSaved={vi.fn()} />);

    await user.click(screen.getByRole('button', { name: 'Додати відгук' }));

    const title = screen.getByRole('textbox', { name: 'Назва відгуку' });
    expect(title).toHaveAttribute('aria-invalid', 'true');
    expect(title.getAttribute('aria-describedby')?.split(' ')).toContain('title-hint');
    expect(title.getAttribute('aria-describedby')?.split(' ')).toContain('title-error');
    expect(screen.getByText('Мінімум 3 символи')).toBeInTheDocument();

    const company = screen.getByLabelText('Компанія');
    expect(company).toHaveAttribute('aria-invalid', 'true');
    expect(company).toHaveAttribute('aria-describedby', 'companyId-error');

    const skills = screen.getByRole('group', { name: 'Скіли' });
    expect(skills).toHaveAttribute('aria-describedby', 'skills-error');
    expect(screen.getByText('Обери хоча б один скіл')).toBeInTheDocument();
    expect(createApplication).not.toHaveBeenCalled();
  });

  it('reports an invalid salary range with associated field errors', async () => {
    const user = userEvent.setup();
    renderWithQueryClient(<ApplicationForm onSaved={vi.fn()} />);

    await screen.findByRole('option', { name: 'Acme' });
    await user.selectOptions(screen.getByLabelText('Компанія'), companyFixture.id);
    await user.type(screen.getByRole('textbox', { name: 'Назва відгуку' }), 'Frontend Engineer');
    await user.selectOptions(screen.getByLabelText('Формат роботи'), 'Remote');
    await user.selectOptions(screen.getByLabelText('Тип зайнятості'), 'FullTime');
    await user.click(screen.getByRole('checkbox', { name: 'TypeScript' }));
    await user.type(screen.getByLabelText('Зарплата від'), '90000');
    await user.type(screen.getByLabelText('Зарплата до'), '70000');
    await user.selectOptions(screen.getByLabelText('Валюта'), 'USD');
    await user.click(screen.getByRole('button', { name: 'Додати відгук' }));

    const salaryMax = screen.getByLabelText('Зарплата до');
    expect(salaryMax).toHaveAttribute('aria-invalid', 'true');
    expect(salaryMax).toHaveAttribute('aria-describedby', 'salaryMax-error');
    expect(await screen.findByText('Максимум не може бути меншим за мінімум')).toBeInTheDocument();
    expect(createApplication).not.toHaveBeenCalled();
  });

  it('submits valid values through the create API', async () => {
    const user = userEvent.setup();
    const onSaved = vi.fn();
    const created = applicationFixture({ title: 'Frontend Engineer', id: 'created-application' });
    vi.mocked(createApplication).mockResolvedValue(created);
    renderWithQueryClient(<ApplicationForm onSaved={onSaved} />);

    await screen.findByRole('option', { name: 'Acme' });
    await user.selectOptions(screen.getByLabelText('Компанія'), companyFixture.id);
    await user.type(screen.getByRole('textbox', { name: 'Назва відгуку' }), 'Frontend Engineer');
    await user.type(screen.getByRole('textbox', { name: 'Нотатки' }), 'A great team.');
    await user.selectOptions(screen.getByLabelText('Формат роботи'), 'Remote');
    await user.selectOptions(screen.getByLabelText('Тип зайнятості'), 'FullTime');
    await user.click(screen.getByRole('checkbox', { name: 'TypeScript' }));
    await user.type(screen.getByLabelText('Зарплата від'), '90000');
    await user.type(screen.getByLabelText('Зарплата до'), '120000');
    await user.selectOptions(screen.getByLabelText('Валюта'), 'USD');
    await user.click(screen.getByRole('button', { name: 'Додати відгук' }));

    await waitFor(() => {
      expect(createApplication).toHaveBeenCalled();
      expect(vi.mocked(createApplication).mock.calls[0]?.[0]).toEqual(
        expect.objectContaining({
          companyId: companyFixture.id,
          title: 'Frontend Engineer',
          workFormat: 'Remote',
          employmentType: 'FullTime',
          skillIds: [skillFixture.id],
          attributes: expect.objectContaining({
            salaryMin: 90000,
            salaryMax: 120000,
            currency: 'USD',
          }),
        }),
      );
      expect(onSaved).toHaveBeenCalledWith('created-application');
    });
  });
});
