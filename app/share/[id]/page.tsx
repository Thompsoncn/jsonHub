import { notFound } from "next/navigation";
import { kv } from "@/lib/kv";
import {
  SHARE_KEY_PREFIX,
  isValidShareId,
  isValidSharePayload,
} from "@/lib/share";
import { Workbench } from "@/components/workbench/workbench";
import type { SharePayload } from "@/types/share";

export default async function SharePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  if (!isValidShareId(id)) notFound();

  const payload = await kv.get<SharePayload>(SHARE_KEY_PREFIX + id);
  if (!payload || !isValidSharePayload(payload)) notFound();

  return <Workbench initialPayload={payload} shareId={id} />;
}
