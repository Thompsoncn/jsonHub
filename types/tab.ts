export interface Tab {
  id: string;
  name: string;
  rawContent: string;
  isValid: boolean;
}

export interface TabsState {
  tabs: Tab[];
  activeTabId: string;
  hydrated: boolean;
}
