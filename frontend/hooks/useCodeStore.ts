import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { File } from "@/types/code-editor";

interface CodeStore {
  files: File[];
  editingFileKey: string;
  setFiles: (files: File[]) => void;
  setEditingFileKey: (fileKey: string) => void;
  addFile: (file: File) => void;
  deleteFile: (fileKey: string) => void;
  updateFileContent: (fileKey: string, content: string) => void;
}

const useCodeStore = create<CodeStore>()(
  devtools((set) => ({
    files: [],
    editingFileKey: "",
    setFiles: (files) => set({ files }),
    setEditingFileKey: (fileKey) => set({ editingFileKey: fileKey }),
    addFile: (file) => set((state) => ({ files: [...state.files, file] })),
    deleteFile: (fileKey) =>
      set((state) => ({
        files: state.files.filter((file) => file.key !== fileKey),
      })),
    updateFileContent(fileKey, content) {
      set((state) => ({
        files: state.files.map((file) =>
          file.key === fileKey ? { ...file, content } : file
        ),
      }));
    },
  }))
);

export default useCodeStore;
