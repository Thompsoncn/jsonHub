"use client";

import { useMemo } from "react";

export type JsonPath = (string | number)[];

export interface JsonMatch {
  /** 完整路径，包含末端 key（kind='key' 时）或末端 key（kind='value' 时）。
   *  例: { a: { b: "hit" } } 命中 "hit" → path=['a','b'], kind='value' */
  path: JsonPath;
  kind: "key" | "value";
}

/** 在 JSON 值里查找匹配的 key / 字符串值 / 数字值。大小写不敏感。 */
export function useJsonSearch(value: unknown, query: string): JsonMatch[] {
  return useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    const needle = trimmed.toLowerCase();
    const matches: JsonMatch[] = [];

    const walk = (node: unknown, path: JsonPath): void => {
      if (Array.isArray(node)) {
        node.forEach((item, i) => walk(item, [...path, i]));
        return;
      }
      if (node !== null && typeof node === "object") {
        for (const [k, v] of Object.entries(node)) {
          const keyPath = [...path, k];
          if (k.toLowerCase().includes(needle)) {
            matches.push({ path: keyPath, kind: "key" });
          }
          walk(v, keyPath);
        }
        return;
      }
      // primitive leaf
      if (
        typeof node === "string" ||
        typeof node === "number" ||
        typeof node === "boolean"
      ) {
        if (String(node).toLowerCase().includes(needle)) {
          matches.push({ path: [...path], kind: "value" });
        }
      }
    };

    walk(value, []);
    return matches;
  }, [value, query]);
}

/** 两个路径是否完全相同 */
export function pathEqual(a: JsonPath, b: JsonPath): boolean {
  if (a.length !== b.length) return false;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) return false;
  return true;
}
