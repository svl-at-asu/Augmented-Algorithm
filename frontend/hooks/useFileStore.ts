import { create } from "zustand";
import { UploadFile } from "@/types/upload";

interface FileStore {
  files: UploadFile[];
  addFile: (file: UploadFile) => void;
  removeFile: (fileId: number) => void;
  updateFile: (fileId: number, updates: Partial<UploadFile>) => void;
  setFiles: (files: UploadFile[]) => void;
}

const sortByIdAsc = (files: UploadFile[]) =>
  [...files].sort((a, b) => a.id - b.id);

export const useFileStore = create<FileStore>((set) => ({
  files: [],
  addFile: (file) =>
    set((state) => ({
      files: sortByIdAsc([file, ...state.files]),
    })),
  removeFile: (fileId) =>
    set((state) => ({
      files: state.files.filter((file) => file.id !== fileId),
    })),
  updateFile: (fileId, updates) =>
    set((state) => ({
      files: sortByIdAsc(
        state.files.map((file) =>
          file.id === fileId ? { ...file, ...updates } : file
        )
      ),
    })),
  setFiles: (files) => set({ files: sortByIdAsc(files) }),
}));
