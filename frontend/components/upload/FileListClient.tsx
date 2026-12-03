"use client";

import { useState, useEffect } from "react";
import { FileText } from "lucide-react";
import { UploadFile } from "@/types/upload";
import { useFileStore } from "@/hooks/useFileStore";
import { Card, CardSkeleton } from "@/components/upload/FileCard";

export const FileListClient = ({
  initialFiles,
}: {
  initialFiles: UploadFile[];
}) => {
  const [editingFile, setEditingFile] = useState<number | null>(null);
  const [editingName, setEditingName] = useState("");
  const [deletingFileIds, setDeletingFileIds] = useState<number[]>([]);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  const files = useFileStore((state) => state.files);
  const setFiles = useFileStore((state) => state.setFiles);
  const updateFile = useFileStore((state) => state.updateFile);
  const removeFile = useFileStore((state) => state.removeFile);

  useEffect(() => {
    setFiles(initialFiles);
  }, [initialFiles, setFiles]);

  const handleEdit = (file: UploadFile) => {
    setEditingFile(file.id);
    setEditingName(file.name);
  };

  const handleSave = (fileId: number) => {
    updateFile(fileId, { name: editingName });
    // TODO: DBの更新
    setEditingFile(null);
    setEditingName("");
  };

  const handleCancel = () => {
    setEditingFile(null);
    setEditingName("");
  };

  const handleDelete = async (fileId: number) => {
    if (!confirm("Are you sure you want to delete this file?")) {
      return;
    }

    setDeleteError(null);
    setDeletingFileIds((ids) => [...ids, fileId]);

    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: "DELETE",
        cache: "no-store",
      });

      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(data?.error ?? "Failed to delete file");
      }

      removeFile(fileId);
    } catch (error) {
      console.error("Failed to delete file:", error);
      setDeleteError(
        error instanceof Error ? error.message : "Failed to delete file"
      );
    } finally {
      setDeletingFileIds((ids) => ids.filter((id) => id !== fileId));
    }
  };

  if (files.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="p-6 bg-gray-50 rounded-2xl inline-block">
          <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            No files uploaded
          </h3>
          <p className="text-gray-600">
            Files will be displayed here after upload.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-semibold text-gray-900">
          Uploaded Files ({files.length})
        </h2>
      </div>
      {deleteError && (
        <p className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {deleteError}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {files.map((file) =>
          file.status === "uploading" ? (
            <CardSkeleton key={file.id} />
          ) : (
            <Card
              key={file.id}
              file={file}
              isEditing={editingFile === file.id}
              handleEdit={() => handleEdit(file)}
              handleSave={handleSave}
              handleCancel={handleCancel}
              handleDelete={handleDelete}
              editingName={editingName}
              editingHandler={setEditingName}
              isDeleting={deletingFileIds.includes(file.id)}
            />
          )
        )}
      </div>
    </div>
  );
};
