"use client";

import { useEffect, useRef } from "react";
import { Copy, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ShareDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  url: string;
  shareId: string;
}

export function ShareDialog({
  open,
  onOpenChange,
  url,
  shareId,
}: ShareDialogProps) {
  // 防止 StrictMode 下打开一次复制两次
  const copiedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!open || !url) return;
    if (copiedRef.current === url) return;
    copiedRef.current = url;
    navigator.clipboard.writeText(url).then(
      () => toast.success("链接已自动复制到剪贴板"),
      () => toast.message("链接已生成，请手动复制"),
    );
  }, [open, url]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast.success("已复制");
    } catch {
      toast.error("复制失败");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>分享已创建</DialogTitle>
          <DialogDescription>
            其他人通过此链接可以看到完全一样的多标签 JSON 视图。链接有效期 30 天。
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-2">
          <Input readOnly value={url} className="flex-1 font-mono text-xs" />
          <Button variant="outline" size="sm" onClick={handleCopy}>
            <Copy className="size-3.5" />
            复制
          </Button>
        </div>

        <div className="text-xs text-muted-foreground">分享 ID：{shareId}</div>

        <DialogFooter showCloseButton>
          <a
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ variant: "default", size: "sm" })}
          >
            <ExternalLink className="size-3.5" />
            在新标签页打开
          </a>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
