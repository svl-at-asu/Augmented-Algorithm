import { useState } from "react";
import TimeSpaceComplexityChart from "@/components/d3/ComplexityLineChart";
import ResizableContainer from "@/components/visualizer/general/ResizableContainer";
import Ellipsis from "@/components/visualizer/general/Ellipsis";
import pseudoAnalysisStore from "@/hooks/usePseudoAnalysisStore";
import useCodeStore from "@/hooks/useCodeStore";

export default function TimeSpaceComplexity() {
  const [weights, setWeights] = useState([1, 1]);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const currentFile = useCodeStore((state) =>
    state.files.find((file) => file.key === editingFileKey)
  );
  const currentImageId = currentFile?.imageId;

  const pseudoAnalysisResults = pseudoAnalysisStore(
    (state) => state.pseudoAnalysisResults
  );
  const currentPseudoAnalysisResult = pseudoAnalysisResults.find(
    (result) => result.imageId === currentImageId && result.fileKey === editingFileKey
  );

  return (
    <ResizableContainer weights={weights} onChangeWeights={setWeights}>
      <div className="relative border border-gray-200 bg-gray-50 p-2 h-full">
        <Ellipsis className="absolute top-0 left-0 bg-gray-500 p-1 text-white text-base">
          Time Complexity
        </Ellipsis>
        <TimeSpaceComplexityChart
          highlightKey={currentPseudoAnalysisResult?.complexity.time}
        />
      </div>
      <div className="relative border border-gray-200 bg-gray-50 p-2 h-full">
        <Ellipsis className="absolute top-0 left-0 bg-gray-500 p-1 text-white text-base">
          Space Complexity
        </Ellipsis>
        <TimeSpaceComplexityChart
          highlightKey={currentPseudoAnalysisResult?.complexity.space}
        />
      </div>
    </ResizableContainer>
  );
}
