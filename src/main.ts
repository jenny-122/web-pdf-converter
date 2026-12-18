import "web-project-toolkit/appearance.css";
import "web-project-toolkit/layout.css";
import "./style.css";
import { mountAppearanceSettings } from "web-project-toolkit/settings";
import { extractPdfText, loadPdf } from "./pdf";
import { toMarkdown } from "./markdown";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("app element not found");
}

app.innerHTML = `
  <section class="converter">
    <header class="toolkit-header">
      <div id="appearance-settings" class="toolkit-header__controls"></div>

      <div class="toolkit-header__heading">
        <h1>Web PDF Converter</h1>
        <p class="toolkit-header__subtitle">Extract text or basic Markdown from text-based PDF files.</p>
      </div>
    </header>

    <div class="converter-content">
    <div class="file-actions">
      <button id="choose-pdf" type="button">
        Choose a PDF
      </button>

      <button id="clear-pdf" type="button" hidden>
        Clear
      </button>

      <button id="download-text" type="button" hidden>
        Download .txt
      </button>

      <button id="download-markdown" type="button" hidden>
        Download .md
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

    <div id="preview-tabs" class="preview-tabs" role="tablist" aria-label="Preview format" hidden>
      <button id="text-preview-tab" type="button" role="tab"
              aria-controls="text-preview" aria-selected="true" tabindex="0">Text</button>
      <button id="markdown-preview-tab" type="button" role="tab"
              aria-controls="markdown-preview" aria-selected="false" tabindex="-1">Markdown</button>
    </div>

    <pre id="text-preview" class="preview" role="tabpanel"
         aria-labelledby="text-preview-tab" hidden></pre>
    <pre id="markdown-preview" class="preview" role="tabpanel"
         aria-labelledby="markdown-preview-tab" hidden></pre>
    </div>
  </section>
`;

const appearanceHost = document.querySelector<HTMLElement>("#appearance-settings");
const fileInput = document.querySelector<HTMLInputElement>("#pdf-file");
const chooseButton =
  document.querySelector<HTMLButtonElement>("#choose-pdf");
const clearButton =
  document.querySelector<HTMLButtonElement>("#clear-pdf");
const downloadButton =
  document.querySelector<HTMLButtonElement>("#download-text");
const markdownButton =
  document.querySelector<HTMLButtonElement>("#download-markdown");
const status = document.querySelector<HTMLElement>("#pdf-status");
const preview = document.querySelector<HTMLElement>("#text-preview");
const markdownPreview = document.querySelector<HTMLElement>("#markdown-preview");
const previewTabs = document.querySelector<HTMLElement>("#preview-tabs");
const textTab = document.querySelector<HTMLButtonElement>("#text-preview-tab");
const markdownTab = document.querySelector<HTMLButtonElement>("#markdown-preview-tab");

if (
  !appearanceHost ||
  !fileInput ||
  !chooseButton ||
  !clearButton ||
  !downloadButton ||
  !markdownButton ||
  !status ||
  !preview ||
  !markdownPreview ||
  !previewTabs ||
  !textTab ||
  !markdownTab
) {
  throw new Error("converter elements not found");
}

mountAppearanceSettings(appearanceHost, {
  storageKey: "pdf-converter:appearance",
});

let extractedText = "";
let extractedMarkdown = "";
let downloadName = "";
let sourceFileName = "";
let extractionId = 0;

function selectPreview(mode: "text" | "markdown") {
  if (!textTab || !markdownTab || !preview || !markdownPreview) {
    throw new Error("preview elements not found");
  }

  const showText = mode === "text";
  textTab.setAttribute("aria-selected", String(showText));
  markdownTab.setAttribute("aria-selected", String(!showText));
  textTab.tabIndex = showText ? 0 : -1;
  markdownTab.tabIndex = showText ? -1 : 0;
  preview.hidden = !showText;
  markdownPreview.hidden = showText;
}

textTab.addEventListener("click", () => selectPreview("text"));
markdownTab.addEventListener("click", () => selectPreview("markdown"));

