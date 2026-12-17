const sectionHeading =
  /^(?:\d+(?:\.\d+)*\.?\s+)?(?:abstract|introduction|background|related work|literature review|methods?|methodology|experimental setup|dataset|data|evaluation|results|results and discussion|discussion|limitations|conclusions?|references|acknowledgements?|appendix)\s*:?$/i;

function escapeMarkdown(text: string): string {
  return text
    .replaceAll("\\", "\\\\")
    .replaceAll("`", "\\`")
    .replaceAll("*", "\\*")
    .replaceAll("_", "\\_")
    .replaceAll("[", "\\[")
    .replaceAll("]", "\\]")
    .replace(/^([#>])/, "\\$1");
}

function formatPage(text: string): string {
  const blocks: string[] = [];
  let paragraph: string[] = [];
  let list: string[] = [];

  const flushParagraph = () => {
    if (!paragraph.length) return;
    blocks.push(paragraph.join(" "));
    paragraph = [];
  };

  const flushList = () => {
    if (!list.length) return;
    blocks.push(list.join("\n"));
    list = [];
  };

  for (const rawLine of text.split("\n")) {
    const line = rawLine.trim();

    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    if (sectionHeading.test(line)) {
      flushParagraph();
      flushList();
      blocks.push(`### ${escapeMarkdown(line)}`);
      continue;
    }

    const bullet = line.match(/^[•◦▪●*-]\s+(.+)$/u);
    const numbered = line.match(/^(\d+)[.)]\s+(.+)$/);

    if (bullet || numbered) {
      flushParagraph();
      list.push(
        bullet
          ? `- ${escapeMarkdown(bullet[1])}`
          : `${numbered![1]}. ${escapeMarkdown(numbered![2])}`,
      );
      continue;
    }

    flushList();
    paragraph.push(escapeMarkdown(line));
  }

  flushParagraph();
  flushList();
  return blocks.join("\n\n");
}

export function toMarkdown(text: string, filename: string): string {
  const title = filename.replace(/\.pdf$/i, "") || "Converted PDF";
  const output = [`# ${escapeMarkdown(title)}`];

  text.split("\n\n").forEach((page, index) => {
    const content = formatPage(page);
    if (!content) return;

    output.push(`## Page ${index + 1}`, content);
  });

  return output.join("\n\n") + "\n";
}
