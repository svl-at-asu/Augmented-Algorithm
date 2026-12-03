import { create } from "zustand";
import { Chunk } from "@/types/player";
import { devtools } from "zustand/middleware";

type SelectMode = "standby" | "capture" | "ocr";

interface PlayStore {
  chunks: Chunk[];
  cursor: number;
  lineNumber?: number;
  isBuilding: boolean;
  speed: number;
  isPlaying: boolean;
  selectMode: SelectMode;
  argInput: string;
  buildError?: string;
  setChunks: (chunks: Chunk[]) => void;
  setCursor: (cursor: number) => void;
  setLineNumber: (lineNumber?: number) => void;
  setSpeed: (speed: number) => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setSelectMode: (isSelectMode: SelectMode) => void;
  setArgInput: (argInput: string) => void;
  incrementCursor: () => void;
  decrementCursor: () => void;
  setIsBuilding: (isBuilding: boolean) => void;
  setBuildError: (buildError?: string) => void;
}

const usePlayStore = create<PlayStore>()(
  devtools((set) => ({
    chunks: [],
    cursor: 1,
    lineNumber: undefined,
    isBuilding: false,
    speed: 2,
    isPlaying: false,
    selectMode: "standby",
    argInput: "",
    buildError: undefined,
    setChunks: (chunks) => set({ chunks }),
    setCursor: (cursor) => set({ cursor }),
    setLineNumber: (lineNumber) => set({ lineNumber }),
    setSpeed: (speed) => set({ speed }),
    setIsPlaying: (isPlaying) => set({ isPlaying }),
    setSelectMode: (selectMode) => set({ selectMode }),
    incrementCursor: () => set((state) => ({ cursor: state.cursor + 1 })),
    decrementCursor: () => set((state) => ({ cursor: state.cursor - 1 })),
    setIsBuilding: (isBuilding) => set({ isBuilding }),
    setArgInput: (argInput) => set({ argInput }),
    setBuildError: (buildError) => set({ buildError }),
  }))
);

export default usePlayStore;
