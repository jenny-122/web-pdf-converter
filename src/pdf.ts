import {
  getDocument,
  GlobalWorkerOptions,
} from "pdfjs-dist";

import workerUrl from "pdfjs-dist/build/pdf.worker.mjs?url";

GlobalWorkerOptions.workerSrc = workerUrl;

export async function loadPdf(file: File) {
  const bytes = new Uint8Array(await file.arrayBuffer());
  return getDocument({ data: bytes }).promise;
}
