import { notFound } from "next/navigation";
import TextbookViewer from "@/components/textbook";
import {
  fetchPageImages,
  fetchLayoutAnalysisResults,
  fetchFileInfo,
  fetchSavedOverlays,
} from "@/lib/data";

export default async function TextbookViewPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  const pageImages = await fetchPageImages(Number(id));
  const layoutAnalysisResults = await fetchLayoutAnalysisResults(Number(id));
  const savedOverlays = await fetchSavedOverlays(Number(id));
  const fileInfo = await fetchFileInfo(Number(id));

  if (!id || id.trim() === "") {
    notFound();
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-semibold text-gray-900 leading-tight">
            {fileInfo.name}
          </h1>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-gray-300 overflow-hidden">
          <TextbookViewer
            key={id}
            savedOverlays={savedOverlays}
            pageImages={pageImages}
            layoutAnalysisResults={layoutAnalysisResults}
            fileInfo={fileInfo}
          />
        </div>
      </div>
    </div>
  );
}
