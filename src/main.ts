import "./style.css";
import { extractPdfText, loadPdf } from "./pdf";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("app element not found");
}

app.innerHTML = `
  <section class="converter">
    <h1>Web PDF Converter</h1>
    <p>Convert text-based PDF files to plain text or Markdown.</p>

    <label class="file-picker" for="pdf-file">
      Choose a PDF
    </label>

    <input
      id="pdf-file"
      type="file"
      accept="application/pdf,.pdf"
    />

    <p id="pdf-status" class="status" aria-live="polite">
      No PDF selected.
    </p>

    <pre id="text-preview" class="preview" hidden></pre>
  </section>
`;

const fileInput = document.querySelector<HTMLInputElement>("#pdf-file");
const status = document.querySelector<HTMLElement>("#pdf-status");
const preview = document.querySelector<HTMLElement>("#text-preview");

if (!fileInput || !status || !preview) {
  throw new Error("converter elements not found");
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];

  if (!file) {
    status.textContent = "No PDF selected.";
    return;
  }

  preview.hidden = true;
  preview.textContent = "";

  status.textContent = `Loading ${file.name}...`;

  try {
    const pdf = await loadPdf(file);

    try {
      const pageLabel = pdf.numPages === 1 ? "page" : "pages";

      status.textContent =
        `Extracting text from ${pdf.numPages} ${pageLabel}...`;

      const text = await extractPdfText(pdf);

      if (!text.trim()) {
        status.textContent = `${file.name} · No selectable text found.`;
        return;
      }

      status.textContent =
        `${file.name} · ${pdf.numPages} ${pageLabel} · Text extracted`;

      const previewLimit = 8000;
      const previewText = text.slice(0, previewLimit);

      preview.textContent =
        text.length > previewLimit
          ? `${previewText}\n\n[preview truncated]`
          : previewText;

      preview.hidden = false;
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch (error) {
    console.error(error);
    status.textContent = "Could not process this PDF.";
  }
});
