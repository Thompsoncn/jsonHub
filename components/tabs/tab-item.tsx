"use client";

import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { cn } from "@/lib/utils";
import type { Tab } from "@/types/tab";

interface TabItemProps {
  tab: Tab;
  isActive: boolean;
  readOnly?: boolean;
  onActivate: () => void;
  onClose: () => void;
  onRename: (name: string) => void;
}

export function TabItem({
  tab,
  isActive,
  readOnly = false,
  onActivate,
  onClose,
  onRename,
}: TabItemProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(tab.name);
  const inputRef = useRef<HTMLInputElement>(null);

  // 重命名 / 只读时禁用拖拽
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: tab.id,
    disabled: readOnly || editing,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  };

  useEffect(() => {
    if (editing) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [editing]);

  const commit = () => {
    setEditing(false);
    if (draft.trim() && draft.trim() !== tab.name) onRename(draft);
    else setDraft(tab.name);
  };

  const cancel = () => {
    setEditing(false);
    setDraft(tab.name);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      role="tab"
      aria-selected={isActive}
      onClick={() => !editing && onActivate()}
      onDoubleClick={() => {
        if (!readOnly) setEditing(true);
      }}
      className={cn(
        "group/tab relative flex items-center gap-2 h-9 pl-3 pr-1 border-r border-border cursor-pointer select-none transition-colors min-w-[120px] max-w-[200px]",
        isActive
          ? "bg-background text-foreground"
          : "bg-muted/40 text-muted-foreground hover:bg-muted/70",
        isDragging && "shadow-lg",
      )}
    >
      {!tab.isValid && (
        <span
          className="size-1.5 rounded-full bg-destructive shrink-0"
          aria-label="invalid JSON"
        />
      )}

      {editing ? (
        <input
          ref={inputRef}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={commit}
          onPointerDown={(e) => e.stopPropagation()}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              commit();
            } else if (e.key === "Escape") {
              e.preventDefault();
              cancel();
            }
          }}
          className="flex-1 min-w-0 bg-transparent text-sm outline-none border-b border-primary"
        />
      ) : (
        <span className="flex-1 min-w-0 truncate text-sm">{tab.name}</span>
      )}

      {!readOnly && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onClose();
          }}
          onPointerDown={(e) => e.stopPropagation()}
          aria-label={`close ${tab.name}`}
          className={cn(
            "size-5 inline-flex items-center justify-center rounded hover:bg-foreground/10 shrink-0 transition-opacity",
            isActive ? "opacity-100" : "opacity-0 group-hover/tab:opacity-100",
          )}
        >
          <X className="size-3" />
        </button>
      )}
      {readOnly && <span className="w-1" />}
    </div>
  );
}
