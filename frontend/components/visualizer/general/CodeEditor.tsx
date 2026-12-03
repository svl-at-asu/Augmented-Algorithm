"use client";

import {
  useRef,
  forwardRef,
  useImperativeHandle,
  useState,
  useEffect,
  useMemo,
} from "react";
import { getExtension } from "@/common/utils";
import { languages } from "@/common/config";
import FoldableAceEditor from "@/components/visualizer/general/FoldableAceEditor";
import usePlayStore from "@/hooks/usePlayStore";
import useCodeStore from "@/hooks/useCodeStore";
import { Toast } from "@/components/common/Toast";

interface AceEditorInstance {
  resize: () => void;
  editor: {
    getSession: () => {
      getLength: () => number;
      getLine: (row: number) => string;
      addFold: (
        placeholder: string,
        range: { start: { row: number }; end: { row: number } }
      ) => void;
      getFoldWidgetRange: (
        row: number
      ) => { start: { row: number }; end: { row: number } } | null;
    };
    resize: () => void;
  };
}

const CodeEditor = forwardRef<AceEditorInstance>((_, ref) => {
  const aceEditorRef = useRef<AceEditorInstance>(null);

  const [code, setCode] = useState("");
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<{
    message: string;
    type: "error" | "success" | "warning" | "info";
  } | null>(null);

  const files = useCodeStore((state) => state.files);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const updateFileContent = useCodeStore((state) => state.updateFileContent);
  const lineNumber = usePlayStore((state) => state.lineNumber);
  const cursor = usePlayStore((state) => state.cursor);
  const buildError = usePlayStore((state) => state.buildError);

  const editingFile = useMemo(
    () => files.find((file) => file.key === editingFileKey),
    [files, editingFileKey]
  );

  const mode = useMemo(() => {
    const fileExt = getExtension(editingFile?.name ?? "");
    const lang = languages.find((l) => l.ext === fileExt);
    if (lang) return lang.mode;
    if (fileExt === "md") return "markdown";
    if (fileExt === "json") return "json";
    return "plain_text";
  }, [editingFile]);

  const handleEditorBlur = () => {
    if (editingFile?.content !== code) {
      updateFileContent(editingFileKey, code);
    }
  };

  const saveCode = async () => {
    if (!editingFile?.resultId || saving) return;
    const fileKey = editingFile.key;
    const content = code;
    updateFileContent(fileKey, content);
    setSaving(true);
    try {
      const response = await fetch(`/api/vis/results/${editingFile.resultId}`, {
        method: "PATCH", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: content }),
      });
      if (!response.ok) throw new Error("Save failed");
      setToast({ message: "Code saved", type: "success" });
    } catch {
      setToast({ message: "Failed to save code. Please retry before refreshing.", type: "error" });
    } finally {
      setSaving(false);
    }
  };

  // ファイルが切り替わったらその内容を反映
  useEffect(() => {
    if (editingFile) {
      setCode(editingFile.content);
    } else {
      setCode("");
    }
  }, [editingFileKey, editingFile?.content, editingFile]);

  // buildErrorの変更を監視してトーストを表示
  useEffect(() => {
    if (buildError) {
      setToast({
        message: buildError,
        type: "error",
      });
    }
  }, [buildError]);

  // ref 経由で resize などを親から呼び出せるように expose
  useImperativeHandle(ref, () => ({
    resize: () => {
      aceEditorRef.current?.resize();
    },
    editor: aceEditorRef.current?.editor ?? {
      getSession: () => ({
        getLength: () => 0,
        getLine: () => "",
        addFold: () => {},
        getFoldWidgetRange: () => null,
      }),
      resize: () => {},
    },
  }));

  return (
    <div className="relative w-full h-full">
      <button type="button" onClick={saveCode} disabled={!editingFile?.resultId || saving}
        className="absolute right-4 top-2 z-20 rounded border bg-white px-3 py-1 text-sm disabled:opacity-50"
        title="Save edited code to database">
        {saving ? "Saving…" : "Save"}
      </button>
      <FoldableAceEditor
        className="w-full h-full"
        ref={aceEditorRef}
        mode={mode}
        theme="github"
        name="code_editor"
        editorProps={{ $blockScrolling: true }}
        value={code}
        onChange={setCode}
        handleEditorBlur={handleEditorBlur}
        markers={
          lineNumber !== undefined
            ? [
                {
                  startRow: lineNumber,
                  startCol: 0,
                  endRow: lineNumber,
                  endCol: Infinity,
                  className:
                    "bg-blue-500/40 border border-blue-500 absolute w-full animate-pulse",
                  type: "fullLine" as const,
                  inFront: true,
                  _key: cursor.toString(),
                },
              ]
            : []
        }
        readOnly={editingFile === undefined}
      />
      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
});

CodeEditor.displayName = "CodeEditor";

export default CodeEditor;
