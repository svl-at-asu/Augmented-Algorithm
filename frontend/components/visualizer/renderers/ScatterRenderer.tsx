import React from "react";
import { Scatter } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import { ArrayElement } from "@/components/visualizer/renderers/types";
import Renderer from "@/components/visualizer/renderers/Renderer";

// Chart.jsのコンポーネントを登録
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

interface ScatterRendererProps {
  data: ArrayElement[][];
  title?: string;
}

const convertToObjectArray = ([x, y]: [number, number]) => ({ x, y });

// Apple風デザインルールに準拠した色配列
const colors = [
  "#3B82F6", // blue-500 (プライマリブルー)
  "#059669", // green-600 (成功色)
  "#DC2626", // red-600 (エラー色)
  "#D97706", // amber-600 (警告色)
  "#6B7280", // gray-500 (通常色)
  "#1D4ED8", // blue-700 (情報色)
];

export default function ScatterRenderer({
  data = [[]],
  title = "Scatter",
}: ScatterRendererProps) {
  const datasets = data.map((series, index) => ({
    backgroundColor: colors[index % colors.length],
    data: series.map((s) => convertToObjectArray(s.value as [number, number])),
    label: `Series ${index + 1}`,
    radius: (index + 1) * 2,
  }));

  const chartData = {
    datasets,
  };

  return (
    <Renderer title={title}>
      <Scatter
        data={chartData}
        options={{
          plugins: {
            legend: {
              display: false,
            },
          },
          layout: {
            padding: {
              left: 20,
              right: 20,
              top: 20,
              bottom: 20,
            },
          },
          scales: {
            y: {
              beginAtZero: false,
              ticks: {
                color: "#374151", // gray-700 (テキストサブ)
                font: {
                  size: 12,
                },
              },
              grid: {
                color: "#E5E7EB", // gray-200 (薄境界線)
              },
            },
            x: {
              beginAtZero: false,
              ticks: {
                color: "#374151", // gray-700 (テキストサブ)
                font: {
                  size: 12,
                },
              },
              grid: {
                color: "#E5E7EB", // gray-200 (薄境界線)
              },
            },
          },
          responsive: true,
          maintainAspectRatio: false,
        }}
      />
    </Renderer>
  );
}
