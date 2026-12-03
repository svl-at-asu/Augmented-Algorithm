import { Filter } from "lucide-react";

const FilterButton = ({
  handleFilterToggle,
  isFiltered,
}: {
  handleFilterToggle: () => void;
  isFiltered: boolean;
}) => {
  return (
    <button
      onClick={handleFilterToggle}
      className={`p-3 rounded-xl shadow-md border transition-all duration-200 ${
        isFiltered
          ? "bg-blue-100 border-blue-400 text-blue-600 hover:bg-blue-200"
          : "bg-white/90 backdrop-blur-sm border-gray-300 text-gray-600 hover:bg-gray-100"
      }`}
    >
      <Filter className={`w-6 h-6 ${isFiltered ? "fill-current" : ""}`} />
    </button>
  );
};

export default FilterButton;
