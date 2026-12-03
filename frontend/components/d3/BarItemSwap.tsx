import { useSpring, animated } from "@react-spring/web";

type BarItemProps = {
  value: number;
  barHeight: number;
  barWidth: number;
  x: number;
  y: number;
  color: string;
};

type AnimatedProps = {
  x: number;
  color: string;
};

export default function BarItemSwap(props: BarItemProps) {
  const { value, barHeight, barWidth, x, y, color } = props;

  const springProps = useSpring<AnimatedProps>({
    to: {
      x: x,
      color: color,
    },
    config: {
      tension: 300,
      friction: 40,
      duration: 200,
    },
  });

  return (
    <g>
      <animated.rect
        x={springProps.x}
        y={y}
        width={barWidth}
        height={barHeight}
        fill={springProps.color}
      />
      <animated.text
        x={springProps.x.to((x) => x + barWidth / 2)}
        y={y + barHeight - 1}
        textAnchor="middle"
        fontSize={14}
        fill="white"
      >
        {value}
      </animated.text>
    </g>
  );
}
