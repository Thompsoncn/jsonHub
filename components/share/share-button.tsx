"use client";

import { useState } from "react";
import { Loader2, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createShare, toSharePayload } from "@/lib/share-client";
import type { TabsState } from "@/types/tab";
import { ShareDialog } from "./share-dialog";

interface ShareButtonProps {
  state: TabsState;
}

export function ShareButton({ state }: ShareButtonProps) {
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [shareId, setShareId] = useState("");
  const [url, setUrl] = useState("");

  const handleClick = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const res = await createShare(toSharePayload(state));
      setShareId(res.id);
      setUrl(res.url);
      setOpen(true);
    } catch (e) {
      toast.error(e instanceof Error ? e.message : "分享失败");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        variant="default"
        size="sm"
        data-shortcut="share"
        onClick={handleClick}
        disabled={loading || state.tabs.length === 0}
      >
        {loading ? (
          <Loader2 className="size-3.5 animate-spin" />
        ) : (
          <Share2 className="size-3.5" />
        )}
        分享
      </Button>
      <ShareDialog
        open={open}
        onOpenChange={setOpen}
        url={url}
        shareId={shareId}
      />
    </>
  );
}
