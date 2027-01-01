import { describe, expect, it } from "vitest";
import {
  MAX_BYTES,
  baseName,
  buildHtmlDocument,
  readMarkdownFile,
  validateFile,
} from "../src/files/files.js";
import { loadDraft, saveDraft } from "../src/files/storage.js";

const fakeFile = (name, text, size = text.length) => ({
  name,
  size,
  text: async () => text,
});

describe("files", () => {
  it("validates type and size", () => {
    expect(validateFile(fakeFile("a.md", ""))).toBe("");
    expect(validateFile(fakeFile("a.png", ""))).toContain("Choose");
    expect(validateFile(fakeFile("a.md", "", MAX_BYTES + 1))).toContain("2 MB");
  });

  it("normalizes line endings", async () => {
    await expect(readMarkdownFile(fakeFile("a.md", "a\r\nb"))).resolves.toBe(
      "a\nb",
    );
  });

  it("rejects binary content", async () => {
    await expect(readMarkdownFile(fakeFile("a.md", "a\u0000"))).rejects.toThrow(
      "binary",
    );
  });

  it("makes safe file names", () => {
    expect(baseName("my/notes.md")).toBe("my-notes");
    expect(baseName(".md")).toBe("untitled");
  });

  it("escapes the exported title", () => {
    expect(buildHtmlDocument("<x>", "")).toContain("<title>&lt;x&gt;</title>");
  });
});

describe("draft storage", () => {
  it("saves and loads a draft", () => {
    const data = new Map();
    const storage = {
      getItem: (key) => data.get(key) ?? null,
      setItem: (key, value) => data.set(key, value),
    };

    const draft = { text: "hi", name: "note", dirty: true };
    expect(saveDraft(draft, storage)).toBe(true);
    expect(loadDraft(storage)).toEqual(draft);
  });

  it("handles blocked storage", () => {
    const storage = {
      getItem: () => {
        throw new Error("blocked");
      },
      setItem: () => {
        throw new Error("blocked");
      },
    };

    expect(loadDraft(storage)).toBeNull();
    expect(saveDraft({ text: "", name: "a" }, storage)).toBe(false);
  });
});
