import "@fontsource/inconsolata/400.css";
import "@fontsource/inconsolata/700.css";
import "@fontsource/source-serif-4/400.css";
import "@fontsource/source-serif-4/400-italic.css";
import "@fontsource/source-serif-4/700.css";
import "./styles/tokens.css";
import "./styles/base.css";
import "./styles/layout.css";
import "./styles/preview.css";

import welcome from "./content/welcome.md?raw";
import { createEditor } from "./editor/editor.js";
import { createPreview } from "./preview/preview.js";
import { renderMarkdown } from "./preview/render.js";
import {
  MAX_BYTES,
  baseName,
  buildHtmlDocument,
  downloadText,
  readMarkdownFile,
} from "./files/files.js";
import { loadDraft, saveDraft } from "./files/storage.js";
import { bindFileShortcuts } from "./ui/shortcuts.js";
import { bindToolbar } from "./ui/toolbar.js";
import { createViewToggle } from "./ui/viewToggle.js";
import { createMessenger } from "./ui/message.js";

const app = document.querySelector(".app");
const fileInput = document.querySelector("#file-input");
const fileName = document.querySelector("#file-name");

const messages = createMessenger(document.querySelector("#message"));
const preview = createPreview(
  document.querySelector("#preview"),
  messages.error,
);
const view = createViewToggle(app);

const draft = loadDraft() ?? { text: welcome, name: "untitled", dirty: false };
let { name, dirty } = draft;
let storageWorks = true;
let saveTimer;

const editor = createEditor({
  parent: document.querySelector("#editor"),
  text: draft.text,
  onChange(text) {
    dirty = true;
    preview.schedule(text);
    clearTimeout(saveTimer);
    saveTimer = setTimeout(persist, 300);
  },
});

function persist() {
  clearTimeout(saveTimer);
  const saved = saveDraft({ text: editor.getText(), name, dirty });
  if (!saved && storageWorks) {
    messages.error(
      "Autosave is unavailable. Save your file before closing this tab.",
    );
  }
  storageWorks = saved;
}

function showDocument(text, nextName) {
  preview.cancel();
  editor.setText(text);
  name = nextName;
  dirty = false;
  fileName.textContent = `${name}.md`;
  preview.render(text);
  persist();
}

function canDiscard() {
  return (
    !dirty ||
    window.confirm("Discard changes that you have not saved to a file?")
  );
}

const actions = {
  new() {
    if (!canDiscard()) return;
    showDocument("", "untitled");
    view.setView("write");
    editor.focus();
    messages.info("Started a new document.");
  },
  open() {
    fileInput.click();
  },
  save() {
    downloadText(`${name}.md`, editor.getText(), "text/markdown");
    dirty = false;
    persist();
    messages.info(`Download started: ${name}.md`);
  },
  export() {
    try {
      const html = buildHtmlDocument(name, renderMarkdown(editor.getText()));
      downloadText(`${name}.html`, html, "text/html");
      messages.info(`Download started: ${name}.html`);
    } catch (error) {
      messages.error(`Export failed. ${error.message}`);
    }
  },
};

fileInput.addEventListener("change", async () => {
  const [file] = fileInput.files;
  // Reset so the same file can be chosen again.
  fileInput.value = "";
  if (!file) return;

  try {
    const text = await readMarkdownFile(file);
    if (!canDiscard()) return;
    showDocument(text, baseName(file.name));
    messages.info(`Opened ${file.name}`);
  } catch (error) {
    messages.error(error.message);
  }
});

bindToolbar(app, {
  onAction: (action) => actions[action]?.(),
  onFormat(format) {
    view.setView("write");
    editor.format(format);
  },
});

bindFileShortcuts({
  save: actions.save,
  exportHtml: actions.export,
  open: actions.open,
});

window.addEventListener("pagehide", persist);
window.addEventListener("beforeunload", (event) => {
  if (dirty && !storageWorks) event.preventDefault();
});

fileName.textContent = `${name}.md`;
preview.render(draft.text);
messages.info(
  `Your draft autosaves in this browser. Files can be up to ${MAX_BYTES / 1024 / 1024} MB.`,
);
