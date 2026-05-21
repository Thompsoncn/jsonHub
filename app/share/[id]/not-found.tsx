import Link from "next/link";
import { Braces, FileQuestion } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";

export default function ShareNotFound() {
  return (
    <main className="flex flex-col items-center justify-center h-screen gap-4 p-6 text-center">
      <FileQuestion className="size-12 text-muted-foreground" />
      <h1 className="text-xl font-semibold">分享不存在或已过期</h1>
      <p className="text-sm text-muted-foreground max-w-md">
        此链接可能拼写错误、被删除，或已过 30 天有效期。请联系分享方重新生成。
      </p>
      <Link
        href="/"
        className={buttonVariants({ variant: "default", size: "default" })}
      >
        <Braces className="size-4" />
        回到 JSONHub 工作台
      </Link>
    </main>
  );
}
