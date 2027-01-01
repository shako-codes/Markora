const WRAPPERS = {
  bold: { marker: "**", placeholder: "bold text" },
  italic: { marker: "*", placeholder: "italic text" },
  strike: { marker: "~~", placeholder: "struck text" },
  code: { marker: "`", placeholder: "code" },
};

const LINE_FORMATS = {
  heading1: { match: /^# /, strip: /^#{1,6} /, prefix: () => "# " },
  heading2: { match: /^## /, strip: /^#{1,6} /, prefix: () => "## " },
  heading3: { match: /^### /, strip: /^#{1,6} /, prefix: () => "### " },
  bullet: {
    match: /^- (?!\[[ xX]\] )/,
    strip: /^(- \[[ xX]\] |- |\d+\. )/,
    prefix: () => "- ",
  },
  numbered: {
    match: /^\d+\. /,
    strip: /^(- \[[ xX]\] |- |\d+\. )/,
    prefix: (i) => `${i + 1}. `,
  },
  task: {
    match: /^- \[[ xX]\] /,
    strip: /^(- \[[ xX]\] |- |\d+\. )/,
    prefix: () => "- [ ] ",
  },
  quote: { match: /^> /, strip: null, prefix: () => "> " },
};

const TABLE = "| Column A | Column B |\n| --- | --- |\n| Value | Value |";

/** Counts how many times `char` repeats, walking from `start` in `step` direction. */
function runLength(text, start, step, char) {
  let count = 0;
  for (let i = start; text[i] === char; i += step) count += 1;
  return count;
}

/** A lone "*" means italic only when the run is odd, so "**" is left alone. */
function hasMarker(marker, before, after) {
  const run = Math.min(before, after);
  return marker === "*" ? run % 2 === 1 : run >= marker.length;
}

function toggleWrap(doc, from, to, { marker, placeholder }) {
  const size = marker.length;
  const char = marker[0];
  const selected = doc.slice(from, to);

  const outside = hasMarker(
    marker,
    runLength(doc, from - 1, -1, char),
    runLength(doc, to, 1, char),
  );

  if (outside) {
    return {
      changes: { from: from - size, to: to + size, insert: selected },
      selection: { anchor: from - size, head: to - size },
    };
  }

  const inside =
    selected.length >= size * 2 &&
    hasMarker(
      marker,
      runLength(selected, 0, 1, char),
      runLength(selected, selected.length - 1, -1, char),
    );

  if (inside) {
    const inner = selected.slice(size, -size);
    return {
      changes: { from, to, insert: inner },
      selection: { anchor: from, head: from + inner.length },
    };
  }

  const text = selected || placeholder;
  return {
    changes: { from, to, insert: `${marker}${text}${marker}` },
    selection: { anchor: from + size, head: from + size + text.length },
  };
}

function toggleLines(doc, from, to, format) {
  const start = from === 0 ? 0 : doc.lastIndexOf("\n", from - 1) + 1;
  const lastPosition = to > from && doc[to - 1] === "\n" ? to - 1 : to;
  const newline = doc.indexOf("\n", lastPosition);
  const end = newline === -1 ? doc.length : newline;

  const lines = doc.slice(start, end).split("\n");
  const filled = lines.filter((line) => line.trim() !== "");
  const remove =
    filled.length > 0 && filled.every((line) => format.match.test(line));

  let index = 0;
  const result = lines
    .map((line) => {
      if (lines.length > 1 && line.trim() === "") return line;
      if (remove) return line.replace(format.match, "");
      const bare = format.strip ? line.replace(format.strip, "") : line;
      const next = format.prefix(index) + bare;
      index += 1;
      return next;
    })
    .join("\n");

  const head = start + result.length;
  return {
    changes: { from: start, to: end, insert: result },
    selection: { anchor: from === to ? head : start, head },
  };
}

function insertLink(doc, from, to, isImage) {
  const selected = doc.slice(from, to);
  const isUrl = /^https?:\/\/\S+$/.test(selected);
  const fallback = isImage ? "image description" : "link text";
  const text = isUrl || !selected ? fallback : selected;
  const url = isUrl ? selected : "https://";
  const opening = isImage ? "![" : "[";
  const insert = `${opening}${text}](${url})`;

  const textStart = from + opening.length;
  const urlStart = textStart + text.length + 2;
  const selection = isUrl
    ? { anchor: textStart, head: textStart + text.length }
    : { anchor: urlStart, head: urlStart + url.length };

  return { changes: { from, to, insert }, selection };
}

function insertBlock(doc, from, to, body, selectStart, selectLength) {
  const before = doc.slice(0, from);
  const after = doc.slice(to);

  let lead = "";
  if (before && !before.endsWith("\n\n"))
    lead = before.endsWith("\n") ? "\n" : "\n\n";

  let trail = "";
  if (!after) trail = "\n";
  else if (!after.startsWith("\n\n"))
    trail = after.startsWith("\n") ? "\n" : "\n\n";

  const anchor = from + lead.length + selectStart;
  return {
    changes: { from, to, insert: `${lead}${body}${trail}` },
    selection: { anchor, head: anchor + selectLength },
  };
}

/**
 * Returns the change and new selection for a formatting command.
 * Pure function: it never touches the editor.
 */
export function applyFormat(name, doc, from, to) {
  if (Object.hasOwn(WRAPPERS, name))
    return toggleWrap(doc, from, to, WRAPPERS[name]);
  if (Object.hasOwn(LINE_FORMATS, name))
    return toggleLines(doc, from, to, LINE_FORMATS[name]);

  if (name === "link" || name === "image")
    return insertLink(doc, from, to, name === "image");

  if (name === "codeblock") {
    const code = doc.slice(from, to) || "code";
    const fence = code.includes("```") ? "````" : "```";
    const opening = `${fence}js\n`;
    return insertBlock(
      doc,
      from,
      to,
      `${opening}${code}\n${fence}`,
      opening.length,
      code.length,
    );
  }

  // Tables and dividers go after the selection so no text is lost.
  if (name === "table")
    return insertBlock(doc, to, to, TABLE, 2, "Column A".length);
  if (name === "rule") return insertBlock(doc, to, to, "---", 3, 0);

  throw new Error(`Unknown format: ${name}`);
}
