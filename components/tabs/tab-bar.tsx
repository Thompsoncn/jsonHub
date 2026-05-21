"use client";

import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  horizontalListSortingStrategy,
  SortableContext,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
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
  // 5px 移动门槛, 避免和"单击切换 Tab"冲突
  // KeyboardSensor: Space 拾起 / 方向键移动 / Space 放下 (a11y)
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    dispatch({
      type: "REORDER_TABS",
      fromId: String(active.id),
      toId: String(over.id),
    });
  };

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={state.tabs.map((t) => t.id)}
        strategy={horizontalListSortingStrategy}
      >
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
              onRename={(name) =>
                dispatch({ type: "RENAME_TAB", id: tab.id, name })
              }
            />
          ))}
          {!readOnly && (
            <TabNewButton onClick={() => dispatch({ type: "ADD_TAB" })} />
          )}
        </div>
      </SortableContext>
    </DndContext>
  );
}
