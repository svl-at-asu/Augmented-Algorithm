import { ArrayElement } from "./types";
import BarChart from "@/components/d3/BarChart";
import Renderer from "./Renderer";

export default function ChartRenderer({
  data = [],
  title = "Chart",
}: {
  data: ArrayElement[];
  title: string;
}) {
  const color = (col: ArrayElement) => {
    if (col.patched) {
      return "#059669"; // green-600 (成功色)
    } else if (col.selected) {
      return "#3B82F6"; // blue-500 (プライマリブルー)
    } else if (col.locked) {
      return "#F59E0B"; // orange-500 (警告色)
    } else {
      return "#6B7280"; // gray-500 (通常色)
    }
  };

  const chartData = data.map((col) => ({
    value: typeof col.value === "number" ? col.value : 0,
    backgroundColor: color(col),
  }));

  return (
    <Renderer isChart title={title}>
      <BarChart data={chartData} />
    </Renderer>
  );
}
