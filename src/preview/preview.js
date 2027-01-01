import { renderMarkdown } from "./render.js";

const DELAY_MS = 120;

export function createPreview(element, onError) {
  let timer;

  const render = (text) => {
    try {
      element.innerHTML = renderMarkdown(text);
    } catch (error) {
      onError(`The preview could not be updated. ${error.message}`);
    }
  };

  return {
    render,
    schedule(text) {
      clearTimeout(timer);
      timer = setTimeout(() => render(text), DELAY_MS);
    },
    cancel: () => clearTimeout(timer),
  };
}
