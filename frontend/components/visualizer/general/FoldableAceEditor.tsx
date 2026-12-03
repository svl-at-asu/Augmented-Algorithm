"use client";

import React, {
  useRef,
  forwardRef,
  useImperativeHandle,
  useEffect,
} from "react";
import AceEditor from "react-ace";
import useCodeStore from "@/hooks/useCodeStore";
import "ace-builds/src-noconflict/mode-plain_text";
import "ace-builds/src-noconflict/mode-markdown";
import "ace-builds/src-noconflict/mode-json";
import "ace-builds/src-noconflict/mode-javascript";
import "ace-builds/src-noconflict/mode-c_cpp";
import "ace-builds/src-noconflict/mode-java";
import "ace-builds/src-noconflict/mode-python";
import "ace-builds/src-noconflict/theme-tomorrow_night_eighties";
import "ace-builds/src-noconflict/ext-language_tools";

// Ace Editorの型定義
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

interface FoldableAceEditorProps {
  className?: string;
  mode: string;
  theme: string;
  name: string;
  editorProps: { $blockScrolling: boolean };
  onChange: (code: string) => void;
  markers: Array<{
    startRow: number;
    startCol: number;
    endRow: number;
    endCol: number;
    className: string;
    type: "fullLine" | "screenLine" | "text";
    inFront: boolean;
    _key: string;
  }>;
  value: string;
  handleEditorBlur: () => void;
  readOnly?: boolean; // 追加
}

const FoldableAceEditor = forwardRef<AceEditorInstance, FoldableAceEditorProps>(
  (
    {
      className,
      mode,
      theme,
      name,
      editorProps,
      onChange,
      markers,
      value,
      handleEditorBlur,
      readOnly,
    },
    ref
  ) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const editorRef = useRef<any>(null);
    const editingFileKey = useCodeStore((state) => state.editingFileKey);

    useImperativeHandle(ref, () => ({
      resize: () => {
        if (editorRef.current?.editor) {
          editorRef.current.editor.resize();
        }
      },
      editor: editorRef.current?.editor || {
        getSession: () => ({
          getLength: () => 0,
          getLine: () => "",
          addFold: () => {},
          getFoldWidgetRange: () => null,
        }),
        resize: () => {},
      },
    }));

    /**
     * コメントアウトで囲まれたコードブロックを折りたたむ
     * 正規表現 /^\s*\/\/.+{\s*$/ でマッチする行を開始点として検出
     */
    const foldTracers = () => {
      if (!editorRef.current?.editor) return;

      const session = editorRef.current.editor.getSession();
      const totalLines = session.getLength();

      for (let row = 0; row < totalLines; row++) {
        const line = session.getLine(row);

        // コメントアウトで始まり、{で終わる行を検出
        if (/^\s*(\/\/|#).+{\s*$/.test(line)) {
          // 折りたたみ範囲を取得
          const range = session.getFoldWidgetRange(row);
          if (range) {
            // 折りたたみを追加（プレースホルダーは "..."）
            session.addFold("...", range);
            // 折りたたまれた範囲の最後の行までスキップ
            row = range.end.row;
          }
        }
      }
    };

    // コンポーネントマウント時の処理
    useEffect(() => {
      const timer = setTimeout(() => {
        foldTracers();
      }, 100);
      return () => clearTimeout(timer);
    }, [editingFileKey]);

    return (
      <div className={`w-full h-full ${className}`}>
        <AceEditor
          ref={editorRef}
          mode={mode}
          theme={theme}
          name={name}
          editorProps={editorProps}
          onChange={onChange}
          markers={markers}
          value={value}
          className="w-full h-full"
          style={{
            width: "100%",
            height: "100%",
          }}
          setOptions={{
            enableBasicAutocompletion: true,
            enableLiveAutocompletion: true,
            enableSnippets: true,
            showLineNumbers: true,
            showFoldWidgets: true, // 折りたたみウィジェットを表示
            tabSize: 2,
            fontSize: 14,
            fontFamily:
              'ui-monospace, SFMono-Regular, "SF Mono", Consolas, "Liberation Mono", Menlo, monospace',
          }}
          onBlur={handleEditorBlur}
          readOnly={readOnly} // 追加
          onLoad={(editor) => {
            editor.session.foldAll();
            foldTracers();
          }}
        />
      </div>
    );
  }
);

FoldableAceEditor.displayName = "FoldableAceEditor";

export default FoldableAceEditor;
