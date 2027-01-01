import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { applyFormat } from "./formatting.js";
import { markoraTheme } from "./theme.js";
import { FORMAT_SHORTCUTS } from "../ui/shortcuts.js";

function formatView(view, name) {
  const { from, to } = view.state.selection.main;
  const result = applyFormat(name, view.state.doc.toString(), from, to);
  view.dispatch({
    changes: result.changes,
    selection: result.selection,
    scrollIntoView: true,
    userEvent: "input.format",
  });
  view.focus();
  return true;
}

const formattingKeys = Object.entries(FORMAT_SHORTCUTS).map(([key, name]) => ({
  key,
  run: (view) => formatView(view, name),
  preventDefault: true,
}));

export function createEditor({ parent, text, onChange }) {
  const createState = (doc) =>
    EditorState.create({
      doc,
      extensions: [
        history(),
        // Our keys come first so they win over the defaults.
        keymap.of([...formattingKeys, ...defaultKeymap, ...historyKeymap]),
        markdown({ base: markdownLanguage }),
        markoraTheme,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({
          "aria-label": "Markdown source",
          spellcheck: "true",
        }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) onChange(update.state.doc.toString());
        }),
      ],
    });

  const view = new EditorView({ state: createState(text), parent });

  return {
    getText: () => view.state.doc.toString(),
    // A fresh state also clears undo history from the previous document.
    setText: (next) => view.setState(createState(next)),
    format: (name) => formatView(view, name),
    focus: () => view.focus(),
  };
}
