import { useTransition, animated } from "@react-spring/web";

export default function AnimatedText({
  text,
  className,
}: {
  text: string;
  className?: string;
}) {
  // useTransitionフックを使用して、テキストの変更をアニメーション化します
  const transitions = useTransition(text, {
    from: { opacity: 0 }, // アニメーションの開始状態
    enter: { opacity: 1 }, // 表示されるときのアニメーション
    leave: { opacity: 0 }, // 消えるときのアニメーション
    config: { duration: 100 }, // アニメーションの物理特性
    exitBeforeEnter: true, // 古いテキストが消えてから新しいテキストを表示する
  });

  return (
    <span className={className}>
      {transitions((style, item) => (
        <animated.span style={style}>{item}</animated.span>
      ))}
    </span>
  );
}
