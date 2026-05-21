"use client";

import { Copy, Minimize2, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { formatJson, minifyJson, safeParse } from "@/lib/json";

interface EditorToolbarProps {
  rawContent: string;
  onChange?: (next: string, isValid: boolean) => void;
  readOnly?: boolean;
}

export function EditorToolbar({
  rawContent,
  onChange,
  readOnly = false,
}: EditorToolbarProps) {
  const handleFormat = () => {
    if (!onChange) return;
    if (!safeParse(rawContent).ok) {
      toast.error("无法格式化：JSON 非法");
      return;
    }
    onChange(formatJson(rawContent, 2), true);
  };

  const handleMinify = () => {
    if (!onChange) return;
    if (!safeParse(rawContent).ok) {
      toast.error("无法压缩：JSON 非法");
      return;
    }
    onChange(minifyJson(rawContent), true);
  };

  const handleCopy = async () => {
    if (!rawContent) {
      toast.message("内容为空");
      return;
    }
    try {
      await navigator.clipboard.writeText(rawContent);
      toast.success("已复制到剪贴板");
    } catch {
      toast.error("复制失败");
    }
  };

  const handleClear = () => {
    if (!onChange || !rawContent) return;
    onChange("", true);
    toast.message("已清空");
  };

  const empty = !rawContent.trim();

  return (
    <div className="flex items-center gap-1 px-2 h-10 border-b border-border bg-muted/10">
      {!readOnly && (
        <>
          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleFormat}
                  disabled={empty}
                >
                  <Sparkles className="size-3.5" />
                  格式化
                </Button>
              }
            />
            <TooltipContent>整理缩进为 2 空格</TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger
              render={
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleMinify}
                  disabled={empty}
                >
                  <Minimize2 className="size-3.5" />
                  压缩
                </Button>
              }
            />
            <TooltipContent>去除所有空白字符</TooltipContent>
          </Tooltip>
        </>
      )}

      <Tooltip>
        <TooltipTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              onClick={handleCopy}
              disabled={empty}
            >
              <Copy className="size-3.5" />
              复制
            </Button>
          }
        />
        <TooltipContent>复制原始 JSON 到剪贴板</TooltipContent>
      </Tooltip>

      <div className="flex-1" />

      {!readOnly && (
        <Tooltip>
          <TooltipTrigger
            render={
              <Button
                variant="ghost"
                size="sm"
                onClick={handleClear}
                disabled={empty}
              >
                <Trash2 className="size-3.5" />
                清空
              </Button>
            }
          />
          <TooltipContent>清空当前 Tab 内容</TooltipContent>
        </Tooltip>
      )}

      {readOnly && (
        <span className="text-xs text-muted-foreground px-2">只读分享视图</span>
      )}
    </div>
  );
}
