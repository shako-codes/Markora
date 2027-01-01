/** "Mod" is Command on macOS and Ctrl elsewhere. */
export const FORMAT_SHORTCUTS = {
  "Mod-b": "bold",
  "Mod-i": "italic",
  "Mod-Shift-x": "strike",
  "Mod-e": "code",
  "Mod-k": "link",
  "Mod-Alt-1": "heading1",
  "Mod-Alt-2": "heading2",
  "Mod-Alt-3": "heading3",
  "Mod-Shift-7": "numbered",
  "Mod-Shift-8": "bullet",
  "Mod-Shift-9": "task",
  "Mod-Shift-.": "quote",
};

/** File shortcuts work anywhere on the page. */
export function bindFileShortcuts({ save, exportHtml, open }) {
  window.addEventListener("keydown", (event) => {
    if (!(event.metaKey || event.ctrlKey) || event.altKey) return;

    let action;
    if (event.code === "KeyS") action = event.shiftKey ? exportHtml : save;
    if (event.code === "KeyO" && !event.shiftKey) action = open;
    if (!action) return;

    event.preventDefault();
    if (!event.repeat) action();
  });
}
