import { EditorView } from "@codemirror/view";
import { HighlightStyle, syntaxHighlighting } from "@codemirror/language";
import { tags } from "@lezer/highlight";

const layout = EditorView.theme({
  "&": {
    height: "100%",
    color: "var(--ink)",
    backgroundColor: "var(--sheet)",
    fontSize: "1.0625rem",
  },
  "&.cm-focused": {
    outline: "3px solid var(--accent)",
    outlineOffset: "-3px",
  },
  ".cm-scroller": {
    fontFamily: "var(--font-mono)",
    lineHeight: "1.6",
    overflowX: "hidden",
    scrollbarGutter: "stable",
  },
  ".cm-content": {
    padding: "var(--edge) 0",
    caretColor: "var(--accent)",
  },
  ".cm-line": {
    padding: "0 var(--edge)",
    overflowWrap: "anywhere",
  },
});

const highlight = HighlightStyle.define([
  { tag: tags.heading, color: "var(--accent)", fontWeight: "700" },
  { tag: tags.strong, fontWeight: "700" },
  { tag: tags.emphasis, textDecoration: "underline dotted" },
  { tag: tags.strikethrough, textDecoration: "line-through" },
  { tag: [tags.link, tags.url], color: "var(--accent)" },
  { tag: [tags.quote, tags.monospace], color: "var(--ink)" },
  {
    tag: [
      tags.processingInstruction,
      tags.meta,
      tags.contentSeparator,
      tags.labelName,
    ],
    color: "var(--gray)",
  },
]);

export const markoraTheme = [layout, syntaxHighlighting(highlight)];
