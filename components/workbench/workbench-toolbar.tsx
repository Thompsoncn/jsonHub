"use client";

import { Braces, Share2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

export function WorkbenchToolbar() {
  return (
    <header className="flex items-center justify-between h-12 px-4 border-b border-border bg-background">
      <div className="flex items-center gap-2">
        <Braces className="size-5 text-primary" />
        <span className="font-semibold tracking-tight">JSONHub</span>
        <span className="text-xs text-muted-foreground ml-2">
          多标签 JSON 格式化与分享工具
        </span>
      </div>

      <div className="flex items-center gap-2">
        <Tooltip>
          <TooltipTrigger
            render={
              <Button variant="outline" size="sm" disabled>
                <Share2 className="size-3.5" />
                分享
              </Button>
            }
          />
          <TooltipContent>D 阶段接入云端分享</TooltipContent>
        </Tooltip>
      </div>
    </header>
  );
}
