"use client";

import type { Action } from "@/store/tabs-reducer";
import type { TabsState } from "@/types/tab";
import { TabItem } from "./tab-item";
import { TabNewButton } from "./tab-new-button";

interface TabBarProps {
  state: TabsState;
  dispatch: React.Dispatch<Action>;
  readOnly?: boolean;
}

export function TabBar({ state, dispatch, readOnly = false }: TabBarProps) {
  return (
    <div
      role="tablist"
      className="flex items-stretch border-b border-border bg-muted/20 overflow-x-auto overflow-y-hidden"
    >
      {state.tabs.map((tab) => (
        <TabItem
          key={tab.id}
          tab={tab}
          isActive={tab.id === state.activeTabId}
          readOnly={readOnly}
          onActivate={() => dispatch({ type: "SWITCH_TAB", id: tab.id })}
          onClose={() => dispatch({ type: "REMOVE_TAB", id: tab.id })}
          onRename={(name) => dispatch({ type: "RENAME_TAB", id: tab.id, name })}
        />
      ))}
      {!readOnly && (
        <TabNewButton onClick={() => dispatch({ type: "ADD_TAB" })} />
      )}
    </div>
  );
}
