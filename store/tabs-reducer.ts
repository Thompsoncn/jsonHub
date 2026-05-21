import type { Tab, TabsState } from "@/types/tab";
import { genTabId } from "@/lib/nanoid";

export type Action =
  | { type: "ADD_TAB" }
  | { type: "REMOVE_TAB"; id: string }
  | { type: "SWITCH_TAB"; id: string }
  | { type: "RENAME_TAB"; id: string; name: string }
  | { type: "UPDATE_CONTENT"; id: string; rawContent: string; isValid: boolean }
  | { type: "REORDER_TABS"; fromId: string; toId: string }
  | { type: "HYDRATE"; state: TabsState }
  | { type: "MARK_HYDRATED" }
  | { type: "IMPORT_FROM_SHARE"; tabs: Tab[] }
  | { type: "RESET" };

function makeTab(name: string, id?: string): Tab {
  return {
    id: id ?? genTabId(),
    name,
    rawContent: "",
    isValid: true,
  };
}

export function createInitialState(seedId?: string): TabsState {
  const first = makeTab("Untitled-1", seedId);
  return {
    tabs: [first],
    activeTabId: first.id,
    hydrated: false,
  };
}

export function tabsReducer(state: TabsState, action: Action): TabsState {
  switch (action.type) {
    case "ADD_TAB": {
      const newTab = makeTab(`Untitled-${state.tabs.length + 1}`);
      return {
        ...state,
        tabs: [...state.tabs, newTab],
        activeTabId: newTab.id,
      };
    }

    case "REMOVE_TAB": {
      const idx = state.tabs.findIndex((t) => t.id === action.id);
      if (idx === -1) return state;
      const next = state.tabs.filter((t) => t.id !== action.id);
      if (next.length === 0) {
        // 关闭最后一个 → 重置但保留 hydrated 状态
        return { ...createInitialState(), hydrated: state.hydrated };
      }
      let activeTabId = state.activeTabId;
      if (state.activeTabId === action.id) {
        const fallback = next[idx] ?? next[idx - 1] ?? next[0];
        activeTabId = fallback.id;
      }
      return { ...state, tabs: next, activeTabId };
    }

    case "SWITCH_TAB": {
      if (!state.tabs.some((t) => t.id === action.id)) return state;
      return { ...state, activeTabId: action.id };
    }

    case "RENAME_TAB": {
      const trimmed = action.name.trim() || "Untitled";
      return {
        ...state,
        tabs: state.tabs.map((t) =>
          t.id === action.id ? { ...t, name: trimmed } : t,
        ),
      };
    }

    case "UPDATE_CONTENT": {
      return {
        ...state,
        tabs: state.tabs.map((t) =>
          t.id === action.id
            ? { ...t, rawContent: action.rawContent, isValid: action.isValid }
            : t,
        ),
      };
    }

    case "REORDER_TABS": {
      if (action.fromId === action.toId) return state;
      const fromIdx = state.tabs.findIndex((t) => t.id === action.fromId);
      const toIdx = state.tabs.findIndex((t) => t.id === action.toId);
      if (fromIdx === -1 || toIdx === -1) return state;
      const next = [...state.tabs];
      const [moved] = next.splice(fromIdx, 1);
      next.splice(toIdx, 0, moved);
      return { ...state, tabs: next };
    }

    case "HYDRATE": {
      // 已经 hydrated 过则不再吃 HYDRATE，避免 StrictMode 二次挂载时
      // 把 IMPORT_FROM_SHARE 已追加的 tab 又覆盖掉
      if (state.hydrated) return state;
      if (!isValidState(action.state)) return state;
      return { ...action.state, hydrated: true };
    }

    case "MARK_HYDRATED": {
      if (state.hydrated) return state;
      return { ...state, hydrated: true };
    }

    case "IMPORT_FROM_SHARE": {
      if (action.tabs.length === 0) return state;
      // 重新生成 id，避免和现有 Tab 冲突
      const reIded = action.tabs.map((t) => ({ ...t, id: genTabId() }));
      return {
        ...state,
        tabs: [...state.tabs, ...reIded],
        activeTabId: reIded[0].id,
      };
    }

    case "RESET": {
      // Reset 后立刻标记已 hydrated，否则会再次触发 LS 还原流程
      return { ...createInitialState(), hydrated: true };
    }

    default:
      return state;
  }
}

function isValidState(value: unknown): value is TabsState {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<TabsState>;
  if (!Array.isArray(candidate.tabs) || candidate.tabs.length === 0) return false;
  if (typeof candidate.activeTabId !== "string") return false;
  for (const tab of candidate.tabs) {
    if (!tab || typeof tab !== "object") return false;
    if (typeof tab.id !== "string") return false;
    if (typeof tab.name !== "string") return false;
    if (typeof tab.rawContent !== "string") return false;
    if (typeof tab.isValid !== "boolean") return false;
  }
  if (!candidate.tabs.some((t) => t.id === candidate.activeTabId)) return false;
  return true;
}
