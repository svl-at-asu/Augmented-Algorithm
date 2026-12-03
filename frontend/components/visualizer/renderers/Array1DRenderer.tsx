import React from "react";
import Array2DRenderer from "@/components/visualizer/renderers/Array2DRenderer";
import { ArrayElement } from "@/components/visualizer/renderers/types";

interface Array1DRendererProps {
  data: ArrayElement[][];
  title?: string;
}

export default function Array1DRenderer({
  data = [[]],
  title = "1D Array",
}: Array1DRendererProps) {
  return <Array2DRenderer data={data} title={title} isArray1D={true} />;
}
