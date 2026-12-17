import test from "node:test";
import assert from "node:assert/strict";
import { toMarkdown } from "./markdown.ts";

test("exports a title and numbered PDF pages", () => {
  const result = toMarkdown("First line\ncontinues.\n\nSecond page.", "Research_Report.pdf");

  assert.match(result, /^# Research\\_Report\n/);
  assert.match(result, /## Page 1\n\nFirst line continues\./);
  assert.match(result, /## Page 2\n\nSecond page\./);
});

test("recognizes common headings and continuous lists", () => {
  const result = toMarkdown(
    "Abstract\nA summary.\n• first item\n• second item\n1. step one\n2. step two\nConclusion\nDone.",
    "sample.pdf",
  );

  assert.match(result, /### Abstract\n\nA summary\./);
  assert.match(result, /- first item\n- second item\n1\. step one\n2\. step two/);
  assert.match(result, /### Conclusion\n\nDone\./);
});

test("escapes characters that could change extracted text formatting", () => {
  const result = toMarkdown("*value* is [important]", "notes.pdf");

  assert.match(result, /\\\*value\\\* is \\\[important\\\]/);
});
