export function bindToolbar(root, { onAction, onFormat }) {
  root.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (!button) return;

    if (button.dataset.action) onAction(button.dataset.action);
    if (button.dataset.format) onFormat(button.dataset.format);
  });
}
