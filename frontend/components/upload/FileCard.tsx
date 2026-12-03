import Image from "next/image";
import Link from "next/link";
import { FileText, Trash2, Edit3 } from "lucide-react";
import { UploadFile } from "@/types/upload";

export function CardSkeleton() {
  return (
    <div
      className={`animate-pulse relative overflow-hidden bg-white border border-gray-300 rounded-2xl p-5 shadow-sm`}
    >
      <div className="aspect-video bg-gray-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden"></div>
      <div className="space-y-3">
        <div>
          <div className="h-6 bg-gray-200 rounded-lg w-3/4" />
        </div>
        <div className="space-y-1">
          <div className="h-4 bg-gray-200 rounded w-1/2" />
          <div className="h-4 bg-gray-200 rounded w-2/3" />
        </div>
        <div className="flex items-center justify-between pt-2">
          <div className="flex space-x-2">
            <div className="w-8 h-8 bg-gray-200 rounded-lg" />
          </div>
          <div className="w-8 h-8 bg-gray-200 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

export function Card({
  file,
  isEditing,
  handleEdit,
  handleSave,
  handleCancel,
  handleDelete,
  editingName,
  editingHandler,
  isDeleting,
}: {
  file: UploadFile;
  isEditing: boolean;
  handleEdit: (fileId: number) => void;
  handleSave: (fileId: number) => void;
  handleCancel: () => void;
  handleDelete: (fileId: number) => void | Promise<void>;
  editingName: string;
  editingHandler: (name: string) => void;
  isDeleting: boolean;
}) {
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  return (
    <div
      key={file.id}
      className="bg-white border border-gray-300 rounded-2xl p-5 shadow-sm transition-all duration-200 ease-in-out hover:scale-105 hover:shadow-md"
    >
      <Link href={`/viewer/${file.id}`} className="block">
        <div className="aspect-video bg-gray-100 rounded-xl mb-4 flex items-center justify-center overflow-hidden">
          {file.thumbnail ? (
            <Image
              src={file.thumbnail}
              width={file.thumbnail_width}
              height={file.thumbnail_height}
              alt="Thumbnail"
              className="object-contain"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-br from-red-50 to-red-100 flex items-center justify-center">
              <FileText className="w-12 h-12 text-red-600" />
            </div>
          )}
        </div>
      </Link>

      {/* ファイル情報 */}
      <div className="space-y-3">
        {/* ファイル名 */}
        <div>
          {isEditing ? (
            <div className="space-y-2">
              <input
                type="text"
                value={editingName}
                onChange={(e) => editingHandler(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                autoFocus
              />
              <div className="flex space-x-2">
                <button
                  onClick={() => handleSave(file.id)}
                  className="px-3 py-1 bg-blue-500 text-white rounded-lg text-sm font-semibold hover:bg-blue-600 transition-colors duration-150"
                >
                  Save
                </button>
                <button
                  onClick={handleCancel}
                  className="px-3 py-1 bg-gray-500 text-white rounded-lg text-sm font-semibold hover:bg-gray-600 transition-colors duration-150"
                >
                  Cancel
                </button>
              </div>
            </div>
          ) : (
            <Link href={`/viewer/${file.id}`} className="block">
              <h3
                className="font-semibold text-gray-900 truncate"
                title={file.name}
              >
                {file.name}
              </h3>
            </Link>
          )}
        </div>

        {/* ファイル詳細 */}
        <Link href={`/viewer/${file.id}`} className="block">
          <div className="space-y-1 text-sm text-gray-600">
            <p>Size: {formatFileSize(file.size)}</p>
            <p>Uploaded at: {formatDate(file.uploadedAt)}</p>
          </div>
        </Link>

        {/* アクションボタン */}
        <div className="flex items-center justify-between pt-2">
          <div className="flex space-x-2">
            <button
              onClick={() => handleEdit(file.id)}
              className="p-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors duration-150"
              title="Edit name"
            >
              <Edit3 className="w-4 h-4" />
            </button>
          </div>

          <button
            onClick={() => handleDelete(file.id)}
            disabled={isDeleting}
            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50"
            title="Delete"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
