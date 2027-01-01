export function createMessenger(element) {
  return {
    info(text) {
      element.textContent = text;
      element.classList.remove("is-error");
    },
    error(text) {
      element.textContent = `Error: ${text}`;
      element.classList.add("is-error");
    },
  };
}
