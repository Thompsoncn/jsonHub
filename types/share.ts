import type { Tab } from "./tab";

export interface SharePayload {
  tabs: Tab[];
  activeTabId: string;
  version: 1;
}

export interface ShareResponse {
  id: string;
  url: string;
}
