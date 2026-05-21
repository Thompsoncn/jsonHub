"use client";

import JsonView from "@uiw/react-json-view";
import { AlertCircle } from "lucide-react";
import { safeParse } from "@/lib/json";

interface EditorOutputProps {
  rawContent: string;
}

export default function EditorOutput({ rawContent }: EditorOutputProps) {
  if (!rawContent.trim()) {
    return (
      <div className="h-full flex items-center justify-center text-sm text-muted-foreground">
        在左侧输入或粘贴 JSON，右侧实时展示
      </div>
    );
  }

  const result = safeParse(rawContent);

  if (!result.ok) {
    return (
      <div className="h-full p-4 overflow-auto">
        <div className="flex items-start gap-2 rounded-md border border-destructive/40 bg-destructive/5 p-3 text-sm text-destructive">
          <AlertCircle className="size-4 mt-0.5 shrink-0" />
          <div>
            <div className="font-medium">JSON 解析失败</div>
            <div className="mt-1 font-mono text-xs whitespace-pre-wrap break-words">
              {result.error}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full overflow-auto p-3 text-sm font-mono">
      <JsonView
        value={result.value as object}
        collapsed={2}
        displayDataTypes={false}
        displayObjectSize={false}
        enableClipboard
      />
    </div>
  );
}
