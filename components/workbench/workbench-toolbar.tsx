"use client";

import { Braces } from "lucide-react";
import type { TabsState } from "@/types/tab";
import { ShareButton } from "@/components/share/share-button";
import { ImportButton } from "@/components/share/import-button";

interface WorkbenchToolbarProps {
  state: TabsState;
  readOnly?: boolean;
  shareId?: string;
}

export function WorkbenchToolbar({
  state,
  readOnly = false,
  shareId,
}: WorkbenchToolbarProps) {
  return (
    <header className="flex items-center justify-between h-12 px-4 border-b border-border bg-background">
      <div className="flex items-center gap-2">
        <Braces className="size-5 text-primary" />
        <span className="font-semibold tracking-tight">JSONHub</span>
        {readOnly ? (
          <span className="text-xs text-muted-foreground ml-2">
            只读分享视图{shareId ? ` · ${shareId}` : ""}
          </span>
        ) : (
          <span className="text-xs text-muted-foreground ml-2">
            多标签 JSON 格式化与分享工具
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        {readOnly ? (
          <ImportButton tabs={state.tabs} />
        ) : (
          <ShareButton state={state} />
        )}
      </div>
    </header>
  );
}
