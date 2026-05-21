"use client";

import { useTabs } from "@/hooks/use-tabs";
import { TabBar } from "@/components/tabs/tab-bar";
import { JsonEditor } from "@/components/editor/json-editor";
import { WorkbenchToolbar } from "./workbench-toolbar";

export function Workbench() {
  const { state, dispatch } = useTabs();
  const activeTab = state.tabs.find((t) => t.id === state.activeTabId);

  return (
    <div className="flex flex-col h-screen w-screen overflow-hidden">
      <WorkbenchToolbar />
      <TabBar state={state} dispatch={dispatch} />
      {activeTab ? (
        <JsonEditor tab={activeTab} dispatch={dispatch} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-sm text-muted-foreground">
          没有激活的 Tab
        </div>
      )}
    </div>
  );
}
