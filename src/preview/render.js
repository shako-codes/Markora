import { Marked } from "marked";
import DOMPurify from "dompurify";
import hljs from "highlight.js/lib/common";

const ESCAPES = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value) {
  return value.replace(/[&<>"']/g, (char) => ESCAPES[char]);
}

const marked = new Marked({
  gfm: true,
  renderer: {
    code({ text, lang }) {
      const language = (lang ?? "").trim().split(/\s+/)[0];
      const known = language && hljs.getLanguage(language);
      const body = known
        ? hljs.highlight(text, { language, ignoreIllegals: true }).value
        : escapeHtml(text);
      const className = known
        ? `hljs language-${escapeHtml(language)}`
        : "hljs";
      return `<pre><code class="${className}">${body}\n</code></pre>\n`;
    },
  },
});

DOMPurify.addHook("afterSanitizeAttributes", (node) => {
  if (
    node.tagName === "A" &&
    /^https?:/i.test(node.getAttribute("href") ?? "")
  ) {
    node.setAttribute("target", "_blank");
    node.setAttribute("rel", "noopener noreferrer");
  }

  if (node.tagName === "INPUT") {
    if (node.getAttribute("type") !== "checkbox") {
      node.remove();
      return;
    }
    const done = node.hasAttribute("checked");
    node.setAttribute("disabled", "");
    node.setAttribute("aria-label", done ? "Completed task" : "Open task");
  }
});

export function renderMarkdown(source) {
  if (typeof source !== "string") {
    throw new TypeError("Markdown source must be a string.");
  }

  return DOMPurify.sanitize(marked.parse(source), {
    USE_PROFILES: { html: true },
    FORBID_TAGS: ["style", "form", "button", "textarea", "select"],
    FORBID_ATTR: ["style", "id", "name"],
  });
}
