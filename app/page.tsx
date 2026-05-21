"use client";

import { useTabs } from "@/hooks/use-tabs";
import { Button } from "@/components/ui/button";
import { safeParse } from "@/lib/json";

export default function DebugPage() {
  const { state, dispatch } = useTabs();
  const active = state.tabs.find((t) => t.id === state.activeTabId);

  return (
    <main className="p-6 space-y-4 font-mono text-sm">
      <div className="flex flex-wrap items-center gap-2">
        <Button onClick={() => dispatch({ type: "ADD_TAB" })}>+ Tab</Button>
        <Button
          variant="destructive"
          onClick={() =>
            active && dispatch({ type: "REMOVE_TAB", id: active.id })
          }
        >
          × Active
        </Button>
        <Button variant="secondary" onClick={() => dispatch({ type: "RESET" })}>
          Reset
        </Button>
        <span className="ml-4 text-muted-foreground text-xs">
          双击 Tab 可重命名 · 状态自动保存到 localStorage
        </span>
      </div>

      <div className="flex flex-wrap gap-2">
        {state.tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => dispatch({ type: "SWITCH_TAB", id: t.id })}
            onDoubleClick={() => {
              const next = window.prompt("Rename tab", t.name);
              if (next !== null)
                dispatch({ type: "RENAME_TAB", id: t.id, name: next });
            }}
            className={`px-3 py-1 border rounded transition-colors ${
              t.id === state.activeTabId
                ? "bg-foreground text-background"
                : "hover:bg-muted"
            } ${!t.isValid ? "border-red-500" : "border-border"}`}
          >
            {t.name}
            {!t.isValid && " ⚠"}
          </button>
        ))}
      </div>

      {active && (
        <textarea
          className="w-full h-48 border border-border rounded p-2 bg-background"
          placeholder='paste raw JSON, e.g. {"a":1}'
          value={active.rawContent}
          onChange={(e) => {
            const raw = e.target.value;
            dispatch({
              type: "UPDATE_CONTENT",
              id: active.id,
              rawContent: raw,
              isValid: safeParse(raw).ok,
            });
          }}
        />
      )}

      <pre className="bg-muted/40 border border-border rounded p-3 text-xs whitespace-pre-wrap overflow-x-auto">
        {JSON.stringify(state, null, 2)}
      </pre>
    </main>
  );
}
