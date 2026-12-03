"use client";

import { useRef, useEffect } from "react";
import Renderer from "@/components/visualizer/renderers/Renderer";

interface LogRendererProps {
  data: string;
  title?: string;
}

export default function LogRenderer({
  data = "",
  title = "Log",
}: LogRendererProps) {
  const elementRef = useRef<HTMLDivElement>(null);

  // componentDidUpdateの代替: logが更新されたら自動スクロール
  useEffect(() => {
    if (elementRef.current) {
      elementRef.current.scrollTop = elementRef.current.scrollHeight;
    }
  }, [data]);

  return (
    <Renderer title={title}>
      <div
        className="flex-1 self-stretch flex flex-col items-stretch overflow-y-auto w-full"
        ref={elementRef}
      >
        <div
          className="p-8 font-mono whitespace-pre-wrap leading-relaxed text-gray-900 text-sm"
          dangerouslySetInnerHTML={{ __html: data }}
        />
      </div>
    </Renderer>
  );
}
