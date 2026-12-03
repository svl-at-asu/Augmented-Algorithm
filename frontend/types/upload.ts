export interface UploadFile {
  id: number;
  name: string;
  size: number;
  type: string;
  uploadedAt: Date;
  thumbnail?: string;
  thumbnail_width?: number;
  thumbnail_height?: number;
  status: "uploading" | "completed" | "error";
  error?: string;
}

export interface UploadProgress {
  fileId: string;
  progress: number;
  status: "uploading" | "completed" | "error";
  error?: string;
}

export type FileType = "pdf" | "png" | "jpg" | "jpeg";

export interface FileValidation {
  isValid: boolean;
  error?: string;
}

export const MAX_FILE_SIZE = 100 * 1024 * 1024; // 100MB
