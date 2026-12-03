import { Wrench, Loader } from "lucide-react";
import Button from "@/components/common/Button";
import useCodeStore from "@/hooks/useCodeStore";
import { useBuild } from "@/hooks/useBuild";

const BuildButton = () => {
  const { build, isBuilding } = useBuild();

  // useCodeStoreから現在編集中のファイルを取得
  const files = useCodeStore((state) => state.files);
  const editingFileKey = useCodeStore((state) => state.editingFileKey);
  const editingFile = files.find((file) => file.key === editingFileKey);

  return (
    <Button
      icon={
        isBuilding ? (
          <Loader className="w-4 h-4 animate-spin" />
        ) : (
          <Wrench className="w-4 h-4" />
        )
      }
      primary
      disabled={isBuilding}
      onClick={() => build(editingFile)}
    >
      <span className="hidden xl:inline">
        {isBuilding ? "Building" : "Build"}
      </span>
    </Button>
  );
};

export default BuildButton;
