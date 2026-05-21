"use client";

import dynamic from "next/dynamic";
import { Group, Panel, Separator } from "react-resizable-panels";
import type { Action } from "@/store/tabs-reducer";
import type { Tab } from "@/types/tab";
import { safeParse } from "@/lib/json";
import { EditorToolbar } from "./editor-toolbar";

// CodeMirror 与 react-json-view 都依赖浏览器 API，避开 SSR
const EditorInput = dynamic(() => import("./editor-input"), {
  ssr: false,
  loading: () => <div className="h-full bg-muted/10" />,
});

const EditorOutput = dynamic(() => import("./editor-output"), {
  ssr: false,
  loading: () => <div className="h-full bg-muted/10" />,
});

interface JsonEditorProps {
  tab: Tab;
  dispatch: React.Dispatch<Action>;
}

export function JsonEditor({ tab, dispatch }: JsonEditorProps) {
  const updateContent = (next: string, isValidOverride?: boolean) => {
    const isValid =
      typeof isValidOverride === "boolean"
        ? isValidOverride
        : safeParse(next).ok;
    dispatch({
      type: "UPDATE_CONTENT",
      id: tab.id,
      rawContent: next,
      isValid,
    });
  };

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <EditorToolbar
        rawContent={tab.rawContent}
        onChange={(next, isValid) => updateContent(next, isValid)}
      />

      <Group orientation="horizontal" className="flex-1 min-h-0">
        <Panel defaultSize={50} minSize={25}>
          {/* key 强制重建 CodeMirror，保证撤销栈在 Tab 切换后独立 */}
          <EditorInput
            key={tab.id}
            value={tab.rawContent}
            onChange={(next) => updateContent(next)}
          />
        </Panel>

        <Separator className="w-px bg-border hover:bg-primary/40 transition-colors data-dragging:bg-primary cursor-col-resize" />

        <Panel defaultSize={50} minSize={25}>
          <EditorOutput rawContent={tab.rawContent} />
        </Panel>
      </Group>
    </div>
  );
}
