"use client";

import { useEffect, useRef, useState } from "react";
import Layout from "@/components/visualizer/general/Layout";
import * as TracerClasses from "@/components/visualizer/tracers";
import { Command } from "@/types/player";
import usePlayStore from "@/hooks/usePlayStore";

interface VisualizationObject {
  render: () => React.ReactNode;
  [key: string]: unknown;
}

type TracerConstructor = new (
  key: string,
  getObject: (key: string) => VisualizationObject,
  title: string
) => VisualizationObject;

export default function VisualizationViewer() {
  const chunks = usePlayStore((state) => state.chunks);
  const cursor = usePlayStore((state) => state.cursor);
  const isBuilding = usePlayStore((state) => state.isBuilding);
  const setLineNumber = usePlayStore((state) => state.setLineNumber);

  const [root, setRoot] = useState<VisualizationObject | null>(null);

  const objectsRef = useRef<Record<string, VisualizationObject>>({});

  const reset = () => {
    objectsRef.current = {};
    setRoot(null);
  };

  const applyCommand = (command: Command) => {
    const { key, method, args } = command;
    try {
      if (key === null && method === "setRoot") {
        const [root] = args;
        if (typeof root === "string") {
          setRoot(objectsRef.current[root]);
        }
      } else if (method === "destroy") {
        if (key) {
          delete objectsRef.current[key];
        }
      } else if (method === "VerticalLayout" || method === "HorizontalLayout") {
        const [children] = args;
        if (
          Array.isArray(children) &&
          children.every((child) => typeof child === "string")
        ) {
          // Layout.tsxの関数コンポーネントを使用
          const layoutObject: VisualizationObject = {
            render: () => (
              <Layout
                getObject={(key: string) => objectsRef.current[key]}
                childrenKeys={children as string[]}
                horizontal={method === "HorizontalLayout"}
              />
            ),
          };
          if (key) {
            objectsRef.current[key] = layoutObject;
          }
        }
      } else if (method in TracerClasses) {
        const className = method;
        const [title = undefined] = args;
        const TracerClass = (TracerClasses as Record<string, unknown>)[
          className
        ];
        if (key && typeof TracerClass === "function") {
          objectsRef.current[key] = new (TracerClass as TracerConstructor)(
            key,
            (key: string) => objectsRef.current[key],
            title as string
          );
        }
      } else {
        if (key && objectsRef.current[key]) {
          const obj = objectsRef.current[key];
          if (typeof obj[method] === "function") {
            (obj[method] as (...args: unknown[]) => void)(...args);
          }
        }
      }
    } catch (error) {
      console.error("Error applying command:", error);
    }
  };

  useEffect(() => {
    const applyingChunks = chunks.slice(0, cursor);
    applyingChunks.forEach((chunk) =>
      chunk.commands.forEach((command) => applyCommand(command))
    );

    const lastChunk = applyingChunks.at(-1);
    if (lastChunk && lastChunk.lineNumber != undefined) {
      setLineNumber(lastChunk.lineNumber);
    } else {
      setLineNumber(undefined);
    }

    return () => {
      reset();
    };
  }, [cursor, chunks, setLineNumber]);

  if (isBuilding) {
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        {isBuilding ? "Building visualization..." : "No visualization data"}
      </div>
    );
  }

  return <>{root ? root.render() : <p>No available visualization</p>}</>;
}
