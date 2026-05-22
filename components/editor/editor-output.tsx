"use client";

import { useEffect, useState } from "react";
import JsonView from "@uiw/react-json-view";
import { AlertCircle, FileJson, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { safeParse } from "@/lib/json";
import { cn } from "@/lib/utils";
import { pathEqual, useJsonSearch, type JsonPath } from "@/hooks/use-json-search";
import { SearchBar } from "./search-bar";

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

  // 用 rawContent 当 key 强制 TreeView 在内容变更时重置内部搜索状态
  return <TreeView key={rawContent} value={result.value as object} />;
}

function TreeView({ value }: { value: object }) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [currentIndex, setCurrentIndex] = useState(0);

  // Cmd+F 通过 window 事件触发
  useEffect(() => {
    const handler = () => setSearchOpen(true);
    window.addEventListener("jsonhub:open-search", handler);
    return () => window.removeEventListener("jsonhub:open-search", handler);
  }, []);

  const matches = useJsonSearch(value, query);
  const matchCount = matches.length;
  const safeIndex =
    matchCount === 0 ? 0 : Math.min(currentIndex, matchCount - 1);
  const currentMatch = matches[safeIndex] ?? null;

  const next = () =>
    setCurrentIndex((i) => (matchCount === 0 ? 0 : (i + 1) % matchCount));
  const prev = () =>
    setCurrentIndex((i) =>
      matchCount === 0 ? 0 : (i - 1 + matchCount) % matchCount,
    );
  const closeSearch = () => {
    setSearchOpen(false);
    setQuery("");
    setCurrentIndex(0);
  };
  const onQueryChange = (q: string) => {
    setQuery(q);
    setCurrentIndex(0);
  };

  // 当前匹配滚动到可视区域
  useEffect(() => {
    if (!currentMatch) return;
    const el = document.querySelector("[data-search-current=true]");
    el?.scrollIntoView({ block: "center", behavior: "smooth" });
  }, [currentMatch]);

  const hitFor = (
    path: JsonPath,
    kind: "key" | "value",
  ): "current" | "hit" | null => {
    if (matchCount === 0) return null;
    const idx = matches.findIndex(
      (m) => m.kind === kind && pathEqual(m.path, path),
    );
    if (idx < 0) return null;
    return idx === safeIndex ? "current" : "hit";
  };

  return (
    <div className="h-full flex flex-col">
      {searchOpen ? (
        <SearchBar
          query={query}
          matchCount={matchCount}
          currentIndex={safeIndex}
          onQueryChange={onQueryChange}
          onNext={next}
          onPrev={prev}
          onClose={closeSearch}
        />
      ) : (
        <div className="px-3 py-1.5 border-b border-border bg-muted/20 text-[11px] text-muted-foreground">
          💡 悬停任一字段，点 [复制] 按钮即可拷贝该节点 · ⌘F 树内搜索
        </div>
      )}
      <div className="flex-1 overflow-auto p-3 text-sm font-mono">
        <JsonView
          value={value}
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
          <JsonView.KeyName
            render={(props, { keyName, keys }) => {
              if (keyName === undefined) return undefined;
              // react-json-view: keys 已经包含当前 keyName，无需再 append
              const path = (keys ?? []) as JsonPath;
              const hit = hitFor(path, "key");
              if (!hit) return undefined;
              const restProps = props as React.HTMLAttributes<HTMLSpanElement> & {
                className?: string;
              };
              return (
                <span
                  {...restProps}
                  data-search-current={hit === "current" ? "true" : undefined}
                  className={cn(
                    restProps.className,
                    hit === "current"
                      ? "json-search-current"
                      : "json-search-hit",
                  )}
                >
                  {keyName}
                </span>
              );
            }}
          />
          <JsonView.String
            render={(props, { keys, value: v }) => {
              // 同 KeyName: keys 已包含值所在 key 的完整路径
              const path = (keys ?? []) as JsonPath;
              const hit = hitFor(path, "value");
              if (!hit) return undefined;
              const restProps = props as React.HTMLAttributes<HTMLSpanElement> & {
                className?: string;
              };
              return (
                <span
                  {...restProps}
                  data-search-current={hit === "current" ? "true" : undefined}
                  className={cn(
                    restProps.className,
                    hit === "current"
                      ? "json-search-current"
                      : "json-search-hit",
                  )}
                >
                  {String(v ?? "")}
                </span>
              );
            }}
          />
        </JsonView>
      </div>
    </div>
  );
}
