import { Tab, TabList, TabPanel, TabsRoot } from './TabsParts';

// Compound Components: <Tabs> ділить активну вкладку з Tabs.Tab і Tabs.Panel через контекст
export const Tabs = Object.assign(TabsRoot, { List: TabList, Tab, Panel: TabPanel });
