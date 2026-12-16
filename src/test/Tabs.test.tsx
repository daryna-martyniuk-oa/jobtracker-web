import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { Tabs } from '../components/Tabs';

function renderTabs() {
  return render(
    <Tabs defaultValue="overview">
      <Tabs.List label="Розділи відгуку">
        <Tabs.Tab value="overview">Огляд</Tabs.Tab>
        <Tabs.Tab value="documents">Документи</Tabs.Tab>
        <Tabs.Tab value="history">Історія</Tabs.Tab>
      </Tabs.List>
      <Tabs.Panel value="overview">Оглядовий вміст</Tabs.Panel>
      <Tabs.Panel value="documents">Список документів</Tabs.Panel>
      <Tabs.Panel value="history">Історія змін</Tabs.Panel>
    </Tabs>,
  );
}

describe('Tabs compound component', () => {
  it('switches tabs by click and keeps selection accessibility attributes in sync', async () => {
    const user = userEvent.setup();
    renderTabs();

    const overview = screen.getByRole('tab', { name: 'Огляд' });
    const documents = screen.getByRole('tab', { name: 'Документи' });
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(documents).toHaveAttribute('aria-selected', 'false');

    await user.click(documents);
    expect(documents).toHaveAttribute('aria-selected', 'true');
    expect(overview).toHaveAttribute('aria-selected', 'false');
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Список документів');
  });

  it('supports ArrowRight, Home and End keyboard navigation', () => {
    renderTabs();
    const overview = screen.getByRole('tab', { name: 'Огляд' });
    const documents = screen.getByRole('tab', { name: 'Документи' });
    const history = screen.getByRole('tab', { name: 'Історія' });
    const tablist = screen.getByRole('tablist', { name: 'Розділи відгуку' });

    overview.focus();
    fireEvent.keyDown(tablist, { key: 'ArrowRight' });
    expect(documents).toHaveFocus();
    expect(documents).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(tablist, { key: 'End' });
    expect(history).toHaveFocus();
    expect(history).toHaveAttribute('aria-selected', 'true');

    fireEvent.keyDown(tablist, { key: 'Home' });
    expect(overview).toHaveFocus();
    expect(overview).toHaveAttribute('aria-selected', 'true');
    expect(within(tablist).getAllByRole('tab')).toHaveLength(3);
  });
});
