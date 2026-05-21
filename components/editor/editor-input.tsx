"use client";

import CodeMirror from "@uiw/react-codemirror";
import { json } from "@codemirror/lang-json";
import { EditorView } from "@codemirror/view";

interface EditorInputProps {
  value: string;
  onChange: (next: string) => void;
}

const editorTheme = EditorView.theme({
  "&": { height: "100%", fontSize: "13px" },
  ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, SFMono-Regular, Menlo, monospace)" },
  ".cm-gutters": { backgroundColor: "transparent", border: "none" },
});

export default function EditorInput({ value, onChange }: EditorInputProps) {
  return (
    <CodeMirror
      value={value}
      onChange={onChange}
      extensions={[json(), editorTheme, EditorView.lineWrapping]}
      basicSetup={{
        lineNumbers: true,
        highlightActiveLine: true,
        bracketMatching: true,
        autocompletion: false,
      }}
      placeholder='paste raw JSON, e.g. {"hello":"world"}'
      className="h-full"
      height="100%"
    />
  );
}
