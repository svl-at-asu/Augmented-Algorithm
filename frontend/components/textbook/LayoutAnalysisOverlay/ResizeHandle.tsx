import clsx from "clsx";

interface ResizeHandleProps {
  position: "top-left" | "top-right" | "bottom-left" | "bottom-right";
  onResize: (deltaX: number, deltaY: number) => void;
  className?: string;
}

const ResizeHandle = ({ position, onResize, className }: ResizeHandleProps) => {
  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    startResize(e.clientX, e.clientY);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.stopPropagation();
    const touch = e.touches[0];
    startResize(touch.clientX, touch.clientY);
  };

  const startResize = (startX: number, startY: number) => {
    let lastDeltaX = 0;
    let lastDeltaY = 0;
    let isResizing = true;

    const handleMouseMove = (e: MouseEvent) => {
      if (!isResizing) return;

      const currentDeltaX = e.clientX - startX;
      const currentDeltaY = e.clientY - startY;

      // 感度調整: 前回の値との差分を計算し、閾値を設定
      const threshold = 3; // 3px以上の移動でリサイズ（感度向上）
      const deltaX = currentDeltaX - lastDeltaX;
      const deltaY = currentDeltaY - lastDeltaY;

      if (Math.abs(deltaX) >= threshold || Math.abs(deltaY) >= threshold) {
        onResize(deltaX, deltaY);
        lastDeltaX = currentDeltaX;
        lastDeltaY = currentDeltaY;
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isResizing) return;

      e.preventDefault();
      const touch = e.touches[0];
      const currentDeltaX = touch.clientX - startX;
      const currentDeltaY = touch.clientY - startY;

      // 感度調整: 前回の値との差分を計算し、閾値を設定
      const threshold = 3; // 3px以上の移動でリサイズ（感度向上）
      const deltaX = currentDeltaX - lastDeltaX;
      const deltaY = currentDeltaY - lastDeltaY;

      if (Math.abs(deltaX) >= threshold || Math.abs(deltaY) >= threshold) {
        onResize(deltaX, deltaY);
        lastDeltaX = currentDeltaX;
        lastDeltaY = currentDeltaY;
      }
    };

    const handleMouseUp = () => {
      isResizing = false;
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };

    const handleTouchEnd = () => {
      isResizing = false;
      document.removeEventListener("touchmove", handleTouchMove);
      document.removeEventListener("touchend", handleTouchEnd);
    };

    // マウスイベントのリスナー
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);

    // タッチイベントのリスナー
    document.addEventListener("touchmove", handleTouchMove, { passive: false });
    document.addEventListener("touchend", handleTouchEnd);
  };

  return (
    <div
      className={clsx(
        "absolute w-4 h-4 bg-white border-2 cursor-nw-resize rounded-sm shadow-sm hover:scale-110 transition-transform duration-150",
        "touch-manipulation select-none",
        {
          "-top-2 -left-2 cursor-nw-resize": position === "top-left",
          "-top-2 -right-2 cursor-ne-resize": position === "top-right",
          "-bottom-2 -left-2 cursor-sw-resize": position === "bottom-left",
          "-bottom-2 -right-2 cursor-se-resize": position === "bottom-right",
        },
        className
      )}
      onMouseDown={handleMouseDown}
      onTouchStart={handleTouchStart}
      style={{
        touchAction: "none", // タッチ操作の最適化
        WebkitTapHighlightColor: "transparent",
      }}
    />
  );
};

export default ResizeHandle;
