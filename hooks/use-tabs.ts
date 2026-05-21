"use client";

import { useEffect, useId, useReducer } from "react";
import { createInitialState, tabsReducer } from "@/store/tabs-reducer";
import { loadFromStorage, saveToStorage } from "@/store/tabs-storage";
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
  }, []);

  const debounced = useDebouncedValue(state, 400);
  useEffect(() => {
    // 用 state 自身的 hydrated 字段做门控，避免 ref-同 pass 竞态把 LS 覆盖。
    if (debounced.hydrated) saveToStorage(debounced);
  }, [debounced]);

  return { state, dispatch };
}
