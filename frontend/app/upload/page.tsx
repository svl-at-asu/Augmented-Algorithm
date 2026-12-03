import { Metadata } from "next";
import { UploadArea } from "../../components/upload/UploadArea";
import { FileList } from "../../components/upload/FileList";
import { UploadHeader } from "../../components/upload/UploadHeader";

export const metadata: Metadata = {
  title: "Upload | Augmented Algorithm",
  description: "Upload your files to Augmented Algorithm",
};

export default function UploadPage() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        <UploadHeader />
        <div className="space-y-8">
          <UploadArea />
          <FileList />
        </div>
      </div>
    </div>
  );
}
