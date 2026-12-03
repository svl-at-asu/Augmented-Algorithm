import { useSpring, animated } from "@react-spring/web";
import AnimatedText from "./AnimatedText";
import { ArrayElement } from "@/components/visualizer/renderers/types";

type AnimatedArrayProps = {
  data: ArrayElement[][];
  isArray1D?: boolean;
  convertToString?: (value: number) => string;
};

export default function AnimatedArray({
  data,
  isArray1D = false,
  convertToString = (value: number) => value.toString(),
}: AnimatedArrayProps) {
  const longestRow = data.reduce((max, row) => Math.max(max, row.length), 0);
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

  const arrayData = data.map((row) =>
    row.map((col) => ({
      value: typeof col.value === "number" ? col.value : 0,
      backgroundColor: color(col),
    }))
  );

  return (
    <table className="border-collapse">
      <tbody>
        <tr className="table-row h-7">
          {!isArray1D && (
            <td className="table-cell min-w-[28px] bg-transparent border-none text-gray-300 px-1 text-center" />
          )}
          {Array.from({ length: longestRow }, (_, i) => (
            <td
              className="table-cell min-w-[28px] bg-transparent border-none text-gray-300 px-1 text-center"
              key={i}
            >
              <span className="text-xs">{i}</span>
            </td>
          ))}
        </tr>
        {arrayData.map((row, i) => (
          <tr className="table-row h-7" key={i}>
            {!isArray1D && (
              <td className="table-cell min-w-[28px] bg-transparent border-none text-gray-300 px-1">
                <span className="text-xs">{i}</span>
              </td>
            )}
            {row.map((col, j) => (
              <AnimatedCell
                key={j}
                cell={col}
                convertToString={convertToString}
              />
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

// 個別のセルをアニメーション化するコンポーネント
function AnimatedCell({
  cell,
  convertToString,
}: {
  cell: { value: number; backgroundColor: string };
  convertToString: (value: number) => string;
}) {
  // 色の状態に基づいてアニメーション
  const springProps = useSpring({
    to: {
      backgroundColor: cell.backgroundColor,
    },
    config: {
      tension: 300,
      friction: 40,
      duration: 100,
    },
  });

  return (
    <animated.td
      className="table-cell text-center min-w-[28px] border border-gray-300 px-1 transition-colors duration-150 text-white"
      style={{
        backgroundColor: springProps.backgroundColor,
      }}
    >
      <AnimatedText
        className="text-xs"
        text={
          typeof cell.value === "number"
            ? convertToString(cell.value)
            : cell.value
        }
      />
    </animated.td>
  );
}
