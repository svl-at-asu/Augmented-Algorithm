import { pdfjs } from "react-pdf";
import html2canvas from "html2canvas";

// PDF.js ワーカーの設定
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

export const loadPdfDocument = async (url: string) => {
  try {
    const loadingTask = pdfjs.getDocument(url);
    const pdf = await loadingTask.promise;
    return pdf;
  } catch (error) {
    console.error("PDF読み込みエラー:", error);
    throw error;
  }
};

export const getPageCanvas = async (
  pdf: pdfjs.PDFDocumentProxy,
  pageNumber: number,
  scale: number = 1
) => {
  try {
    const page = await pdf.getPage(pageNumber);
    const viewport = page.getViewport({ scale });

    const canvas = document.createElement("canvas");
    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Canvas context could not be created");
    }

    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };

    await page.render(renderContext).promise;
    return canvas;
  } catch (error) {
    console.error("ページ描画エラー:", error);
    throw error;
  }
};

export const captureScreenshot = async (
  element: HTMLElement,
  x: number,
  y: number,
  width: number,
  height: number
): Promise<string> => {
  try {
    const canvas = await html2canvas(element, {
      x: x,
      y: y,
      width: width,
      height: height,
      useCORS: true,
      allowTaint: true,
    });
    return canvas.toDataURL("image/png");
  } catch (error) {
    console.error("スクリーンショット取得エラー:", error);
    throw error;
  }
};
