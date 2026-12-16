import { useId, useState, type KeyboardEvent, type ReactNode } from 'react';
import { TabsContext, useTabsContext } from './tabsContext';

// Індекс вкладки після натискання клавіші стрілок, Home чи End; null, якщо клавіша не стосується вкладок
function getNextIndex(key: string, index: number, length: number): number | null {
  if (index === -1) {
    return null;
  }

  switch (key) {
    case 'ArrowRight':
      return (index + 1) % length;
    case 'ArrowLeft':
      return (index - 1 + length) % length;
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
    default:
      return null;
  }
}

// Compound Components: Tabs ділить стан (активна вкладка) з Tabs.Tab і Tabs.Panel
// через контекст, а розмітку композиціює той, хто його використовує
export function TabsRoot({
  defaultValue,
  children,
}: {
  defaultValue: string;
  children: ReactNode;
}) {
  const baseId = useId();
  const [value, setValue] = useState(defaultValue);

  return (
    <TabsContext.Provider value={{ baseId, value, select: setValue }}>
      <div className="tabs">{children}</div>
    </TabsContext.Provider>
  );
}

export function TabList({ label, children }: { label: string; children: ReactNode }) {
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const tabs = Array.from(
      event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]'),
    );
    const index = tabs.findIndex((tab) => tab === document.activeElement);
    const next = getNextIndex(event.key, index, tabs.length);

    if (next === null) {
      return;
    }

    event.preventDefault();
    tabs[next]?.focus();
    tabs[next]?.click();
  }

  return (
    <div className="tabs__list" role="tablist" aria-label={label} onKeyDown={handleKeyDown}>
      {children}
    </div>
  );
}

export function Tab({ value, children }: { value: string; children: ReactNode }) {
  const { baseId, value: active, select } = useTabsContext();
  const selected = active === value;

  return (
    <button
      type="button"
      role="tab"
      id={`${baseId}-tab-${value}`}
      aria-selected={selected}
      aria-controls={`${baseId}-panel-${value}`}
      tabIndex={selected ? 0 : -1}
      className="tabs__tab"
      onClick={() => select(value)}
    >
      {children}
    </button>
  );
}

export function TabPanel({ value, children }: { value: string; children: ReactNode }) {
  const { baseId, value: active } = useTabsContext();

  return (
    <div
      role="tabpanel"
      id={`${baseId}-panel-${value}`}
      aria-labelledby={`${baseId}-tab-${value}`}
      hidden={active !== value}
      className="tabs__panel"
    >
      {active === value ? children : null}
    </div>
  );
}
