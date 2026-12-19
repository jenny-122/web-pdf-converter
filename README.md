# web-pdf-converter

A browser-based tool for extracting text from PDFs and converting it to basic Markdown.

## live demo

[Try Web PDF Converter now](https://jenny-122.github.io/web-pdf-converter/)

## features

- extract text from a PDF
- preview the extracted text and Markdown
- download either format (`.txt` or `.md`)
- customize the appearance

PDFs are processed locally in the browser without uploading the files to a server.

## dependencies

- TypeScript
- Vite
- PDF.js
- [web-project-toolkit](https://github.com/jenny-122/web-project-toolkit)

## local development

```bash
npm install
npm run dev
```

## limitations

The converter works with text-based PDFs. Scanned PDFs require OCR, and complex formatting may not be preserved when converting to Markdown.
