import Link from "next/link";
import {
  BookOpen,
  Upload,
  Code,
  Brain,
  Sparkles,
  Eye,
  MousePointerClick,
} from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
        {/* ヒーローセクション */}
        <div className="text-center space-y-8 mb-16">
          <div className="flex justify-center space-x-3 mb-6">
            <div className="p-4 bg-blue-50 rounded-full">
              <BookOpen className="w-12 h-12 text-blue-700" />
            </div>
            <div className="p-4 bg-blue-50 rounded-full">
              <Brain className="w-12 h-12 text-blue-700" />
            </div>
            <div className="p-4 bg-blue-50 rounded-full">
              <Code className="w-12 h-12 text-blue-700" />
            </div>
          </div>

          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight">
              Augmented Algorithm
            </h1>
            <p className="text-xl text-gray-700 leading-relaxed max-w-3xl mx-auto">
              AI-powered platform for learning algorithm and data structures.
              Upload your textbook and start engaging learning experience.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/upload"
              className="inline-flex items-center justify-center px-8 py-4 bg-blue-500 text-white font-semibold rounded-2xl shadow-md hover:bg-blue-600 hover:shadow-lg transition-all duration-200 ease-in-out hover:scale-105"
            >
              <Upload className="w-5 h-5 mr-2" />
              Upload Your Textbook
            </Link>
          </div>
        </div>

        {/* Steps Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
            How It Works
          </h2>

          <div className="flex flex-col md:flex-row items-center md:items-start gap-8 md:gap-4">
            {/* Step 1 */}
            <div className="text-center space-y-4 flex-1">
              <div className="p-4 bg-blue-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                <Upload className="w-8 h-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Upload Textbook
              </h3>
              <p className="text-gray-600">
                Drag and drop your PDF or image files. Upload up to 100MB.
              </p>
            </div>

            {/* Arrow - hidden on mobile */}
            <div className="hidden md:flex items-center justify-center mt-8">
              <div className="text-blue-500">
                <svg
                  className="w-12 h-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </div>

            {/* Step 2 */}
            <div className="text-center space-y-4 flex-1">
              <div className="p-4 bg-blue-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                <MousePointerClick className="w-8 h-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Select Pseudocode
              </h3>
              <p className="text-gray-600">
                Choose the pseudocode section you want to visualize from your
                uploaded textbook.
              </p>
            </div>

            {/* Arrow - hidden on mobile */}
            <div className="hidden md:flex items-center justify-center mt-8">
              <div className="text-blue-500">
                <svg
                  className="w-12 h-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </div>

            {/* Step 3 */}
            <div className="text-center space-y-4 flex-1">
              <div className="p-4 bg-blue-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Algorithm Vis
              </h3>
              <p className="text-gray-600">
                AI analyzes selected pseudocode and automatically transforms it
                into algorithm visualization.
              </p>
            </div>

            {/* Arrow - hidden on mobile */}
            <div className="hidden md:flex items-center justify-center mt-8">
              <div className="text-blue-500">
                <svg
                  className="w-12 h-12"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </div>
            </div>

            {/* Step 4 */}
            <div className="text-center space-y-4 flex-1">
              <div className="p-4 bg-blue-50 rounded-full w-16 h-16 mx-auto flex items-center justify-center">
                <Eye className="w-8 h-8 text-blue-700" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900">
                Observe & Learn
              </h3>
              <p className="text-gray-600">
                Watch algorithms in action and deepen your understanding through
                interactive visualizations.
              </p>
            </div>
          </div>
        </div>

        {/* Video Section
        <div className="mb-16">
          <div className="max-w-4xl mx-auto">
            <div className="aspect-video rounded-lg overflow-hidden shadow-lg">
              <iframe
                className="w-full h-full"
                src="https://osf.io/5xrmy/files/osfstorage/68d363c1c9ed1445f1432cc4"
                title="Augmented Algorithm Demo"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div> */}
      </div>
    </div>
  );
}
