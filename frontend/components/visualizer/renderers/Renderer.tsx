import React from "react";
import Ellipsis from "@/components/visualizer/general/Ellipsis";

interface RendererProps {
  children: React.ReactNode;
  isChart?: boolean;
  title?: string;
}

export default function Renderer({
  children,
  title,
  isChart = false,
}: RendererProps) {
  return (
    <div
      className={`relative border border-gray-200 bg-gray-50 p-2 ${
        isChart
          ? "h-full"
          : "flex-1 flex flex-col items-center justify-center min-h-0"
      }`}
    >
      {title && (
        <Ellipsis className="absolute top-0 left-0 bg-gray-500 p-1 text-white text-base">
          {title}
        </Ellipsis>
      )}
      {children}
    </div>
  );
}
