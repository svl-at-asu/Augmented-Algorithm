"use client";

import { useEffect, useState } from "react";
// @ts-expect-error - react-input-autosize has no type definitions
import AutosizeInput from "react-input-autosize";
import { Plus, X } from "lucide-react";
import { languages } from "@/common/config";
import useCodeStore from "@/hooks/useCodeStore";
import { File } from "@/types/code-editor";
import { v4 as uuidv4 } from "uuid";
import clsx from "clsx";

interface TabContainerProps {
  className?: string;
  children: React.ReactNode;
}

export default function TabContainer({
  className,
  children,
}: TabContainerProps) {
  const files = useCodeStore((state) => state.files);
  const setFiles = useCodeStore((state) => state.setFiles);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const setEditingFileKey = useCodeStore((state) => state.setEditingFileKey);
  const addFile = useCodeStore((state) => state.addFile);
  const deleteFile = useCodeStore((state) => state.deleteFile);

  const [newFileName, setNewFileName] = useState("");

  useEffect(() => {
    setNewFileName(
      files.find((file) => file.key === editingFileKey)?.name || ""
    );
  }, [editingFileKey, files]);

  const handleAddFile = () => {
    const language = languages.find((language) => language.ext === "js");
    if (!language) return;

    const key = uuidv4();
    const newFile: File = { ...language.skeleton, key };

    let count = 0;

    // 重複するファイル名を避けるため、必要に応じて番号を付与
    while (files.some((file) => file.name === newFile.name)) {
      newFile.name = `code-${++count}.js`;
    }

    addFile(newFile);
    setEditingFileKey(newFile.key);
  };

  const handleRenameComplete = () => {
    setFiles(
      files.map((f) =>
        f.key === editingFileKey ? { ...f, name: newFileName } : f
      )
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleRenameComplete();
    }
  };

  // TODO: ファイルを削除すると、UI上のファイルの選択が解除されてしまい、どのファイルも選択していない状態に陥る
  const handleDeleteFile = (fileKey: string) => {
    const nextFiles = files.filter((f) => f.key !== fileKey);
    deleteFile(fileKey);
    // 現在編集中のファイルを削除した場合のみ、最後のファイルに切り替え
    if (fileKey === editingFileKey) {
      const lastKey =
        nextFiles.length > 0 ? nextFiles[nextFiles.length - 1].key : "";
      setEditingFileKey(lastKey);
    }
  };

  /**
   * Event happen at input exit
   */
  const handleOnBlur = () => {
    handleRenameComplete();
  };

  return (
    <div
      className={`flex flex-1 flex-col items-stretch min-w-0 min-h-0 relative ${className}`}
    >
      {/* タブバー */}
      <div className="flex items-stretch h-8 overflow-x-auto whitespace-nowrap flex-shrink-0 bg-white border-b border-gray-300">
        {/* 左側のスペーサー */}
        <div className="flex-shrink-0 w-6 pointer-events-none" />

        {files.map((file) => (
          <div
            key={file.key}
            className={clsx(
              "flex items-center cursor-pointer px-3 border-b-2 transition-all duration-200 font-medium text-sm",
              {
                "border-blue-500 bg-blue-50 text-blue-700 shadow-sm":
                  file.key === editingFileKey,
                "border-transparent text-gray-700 hover:text-blue-700 hover:bg-blue-50":
                  file.key !== editingFileKey,
              }
            )}
            onClick={() => {
              setEditingFileKey(file.key);
              setNewFileName(file.name);
            }}
          >
            {file.key === editingFileKey ? (
              <AutosizeInput
                className="bg-transparent border-none outline-none focus:ring-0 text-blue-700 font-medium"
                value={newFileName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                  setNewFileName(e.target.value)
                }
                onBlur={handleOnBlur}
                onKeyDown={handleKeyDown}
                onClick={(e: React.MouseEvent<HTMLInputElement>) =>
                  e.stopPropagation()
                }
                style={{
                  minWidth: "60px",
                  maxWidth: "200px",
                }}
              />
            ) : (
              <span className="truncate max-w-[150px]" title={file.name}>
                {file.name}
              </span>
            )}
            <button
              className="flex items-center justify-center text-gray-600 hover:text-red-700 transition-all duration-200 rounded-lg mx-1"
              onClick={() => handleDeleteFile(file.key)}
              title="Delete file"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}

        <button
          className="flex items-center justify-center px-3 py-2 text-gray-600 hover:text-blue-700 hover:bg-blue-50 transition-all duration-200 rounded-lg mx-1"
          onClick={handleAddFile}
          title="Add new file"
        >
          <Plus className="w-4 h-4" />
        </button>

        <div className="flex-1 pointer-events-none" />
      </div>

      {/* コンテンツエリア */}
      <div className="flex flex-1 flex-col items-stretch bg-gray-50 overflow-hidden">
        {children}
      </div>
    </div>
  );
}
