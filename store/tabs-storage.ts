import type { TabsState } from "@/types/tab";

export const STORAGE_KEY = "jsonhub:tabs-v1";
export const STORAGE_VERSION = 1 as const;

interface StoredPayload {
  version: typeof STORAGE_VERSION;
  state: TabsState;
}

export function loadFromStorage(): TabsState | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredPayload>;
    if (parsed.version !== STORAGE_VERSION) return null;
    return parsed.state ?? null;
  } catch {
    return null;
  }
}

export function saveToStorage(state: TabsState): void {
  if (typeof window === "undefined") return;
  try {
    const payload: StoredPayload = { version: STORAGE_VERSION, state };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // ignore quota / disabled storage
  }
}
