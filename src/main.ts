import "./appearance.css";
import "./style.css";
import { mountAppearanceSettings } from "./settings";
import { extractPdfText, loadPdf } from "./pdf";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("app element not found");
}

app.innerHTML = `
  <section class="converter">
    <header class="converter-header">
      <div>
        <h1>Web PDF Converter</h1>
        <p>Convert text-based PDF files to plain text or Markdown.</p>
      </div>
      <div id="appearance-settings"></div>
    </header>

    <div class="file-actions">
      <button id="choose-pdf" type="button">
        Choose a PDF
      </button>

      <button id="clear-pdf" type="button" hidden>
        Clear
      </button>
    </div>

    <input
      id="pdf-file"
      type="file"
      accept="application/pdf,.pdf"
      hidden
    />

    <p id="pdf-status" class="status" aria-live="polite">
      No PDF selected.
    </p>

    <pre id="text-preview" class="preview" hidden></pre>
  </section>
`;

const appearanceHost = document.querySelector<HTMLElement>("#appearance-settings");
const fileInput = document.querySelector<HTMLInputElement>("#pdf-file");
const chooseButton =
  document.querySelector<HTMLButtonElement>("#choose-pdf");
const clearButton =
  document.querySelector<HTMLButtonElement>("#clear-pdf");
const status = document.querySelector<HTMLElement>("#pdf-status");
const preview = document.querySelector<HTMLElement>("#text-preview");

if (!appearanceHost || !fileInput || !chooseButton || !clearButton || !status || !preview) {
  throw new Error("converter elements not found");
}

mountAppearanceSettings(appearanceHost, {
  storageKey: "pdf-converter:appearance",
});

chooseButton.addEventListener("click", () => {
  fileInput.value = "";
  fileInput.click();
});

clearButton.addEventListener("click", () => {
  fileInput.value = "";

  chooseButton.textContent = "Choose a PDF";
  clearButton.hidden = true;

  status.textContent = "No PDF selected.";

  preview.textContent = "";
  preview.hidden = true;
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];

  if (!file) {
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

      chooseButton.textContent = "Change PDF";
      clearButton.hidden = false;
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch (error) {
    console.error(error);
    status.textContent = "Could not process this PDF.";
  }
});
