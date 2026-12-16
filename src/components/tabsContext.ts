import { createContext, useContext } from 'react';

export type TabsContextValue = {
  baseId: string;
  value: string;
  select: (value: string) => void;
};

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabsContext(): TabsContextValue {
  const context = useContext(TabsContext);

  if (!context) {
    throw new Error('Tabs.* має використовуватися всередині <Tabs>');
  }

  return context;
}
