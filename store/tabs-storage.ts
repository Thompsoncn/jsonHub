import type { Tab, TabsState } from "@/types/tab";

export const STORAGE_KEY = "jsonhub:tabs-v1";
export const PENDING_IMPORT_KEY = "jsonhub:pending-import";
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
    // 静默：可能配额满或私密浏览
  }
}

export function writePendingImport(tabs: Tab[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PENDING_IMPORT_KEY, JSON.stringify(tabs));
  } catch {
    // 静默
  }
}

export function readPendingImport(): Tab[] | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(PENDING_IMPORT_KEY);
    if (!raw) return null;
    const tabs = JSON.parse(raw) as Tab[];
    if (!Array.isArray(tabs) || tabs.length === 0) return null;
    return tabs;
  } catch {
    return null;
  }
}

export function clearPendingImport(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(PENDING_IMPORT_KEY);
  } catch {
    // 静默
  }
}
