"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { formatJson, minifyJson, safeParse } from "@/lib/json";
import type { Action } from "@/store/tabs-reducer";
import type { Tab } from "@/types/tab";

interface Options {
  activeTab: Tab | undefined;
  dispatch: React.Dispatch<Action>;
}

const isTypingTarget = (el: EventTarget | null): boolean => {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || el.isContentEditable;
};

export function useKeyboardShortcuts({ activeTab, dispatch }: Options) {
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;

      // ? key (no modifier, not typing): 显示帮助
      if (!mod) {
        if (e.key === "?" && !isTypingTarget(e.target)) {
          e.preventDefault();
          toast.message("快捷键", {
            description:
              "Cmd+B 新 Tab · Cmd+Shift+W 关 Tab · Cmd+F 搜索 · Cmd+Shift+Enter 格式化 · Cmd+Shift+M 压缩 · Cmd+Shift+S 分享",
            duration: 6000,
          });
        }
        return;
      }

      // Cmd/Ctrl+B: 新 Tab（Shift+B 留给浏览器/未来扩展）
      if (!e.shiftKey && (e.key === "b" || e.key === "B")) {
        e.preventDefault();
        dispatch({ type: "ADD_TAB" });
        return;
      }

      // Cmd/Ctrl+F: 打开树内搜索（劫持浏览器默认查找）
      if (!e.shiftKey && (e.key === "f" || e.key === "F")) {
        e.preventDefault();
        window.dispatchEvent(new CustomEvent("jsonhub:open-search"));
        return;
      }

      // 下面全部都要 Shift
      if (!e.shiftKey) return;

      // Cmd+Shift+Enter: 格式化
      if (e.key === "Enter") {
        e.preventDefault();
        if (!activeTab) return;
        if (!activeTab.rawContent.trim()) {
          toast.message("内容为空");
          return;
        }
        if (!safeParse(activeTab.rawContent).ok) {
          toast.error("无法格式化：JSON 非法");
          return;
        }
        dispatch({
          type: "UPDATE_CONTENT",
          id: activeTab.id,
          rawContent: formatJson(activeTab.rawContent, 2),
          isValid: true,
        });
        toast.success("已格式化");
        return;
      }

      // Cmd+Shift+M: 压缩
      if (e.key === "m" || e.key === "M") {
        e.preventDefault();
        if (!activeTab) return;
        if (!safeParse(activeTab.rawContent).ok) {
          toast.error("无法压缩：JSON 非法");
          return;
        }
        dispatch({
          type: "UPDATE_CONTENT",
          id: activeTab.id,
          rawContent: minifyJson(activeTab.rawContent),
          isValid: true,
        });
        toast.success("已压缩");
        return;
      }

      // Cmd+Shift+W: 关 Tab
      if (e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (!activeTab) return;
        dispatch({ type: "REMOVE_TAB", id: activeTab.id });
        return;
      }

      // Cmd+Shift+S: 触发分享（点击 ShareButton）
      if (e.key === "s" || e.key === "S") {
        e.preventDefault();
        const btn = document.querySelector<HTMLButtonElement>(
          '[data-shortcut="share"]',
        );
        if (btn && !btn.disabled) btn.click();
        return;
      }
    };

    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [activeTab, dispatch]);
}
