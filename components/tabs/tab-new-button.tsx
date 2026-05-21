"use client";

import { Plus } from "lucide-react";

interface TabNewButtonProps {
  onClick: () => void;
}

export function TabNewButton({ onClick }: TabNewButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="new tab"
      className="size-9 inline-flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted/70 transition-colors shrink-0"
    >
      <Plus className="size-4" />
    </button>
  );
}
