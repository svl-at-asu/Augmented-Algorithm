"use client";

import ResizableContainer from "./ResizableContainer";
import { useState } from "react";

interface LayoutProps {
  getObject: (key: string) => any; // eslint-disable-line @typescript-eslint/no-explicit-any
  childrenKeys: string[];
  horizontal?: boolean;
}

export default function Layout({
  getObject,
  childrenKeys,
  horizontal = false,
}: LayoutProps) {
  const [weights, setWeights] = useState(childrenKeys.map(() => 1));

  const children = childrenKeys.map((key) => getObject(key));

  const handleChangeWeights = (newWeights: number[]) => {
    setWeights(newWeights);
  };

  return (
    <ResizableContainer
      horizontal={horizontal}
      weights={weights}
      onChangeWeights={handleChangeWeights}
    >
      {children.map((tracer) => tracer && tracer.render())}
    </ResizableContainer>
  );
}
