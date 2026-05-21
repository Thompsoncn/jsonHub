export type ParseResult =
  | { ok: true; value: unknown }
  | { ok: false; error: string };

export function safeParse(raw: string): ParseResult {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: true, value: null };
  try {
    return { ok: true, value: JSON.parse(trimmed) };
  } catch (e) {
    return { ok: false, error: (e as Error).message };
  }
}

export function formatJson(raw: string, indent = 2): string {
  const result = safeParse(raw);
  if (!result.ok) return raw;
  return JSON.stringify(result.value, null, indent);
}

export function minifyJson(raw: string): string {
  const result = safeParse(raw);
  if (!result.ok) return raw;
  return JSON.stringify(result.value);
}
