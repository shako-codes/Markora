const KEY = "markora:draft";

export function loadDraft(storage) {
  try {
    const store = storage ?? window.localStorage;
    const draft = JSON.parse(store.getItem(KEY));
    if (typeof draft?.text !== "string" || typeof draft?.name !== "string")
      return null;
    return { text: draft.text, name: draft.name, dirty: Boolean(draft.dirty) };
  } catch {
    return null;
  }
}

export function saveDraft(draft, storage) {
  try {
    const store = storage ?? window.localStorage;
    store.setItem(KEY, JSON.stringify(draft));
    return true;
  } catch {
    return false;
  }
}
