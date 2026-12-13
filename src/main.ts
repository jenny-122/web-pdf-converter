import "./style.css";

const app = document.querySelector<HTMLElement>("#app");

if (!app) {
  throw new Error("app element not found");
}

app.innerHTML = `
  <section class="converter">
    <h1>Web PDF Converter</h1>
    <p>Convert text-based PDF files to plain text or Markdown.</p>
  </section>
`;
