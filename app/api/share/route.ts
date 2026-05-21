import { NextResponse, type NextRequest } from "next/server";
import { kv } from "@/lib/kv";
import { genShareId } from "@/lib/nanoid";
import {
  MAX_PAYLOAD_SIZE,
  SHARE_KEY_PREFIX,
  SHARE_TTL_SECONDS,
  isValidSharePayload,
} from "@/lib/share";
import type { ShareResponse } from "@/types/share";

export async function POST(req: NextRequest) {
  let raw: string;
  try {
    raw = await req.text();
  } catch {
    return NextResponse.json({ error: "无法读取请求体" }, { status: 400 });
  }

  if (raw.length > MAX_PAYLOAD_SIZE) {
    return NextResponse.json({ error: "payload 超过 2MB 上限" }, { status: 413 });
  }

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "请求体不是合法 JSON" }, { status: 400 });
  }

  if (!isValidSharePayload(body)) {
    return NextResponse.json({ error: "payload 校验未通过" }, { status: 400 });
  }

  // 短链碰撞重试
  let id: string | null = null;
  for (let i = 0; i < 5; i++) {
    const candidate = genShareId();
    if (!(await kv.has(SHARE_KEY_PREFIX + candidate))) {
      id = candidate;
      break;
    }
  }
  if (!id) {
    return NextResponse.json({ error: "id 碰撞重试失败" }, { status: 500 });
  }

  await kv.set(SHARE_KEY_PREFIX + id, body, SHARE_TTL_SECONDS);

  const response: ShareResponse = {
    id,
    url: `${req.nextUrl.origin}/share/${id}`,
  };
  return NextResponse.json(response);
}
