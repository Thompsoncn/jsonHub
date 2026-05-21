"use client";

import { useEffect, useId, useReducer } from "react";
import { createInitialState, tabsReducer } from "@/store/tabs-reducer";
import {
  clearPendingImport,
  loadFromStorage,
  readPendingImport,
  saveToStorage,
} from "@/store/tabs-storage";
import { useDebouncedValue } from "@/hooks/use-debounce";

export function useTabs() {
  // useId() 保证 SSR / 客户端首屏使用相同的初始 tab id，避免 hydration mismatch。
  const initialId = useId();
  const [state, dispatch] = useReducer(tabsReducer, undefined, () =>
    createInitialState(initialId),
  );

  useEffect(() => {
    const saved = loadFromStorage();
    if (saved) dispatch({ type: "HYDRATE", state: saved });
    else dispatch({ type: "MARK_HYDRATED" });

    // /share/[id] 页面通过 LS 暂存 pending-import → 跳回首页时合并
    const pending = readPendingImport();
    if (pending && pending.length > 0) {
      dispatch({ type: "IMPORT_FROM_SHARE", tabs: pending });
      clearPendingImport();
    }
  }, []);

  const debounced = useDebouncedValue(state, 400);
  useEffect(() => {
    if (debounced.hydrated) saveToStorage(debounced);
  }, [debounced]);

  return { state, dispatch };
}
