"use client";

import JsonView from "@uiw/react-json-view";
import { AlertCircle, FileJson, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeParse } from "@/lib/json";

interface EditorOutputProps {
  rawContent: string;
  onLoadSample?: () => void;
}

export default function EditorOutput({
  rawContent,
  onLoadSample,
}: EditorOutputProps) {
  if (!rawContent.trim()) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4 p-6 text-center">
        <FileJson className="size-12 text-muted-foreground/40" strokeWidth={1.25} />
        <div className="space-y-1.5">
          <div className="text-sm font-medium">在左侧粘贴或输入 JSON</div>
          <div className="text-xs text-muted-foreground">
            右侧将实时展示为可折叠树形 · 悬停任一字段会出现 [复制] 按钮
          </div>
        </div>
        {onLoadSample && (
          <Button variant="outline" size="sm" onClick={onLoadSample}>
            <Sparkles className="size-3.5" />
            加载示例 JSON
          </Button>
        )}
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
    <div className="h-full flex flex-col">
      <div className="px-3 py-1.5 border-b border-border bg-muted/20 text-[11px] text-muted-foreground">
        💡 悬停任一字段，点 [复制] 按钮即可拷贝该节点
      </div>
      <div className="flex-1 overflow-auto p-3 text-sm font-mono">
        <JsonView
          value={result.value as object}
          collapsed={false}
          displayDataTypes={false}
          displayObjectSize={false}
          enableClipboard
        >
          <JsonView.Copied
            render={({ onClick }) => (
              <button
                type="button"
                onClick={
                  onClick as unknown as React.MouseEventHandler<HTMLButtonElement>
                }
                className="rjv-copy-pill"
                aria-label="复制此节点的值"
              >
                复制
              </button>
            )}
          />
        </JsonView>
      </div>
    </div>
  );
}
