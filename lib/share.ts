import type { SharePayload } from "@/types/share";

const MAX_TABS = 50;
const MAX_RAW_CONTENT_PER_TAB = 200 * 1024; // 200KB
export const MAX_PAYLOAD_SIZE = 2 * 1024 * 1024; // 2MB
export const SHARE_TTL_SECONDS = 30 * 24 * 60 * 60; // 30 天
export const SHARE_KEY_PREFIX = "share:";

export function isValidSharePayload(value: unknown): value is SharePayload {
  if (!value || typeof value !== "object") return false;
  const body = value as Partial<SharePayload>;
  if (body.version !== 1) return false;
  if (!Array.isArray(body.tabs) || body.tabs.length === 0) return false;
  if (body.tabs.length > MAX_TABS) return false;
  if (typeof body.activeTabId !== "string") return false;

  for (const tab of body.tabs) {
    if (!tab || typeof tab !== "object") return false;
    if (typeof tab.id !== "string" || !tab.id) return false;
    if (typeof tab.name !== "string") return false;
    if (typeof tab.rawContent !== "string") return false;
    if (tab.rawContent.length > MAX_RAW_CONTENT_PER_TAB) return false;
    if (typeof tab.isValid !== "boolean") return false;
  }

  if (!body.tabs.some((t) => t.id === body.activeTabId)) return false;
  return true;
}

// 8 位 nanoid 字母表：去除 0/1/i/l/o/I/L/O 后的 54 个字符
const SHARE_ID_REGEX = /^[2-9a-hj-km-np-zA-HJ-KM-NP-Z]{8}$/;
export function isValidShareId(id: string): boolean {
  return SHARE_ID_REGEX.test(id);
}
