export function createViewToggle(root) {
  const workspace = root.querySelector(".workspace");
  const buttons = [...root.querySelectorAll("button[data-view]")];

  const setView = (view) => {
    workspace.dataset.view = view;
    for (const button of buttons) {
      button.setAttribute("aria-pressed", String(button.dataset.view === view));
    }
  };

  for (const button of buttons) {
    button.addEventListener("click", () => setView(button.dataset.view));
  }

  return { setView };
}
