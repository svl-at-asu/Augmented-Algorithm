interface SpeedControllerProps {
  speed: number;
  onChangeSpeed: (speed: number) => void;
}

export default function SpeedController({
  speed,
  onChangeSpeed,
}: SpeedControllerProps) {
  return (
    <div className="flex items-center px-3 py-2 rounded-lg hover:bg-gray-100 transition-colors duration-150">
      <span className="text-sm font-medium text-gray-700 whitespace-nowrap">
        Speed
      </span>
      <input
        type="range"
        min="0"
        max="4"
        step="0.5"
        value={speed}
        onChange={(e) => onChangeSpeed(Number(e.target.value))}
        className="ml-2 w-16 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
      />
    </div>
  );
}
