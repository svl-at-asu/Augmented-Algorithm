import { create } from "zustand";
import { devtools } from "zustand/middleware";
import { PseudoAnalysisData } from "@/types/pseudo-analysis";

interface PseudoAnalysisStore {
  pseudoAnalysisResults: PseudoAnalysisData[];
  addPseudoAnalysisData: (pseudoAnalysisData: PseudoAnalysisData) => void;
  deletePseudoAnalysisData: (imageId: number) => void;
}

const pseudoAnalysisStore = create<PseudoAnalysisStore>()(
  devtools((set) => ({
    pseudoAnalysisResults: [],
    addPseudoAnalysisData: (pseudoAnalysisData) => {
      set((state) => ({
        pseudoAnalysisResults: [
          ...state.pseudoAnalysisResults.filter((data) => data.fileKey !== pseudoAnalysisData.fileKey),
          pseudoAnalysisData,
        ],
      }));
    },
    deletePseudoAnalysisData: (imageId) => {
      set((state) => ({
        pseudoAnalysisResults: state.pseudoAnalysisResults.filter(
          (data) => data.imageId !== imageId
        ),
      }));
    },
  }))
);

export default pseudoAnalysisStore;
