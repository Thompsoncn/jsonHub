"use client";

import { useRouter } from "next/navigation";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { writePendingImport } from "@/store/tabs-storage";
import type { Tab } from "@/types/tab";

interface ImportButtonProps {
  tabs: Tab[];
}

export function ImportButton({ tabs }: ImportButtonProps) {
  const router = useRouter();

  const handleImport = () => {
    if (tabs.length === 0) {
      toast.message("没有可导入的 Tab");
      return;
    }
    writePendingImport(tabs);
    toast.success(`已加入待导入队列（${tabs.length} 个 Tab）`);
    router.push("/");
  };

  return (
    <Button variant="default" size="sm" onClick={handleImport}>
      <Download className="size-3.5" />
      导入到我的工作台
    </Button>
  );
}
