import { ZoomOut, ZoomIn, RotateCcw } from "lucide-react";

const SizeController = ({
  handleZoom,
  zoomLevel,
  fitZoomLevel,
  setZoomLevel,
}: {
  handleZoom: (direction: "in" | "out") => void;
  zoomLevel: number;
  fitZoomLevel: number;
  setZoomLevel: (zoomLevel: number) => void;
}) => {
  return (
    <>
      <button
        onClick={() => handleZoom("out")}
        disabled={zoomLevel <= fitZoomLevel / 4}
        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
        title="Zoom Out"
      >
        <ZoomOut className="w-5 h-5 text-gray-700" />
      </button>

      <span className="text-sm font-semibold text-gray-700 min-w-[60px] text-center">
        {Math.round((zoomLevel / fitZoomLevel) * 100)}%
      </span>

      <button
        onClick={() => handleZoom("in")}
        disabled={zoomLevel >= fitZoomLevel * 2}
        className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-150"
        title="Zoom In"
      >
        <ZoomIn className="w-5 h-5 text-gray-700" />
      </button>

      <div className="w-px h-6 bg-gray-300 mx-2" />

      <button
        onClick={() => setZoomLevel(fitZoomLevel)}
        className="p-2 rounded-lg hover:bg-gray-100 transition-colors duration-150"
        title="Fit to Container"
      >
        <RotateCcw className="w-5 h-5 text-gray-700" />
      </button>
    </>
  );
};

export default SizeController;
