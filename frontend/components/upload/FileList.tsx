import { fetchFiles } from "@/lib/data";
import { FileListClient } from "@/components/upload/FileListClient";

export const FileList = async () => {
  try {
    const filesRecord = await fetchFiles();

    // データベースのデータをUploadFile型に変換
    const files = filesRecord.map((file) => ({
      id: file.id,
      name: file.file_name,
      size: file.file_size,
      type: file.mime_type,
      uploadedAt: new Date(file.upload_timestamp),
      status: "completed" as const,
      progress: 100,
      thumbnail: file.thumbnail,
      thumbnail_width: file.thumbnail_width,
      thumbnail_height: file.thumbnail_height,
    }));

    return <FileListClient initialFiles={files} />;
  } catch (error) {
    console.error("Failed to fetch files:", error);
    return <FileListClient initialFiles={[]} />;
  }
};
