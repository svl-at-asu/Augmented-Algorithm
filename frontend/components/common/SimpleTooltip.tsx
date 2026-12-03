interface SimpleTooltipProps {
  text: string;
  children: React.ReactNode;
  isVisible: boolean;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
  position: { x: number; y: number; width: number; height: number };
}

export default function SimpleTooltip({
  text,
  children,
  isVisible,
  onMouseEnter,
  onMouseLeave,
  position,
}: SimpleTooltipProps) {
  return (
    <div onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}>
      {children}
      {isVisible && (
        <div
          className="absolute z-50 px-2 py-1.5 text-sm text-white bg-gray-900 rounded-lg shadow-lg font-medium"
          style={{
            left: `${position.x + position.width / 2}px`,
            top: `${position.y - 40}px`,
            transform: "translateX(-50%)",
            maxWidth: "280px",
            wordBreak: "break-word",
            whiteSpace: "normal",
            lineHeight: "1.2",
          }}
          role="tooltip"
          aria-hidden={!isVisible}
        >
          <div className="break-words leading-relaxed">{text}</div>
          {/* ツールチップの矢印 */}
          <div
            className="absolute w-2 h-2 bg-gray-900 transform rotate-45 shadow-lg"
            style={{
              top: "100%",
              left: "50%",
              marginLeft: "-4px",
              marginTop: "-1px",
            }}
          />
        </div>
      )}
    </div>
  );
}
