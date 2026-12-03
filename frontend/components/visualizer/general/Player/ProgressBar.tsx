interface ProgressBarProps {
  current: number;
  total: number;
  onChangeProgress: (progress: number) => void;
  className?: string;
}

export default function ProgressBar({
  current,
  total,
  onChangeProgress,
  className,
}: ProgressBarProps) {
  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const progress = x / rect.width;
    onChangeProgress(progress);
  };

  // const progress = total > 0 ? current / total : 0;
  const progress = total > 0 ? Math.max(0.05, (current - 1) / (total - 1)) : 0;

  return (
    <div
      className={`relative min-h-[24px] xl:min-h-[44px] bg-gray-200 rounded-lg cursor-pointer ${className}`}
      onClick={handleClick}
    >
      <div
        className="absolute top-0 left-0 h-full bg-blue-500 rounded-lg transition-all duration-200"
        style={{ width: `${progress * 100}%` }}
      />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs xl:text-sm font-semibold text-white drop-shadow-sm">
          {current} / {total}
        </span>
      </div>
    </div>
  );
}
