import { NextResponse, type NextRequest } from "next/server";
import { kv } from "@/lib/kv";
import { SHARE_KEY_PREFIX, isValidShareId } from "@/lib/share";
import type { SharePayload } from "@/types/share";

export async function GET(
  _req: NextRequest,
  ctx: { params: Promise<{ id: string }> },
) {
  const { id } = await ctx.params;

  if (!isValidShareId(id)) {
    return NextResponse.json({ error: "id 不合法" }, { status: 400 });
  }

  const payload = await kv.get<SharePayload>(SHARE_KEY_PREFIX + id);
  if (!payload) {
    return NextResponse.json({ error: "分享不存在或已过期" }, { status: 404 });
  }

  return NextResponse.json(payload);
}
