import { BookOpen, Upload } from "lucide-react";

export const UploadHeader = () => {
  return (
    <div className="text-center space-y-4">
      <div className="flex items-center justify-center space-x-3">
        <div className="p-3 bg-blue-50 rounded-full">
          <BookOpen className="w-8 h-8 text-blue-700" />
        </div>
        <div className="p-3 bg-blue-50 rounded-full">
          <Upload className="w-8 h-8 text-blue-700" />
        </div>
      </div>

      <div className="space-y-2">
        <h1 className="text-4xl font-bold text-gray-900 leading-tight">
          Upload Your Textbook
        </h1>
        <p className="text-lg text-gray-700 leading-relaxed max-w-2xl mx-auto">
          Upload PDF files for learning. Maximum file size is 100MB.
        </p>
      </div>
    </div>
  );
};
