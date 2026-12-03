import LineChart from "./LineChart";
import * as d3 from "d3";
import { HighlightKey } from "@/types/pseudo-analysis";

export default function TimeSpaceComplexityChart({
  highlightKey,
}: {
  highlightKey: HighlightKey | undefined;
}) {
  const xValues = d3.range(1, 100);
  const factorial = (n: number): number => {
    if (n === 0) return 1;
    return n * factorial(n - 1);
  };

  const complexity = {
    "O(1)": xValues.map((x) => ({ x, y: 1 })),
    "O(N)": xValues.map((x) => ({ x, y: x })),
    "O(N^2)": xValues.map((x) => ({ x, y: x * x })),
    "O(logN)": xValues.map((x) => ({ x, y: Math.log(x) })),
    "O(NlogN)": xValues
      .map((x) => ({ x, y: x * Math.log(x) }))
      .filter((element) => element.y <= 1000),
    "O(2^N)": xValues
      .map((x) => ({ x, y: Math.pow(2, x) }))
      .filter((element) => element.y <= 1000),
    "O(N!)": xValues
      .map((x) => ({ x, y: factorial(x) }))
      .filter((element) => element.y <= 1000),
  };

  const labelsX = {
    "O(1)": 90,
    "O(N)": 80,
    "O(logN)": 70,
    "O(N^2)": 17,
    "O(N!)": 4,
    "O(2^N)": 7,
    "O(NlogN)": 50,
  };

  return (
    <LineChart
      data={complexity}
      xMax={100}
      yMax={500}
      highlightKey={highlightKey ?? undefined}
      labelsX={labelsX}
    />
  );
}
