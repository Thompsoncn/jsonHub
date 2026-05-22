"use client";

import { useEffect, useRef } from "react";
import { ChevronDown, ChevronUp, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

interface SearchBarProps {
  query: string;
  matchCount: number;
  currentIndex: number;
  onQueryChange: (next: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onClose: () => void;
}

export function SearchBar({
  query,
  matchCount,
  currentIndex,
  onQueryChange,
  onNext,
  onPrev,
  onClose,
}: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  return (
    <div className="flex items-center gap-1 px-2 py-1.5 border-b border-border bg-muted/30">
      <Search className="size-3.5 text-muted-foreground shrink-0" />
      <Input
        ref={inputRef}
        value={query}
        onChange={(e) => onQueryChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            if (e.shiftKey) onPrev();
            else onNext();
          } else if (e.key === "Escape") {
            e.preventDefault();
            onClose();
          }
        }}
        placeholder="搜索 key 或字符串值"
        className="h-7 flex-1 min-w-0 text-xs"
        aria-label="搜索 JSON"
      />
      <span className="text-[11px] text-muted-foreground tabular-nums min-w-[3rem] text-right">
        {matchCount === 0
          ? query
            ? "无结果"
            : ""
          : `${currentIndex + 1} / ${matchCount}`}
      </span>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onPrev}
        disabled={matchCount === 0}
        aria-label="上一个匹配"
      >
        <ChevronUp className="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onNext}
        disabled={matchCount === 0}
        aria-label="下一个匹配"
      >
        <ChevronDown className="size-3.5" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        onClick={onClose}
        aria-label="关闭搜索"
      >
        <X className="size-3.5" />
      </Button>
    </div>
  );
}
