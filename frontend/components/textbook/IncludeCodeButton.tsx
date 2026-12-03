import { Star } from "lucide-react";

const IncludeCodeButton = ({ includeCode }: { includeCode: boolean }) => (
  <button
    className={`p-3 rounded-xl shadow-md border transition-all duration-200 ${
      includeCode
        ? "bg-yellow-100 border-yellow-400 text-yellow-600 hover:bg-yellow-200"
        : "bg-white/90 backdrop-blur-sm border-gray-300 text-gray-600 hover:bg-gray-100"
    }`}
  >
    <Star className={`w-6 h-6 ${includeCode ? "fill-current" : ""}`} />
  </button>
);

export default IncludeCodeButton;
