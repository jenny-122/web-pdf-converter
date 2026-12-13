import "./style.css";
import { loadPdf } from "./pdf";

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
  </section>
`;

const fileInput = document.querySelector<HTMLInputElement>("#pdf-file");
const status = document.querySelector<HTMLElement>("#pdf-status");

if (!fileInput || !status) {
  throw new Error("converter elements not found");
}

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];

  if (!file) {
    status.textContent = "No PDF selected.";
    return;
  }

  status.textContent = `Loading ${file.name}...`;

  try {
    const pdf = await loadPdf(file);

    const pageLabel = pdf.numPages === 1 ? "page" : "pages";
    status.textContent = `${file.name} · ${pdf.numPages} ${pageLabel}`;

    await pdf.loadingTask.destroy();
  } catch (error) {
    console.error(error);
    status.textContent = "Could not open this PDF.";
  }
});