for (const tab of [textTab, markdownTab]) {
  tab.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();

    const mode = tab === textTab ? "markdown" : "text";
    const next = event.key === "Home" ? "text" :
      event.key === "End" ? "markdown" : mode;

    selectPreview(next);
    (next === "text" ? textTab : markdownTab).focus();
  });
}

function previewContent(content: string) {
  const limit = 8000;
  return content.length > limit
    ? `${content.slice(0, limit)}\n\n[preview truncated]`
    : content;
}

chooseButton.addEventListener("click", () => {
  fileInput.value = "";
  fileInput.click();
});

clearButton.addEventListener("click", () => {
  extractionId++;
  fileInput.value = "";
  extractedText = "";
  extractedMarkdown = "";
  downloadName = "";
  sourceFileName = "";

  chooseButton.textContent = "Choose a PDF";
  clearButton.hidden = true;
  downloadButton.hidden = true;
  markdownButton.hidden = true;

  status.textContent = "No PDF selected.";

  preview.textContent = "";
  markdownPreview.textContent = "";
  preview.hidden = true;
  markdownPreview.hidden = true;
  previewTabs.hidden = true;
});

async function saveOutput(content: string, name: string, mimeType: string) {
  const output = new File([content], name, { type: mimeType });

  const useShareSheet =
    window.matchMedia("(pointer: coarse)").matches &&
    navigator.canShare?.({ files: [output] });

  if (useShareSheet) {
    try {
      await navigator.share({ files: [output] });
      return;
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error(error);
    }
  }

  const url = URL.createObjectURL(output);
  const link = document.createElement("a");

  link.href = url;
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

downloadButton.addEventListener("click", async () => {
  if (!extractedText) return;
  await saveOutput(extractedText, downloadName, "text/plain;charset=utf-8");
});

markdownButton.addEventListener("click", async () => {
  if (!extractedText || !sourceFileName) return;

  const name = sourceFileName.replace(/\.pdf$/i, "") + ".md";
  await saveOutput(extractedMarkdown, name, "text/markdown;charset=utf-8");
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files?.[0];

  if (!file) {
    return;
  }

  const currentExtraction = ++extractionId;
  extractedText = "";
  extractedMarkdown = "";
  downloadName = "";
  sourceFileName = "";
  downloadButton.hidden = true;
  markdownButton.hidden = true;
  clearButton.hidden = true;
  chooseButton.textContent = "Choose a PDF";

  preview.hidden = true;
  markdownPreview.hidden = true;
  previewTabs.hidden = true;
  preview.textContent = "";
  markdownPreview.textContent = "";

  status.textContent = `Loading ${file.name}...`;

  try {
    const pdf = await loadPdf(file);

    try {
      if (currentExtraction !== extractionId) return;

      const pageLabel = pdf.numPages === 1 ? "page" : "pages";

      status.textContent =
        `Extracting text from ${pdf.numPages} ${pageLabel}...`;

      const text = await extractPdfText(pdf);

      if (currentExtraction !== extractionId) return;

      if (!text.trim()) {
        status.textContent = `${file.name}\nNo selectable text found.`;
        return;
      }

      status.textContent =
        `${file.name}\n${pdf.numPages} ${pageLabel} · Text extracted`;

      extractedText = text;
      extractedMarkdown = toMarkdown(text, file.name);
      sourceFileName = file.name;
      downloadName = file.name.replace(/\.pdf$/i, "") + ".txt";

      preview.textContent = previewContent(extractedText);
      markdownPreview.textContent = previewContent(extractedMarkdown);
      previewTabs.hidden = false;
      selectPreview("text");
      downloadButton.hidden = false;
      markdownButton.hidden = false;

      chooseButton.textContent = "Change PDF";
      clearButton.hidden = false;
    } finally {
      await pdf.loadingTask.destroy();
    }
  } catch (error) {
    console.error(error);
    if (currentExtraction === extractionId) {
      status.textContent = "Could not process this PDF.";
    }
  }
});
