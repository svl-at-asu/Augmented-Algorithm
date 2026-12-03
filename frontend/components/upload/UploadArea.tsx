"use client";

import { useState, useCallback, useRef } from "react";
import { FileText } from "lucide-react";
import { FileValidation, MAX_FILE_SIZE } from "@/types/upload";
import { getExtension } from "@/common/utils";
import useSWRMutation from "swr/mutation";
import { useFileStore } from "@/hooks/useFileStore";

export const UploadArea = () => {
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addFile = useFileStore((state) => state.addFile);
  const updateFile = useFileStore((state) => state.updateFile);

  const validateFile = (file: File): FileValidation => {
    const extension = getExtension(file.name);
    const supportedFormats = ["pdf", "png", "jpg", "jpeg"];

    if (!extension || !supportedFormats.includes(extension)) {
      return {
        isValid: false,
        error:
          "Unsupported file format. Only PDF, PNG, and JPEG are supported.",
      };
    }

    if (file.size > MAX_FILE_SIZE) {
      return {
        isValid: false,
        error: "File size exceeds 100MB.",
      };
    }

    return { isValid: true };
  };

  async function uploadFile(
    url: string,
    { arg }: { arg: { file: File } }
  ): Promise<{
    id: number;
    filename: string;
    uploaded_at: string;
  }> {
    const formData = new FormData();
    formData.append("file", arg.file);

    const res = await fetch(url, {
      method: "POST",
      body: formData,
      cache: "no-store",
    });
    return res.json();
  }

  const { trigger } = useSWRMutation("/api/files", uploadFile);

  const handleFiles = useCallback(
    (files: FileList | File[]) => {
      const validFiles: File[] = [];
      const invalidFiles: { file: File; error: string }[] = [];

      Array.from(files).forEach((file) => {
        const validation = validateFile(file);
        if (validation.isValid) {
          validFiles.push(file);
        } else {
          invalidFiles.push({ file, error: validation.error! });
        }
      });

      if (invalidFiles.length > 0) {
        alert(
          `The following files cannot be uploaded:\n${invalidFiles
            .map((f) => `${f.file.name}: ${f.error}`)
            .join("\n")}`
        );
      }

      if (validFiles.length > 0) {
        // 各ファイルをアップロード
        validFiles.forEach(async (file) => {
          // skeletonカード表示用に、upload前にFileStoreに追加
          const tempId = Date.now();
          addFile({
            id: tempId,
            name: file.name,
            size: file.size,
            type: file.type,
            uploadedAt: new Date(),
            status: "uploading",
          });

          try {
            const data = await trigger({ file: file });

            updateFile(tempId, {
              id: data.id,
              name: data.filename,
              size: file.size,
              type: file.type,
              uploadedAt: new Date(data.uploaded_at),
              status: "completed",
              thumbnail: "",
            });
          } catch (error) {
            console.error("Error uploading file:", error);

            updateFile(tempId, {
              status: "error",
              error: "Error uploading file",
            });
          }
        });
      }
    },
    [trigger, addFile, updateFile]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragOver(false);
      handleFiles(e.dataTransfer.files);
    },
    [handleFiles]
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files) {
        handleFiles(e.target.files);
      }
    },
    [handleFiles]
  );

  const handleClick = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  return (
    <div className="space-y-6">
      {/* ドラッグ&ドロップエリア */}
      <div
        className={`relative border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 ease-in-out cursor-pointer ${
          isDragOver
            ? "border-blue-500 bg-blue-50 shadow-lg"
            : "border-gray-300 hover:border-blue-400 hover:shadow-md"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        onClick={handleClick}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".pdf,.png,.jpg,.jpeg"
          className="hidden"
          onChange={handleFileSelect}
        />

        <div className="space-y-4">
          <div className="flex justify-center space-x-4">
            <div className="p-4 bg-blue-50 rounded-full">
              <FileText className="w-8 h-8 text-blue-700" />
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-900">
              Drag & Drop files
            </h3>
            <p className="text-gray-600">
              or{" "}
              <span className="text-blue-700 font-semibold">
                Click to select files
              </span>
            </p>
          </div>

          <div className="text-sm text-gray-500 space-y-1">
            <p>Supported formats: PDF, PNG, JPEG</p>
            <p>Maximum file size: 100MB</p>
          </div>
        </div>
      </div>
    </div>
  );
};
