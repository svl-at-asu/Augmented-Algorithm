import { useSpring, animated } from "@react-spring/web";

type RectangleProps = {
  value: number;
  barHeight: number;
  barWidth: number;
  x: number;
  y: number;
  color: string;
};

type AnimatedProps = {
  value: number;
  x: number;
  y: number;
  barHeight: number;
  barWidth: number;
  color: string;
};

export default function BarItemChange(props: RectangleProps) {
  const { value, barHeight, barWidth, x, y, color } = props;

  const springProps = useSpring<AnimatedProps>({
    from: {
      value: 0,
      y: y + barHeight, // バーの底辺から開始
      barHeight: 0, // 高さ0から開始
      barWidth,
    },
    to: {
      value,
      y,
      barHeight,
      barWidth,
      color,
    },
    config: {
      tension: 300,
      friction: 40,
      duration: 200,
    },
  });

  if (y === undefined) {
    return null;
  }

  return (
    <g>
      <animated.rect
        x={x} // 固定値を使用（アニメーションしない）
        y={springProps.y}
        width={springProps.barWidth}
        height={springProps.barHeight}
        stroke={springProps.color}
        fill={springProps.color}
      />
      <animated.text
        x={x + barWidth / 2}
        y={y + barHeight - 1}
        textAnchor="middle"
        fontSize={14}
        fill="white"
      >
        {springProps.value.to((v) => v.toFixed(0))}
      </animated.text>
    </g>
  );
}
