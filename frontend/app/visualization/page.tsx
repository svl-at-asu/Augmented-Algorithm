"use client";

import { useState, useRef } from "react";
import Player from "@/components/visualizer/general/Player";
import VisualizationViewer from "@/components/visualizer/general/VisualizationViewer";
import ResizableContainer from "@/components/visualizer/general/ResizableContainer";
import CodeEditor from "@/components/visualizer/general/CodeEditor";
import TabContainer from "@/components/visualizer/general/TabContainer";
import { AceEditorInstance } from "@/types/player";

export default function VisualizationPage() {
  const [weights, setWeights] = useState([1, 1]);
  const editorRef = useRef<AceEditorInstance>(null);

  const handleChangeWeights = (newWeights: number[]) => {
    setWeights(newWeights);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-300 p-6">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            Algorithm Visualizer
          </h1>

          <div className="space-y-6">
            {/* Player Component */}
            <div>
              <h2 className="text-xl font-semibold text-gray-800 mb-3">
                Player Controls
              </h2>
              <Player className="w-full" />
            </div>

            {/* 可視化エリア */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-300 p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-xl font-semibold text-gray-900">
                  Visualization
                </h2>
              </div>
              <div className="h-[600px] bg-gray-100 rounded-xl">
                <ResizableContainer
                  horizontal={true}
                  weights={weights}
                  onChangeWeights={handleChangeWeights}
                >
                  <TabContainer>
                    <CodeEditor ref={editorRef} />
                  </TabContainer>
                  <VisualizationViewer />
                </ResizableContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
