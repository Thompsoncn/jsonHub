"use client";

import { useReducer } from "react";
import { useTabs } from "@/hooks/use-tabs";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { createInitialState, tabsReducer } from "@/store/tabs-reducer";
import { TabBar } from "@/components/tabs/tab-bar";
import { JsonEditor } from "@/components/editor/json-editor";
import type { SharePayload } from "@/types/share";
import { WorkbenchToolbar } from "./workbench-toolbar";

interface WorkbenchProps {
  /** 提供则进入只读分享视图，使用入参作为本地 state，不读写 localStorage */
  initialPayload?: SharePayload;
  shareId?: string;
}

export function Workbench({ initialPayload, shareId }: WorkbenchProps) {
  if (initialPayload) {
    return <ShareView payload={initialPayload} shareId={shareId} />;
  }
  return <HomeView />;
}

function HomeView() {
  const { state, dispatch } = useTabs();
  const activeTab = state.tabs.find((t) => t.id === state.activeTabId);
  useKeyboardShortcuts({ activeTab, dispatch });
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <WorkbenchToolbar state={state} />
      <TabBar state={state} dispatch={dispatch} />
      {activeTab ? (
        <JsonEditor tab={activeTab} dispatch={dispatch} />
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function ShareView({
  payload,
  shareId,
}: {
  payload: SharePayload;
  shareId?: string;
}) {
  // 用同一个 reducer，但起始 state 来自 share payload；本地状态、不落盘
  const [state, dispatch] = useReducer(tabsReducer, undefined, () => ({
    ...createInitialState(),
    tabs: payload.tabs,
    activeTabId: payload.activeTabId,
    hydrated: true,
  }));
  const activeTab = state.tabs.find((t) => t.id === state.activeTabId);
  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <WorkbenchToolbar state={state} readOnly shareId={shareId} />
      <TabBar state={state} dispatch={dispatch} readOnly />
      {activeTab ? (
        <JsonEditor tab={activeTab} dispatch={dispatch} readOnly />
      ) : (
        <EmptyState />
      )}
    </div>
  );
}

function EmptyState() {
  return (
    <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
      没有激活的 Tab
    </div>
  );
}
