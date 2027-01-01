import { escapeHtml } from "../preview/render.js";

export const MAX_BYTES = 2 * 1024 * 1024;
const EXTENSIONS = [".md", ".markdown", ".mdown", ".txt"];

export function validateFile(file) {
  if (!file) return "No file was selected.";

  const name = file.name.toLowerCase();
  if (!EXTENSIONS.some((extension) => name.endsWith(extension))) {
    return "Choose a .md, .markdown, .mdown or .txt file.";
  }
  if (file.size > MAX_BYTES) return "That file is larger than the 2 MB limit.";
  return "";
}

export async function readMarkdownFile(file) {
  const problem = validateFile(file);
  if (problem) throw new Error(problem);

  const text = await file.text();
  if (text.includes("\u0000")) {
    throw new Error("That file looks like binary data, not text.");
  }
  return text.replace(/\r\n?/g, "\n");
}

export function baseName(fileName) {
  const cleaned = String(fileName ?? "")
    .replace(/\.(md|markdown|mdown|txt|html)$/i, "")
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-")
    .trim();
  return cleaned || "untitled";
}

const EXPORT_CSS = `
body { max-width: 44rem; margin: 0 auto; padding: 2rem 1.25rem; background: #FBF7EF; color: #22223B;
  font: 1.125rem/1.65 'Source Serif 4', Georgia, serif; overflow-wrap: anywhere; hanging-punctuation: first last; }
a, .hljs-keyword, .hljs-title { color: #A23B1E; }
img { max-width: 100%; height: auto; }
pre, code { font-family: Inconsolata, Menlo, Consolas, monospace; font-variant-numeric: slashed-zero; }
pre { white-space: pre-wrap; padding: 1rem; background: #FFFDF8; border: 1px solid #62606A; }
table { width: 100%; table-layout: fixed; border-collapse: collapse; }
th, td { border: 1px solid #62606A; padding: 0.4rem 0.6rem; text-align: left; vertical-align: top; }
blockquote { position: relative; margin: 1em 0; }
blockquote::before { content: '\\201C'; position: absolute; right: 100%; margin-right: 0.1em; color: #A23B1E; font-size: 2em; line-height: 1; }
hr { border: 0; border-top: 1px solid #62606A; }
.hljs-comment { color: #62606A; }
`;

export function buildHtmlDocument(title, bodyHtml) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>${EXPORT_CSS}</style>
</head>
<body>
${bodyHtml}
</body>
</html>
`;
}

export function downloadText(fileName, text, type) {
  const url = URL.createObjectURL(
    new Blob([text], { type: `${type};charset=utf-8` }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
