import {
  getDocument,
  GlobalWorkerOptions,
  type PDFDocumentProxy,
} from "pdfjs-dist";

import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

export async function loadPdf(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return getDocument({ data: bytes }).promise;
}

export async function extractPdfText(
  pdf: PDFDocumentProxy,
): Promise<string> {
  const pages: string[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
    const page = await pdf.getPage(pageNumber);

    try {
      const content = await page.getTextContent();
      const parts: string[] = [];

      for (const item of content.items) {
        if (!("str" in item)) {
          continue;
        }

        parts.push(item.str);
        parts.push(item.hasEOL ? "\n" : " ");
      }

      const text = parts
        .join("")
        .replace(/[ \t]+\n/g, "\n")
        .replace(/ {2,}/g, " ")
        .trim();

      pages.push(text);
    } finally {
      page.cleanup();
    }
  }

  return pages.join("\n\n");
}
