import type { SharePayload, ShareResponse } from "@/types/share";
import type { TabsState } from "@/types/tab";

export function toSharePayload(state: TabsState): SharePayload {
  return {
    version: 1,
    activeTabId: state.activeTabId,
    tabs: state.tabs.map((t) => ({
      id: t.id,
      name: t.name,
      rawContent: t.rawContent,
      isValid: t.isValid,
    })),
  };
}

export async function createShare(payload: SharePayload): Promise<ShareResponse> {
  const res = await fetch("/api/share", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    let message = `分享失败 (HTTP ${res.status})`;
    try {
      const data = (await res.json()) as { error?: string };
      if (data.error) message = data.error;
    } catch {
      // ignore
    }
    throw new Error(message);
  }

  return (await res.json()) as ShareResponse;
}
