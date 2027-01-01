import { describe, expect, it } from "vitest";
import { applyFormat } from "../src/editor/formatting.js";

function run(name, doc, from = 0, to = doc.length) {
  const { changes } = applyFormat(name, doc, from, to);
  return doc.slice(0, changes.from) + changes.insert + doc.slice(changes.to);
}

describe("applyFormat", () => {
  it("adds and removes bold", () => {
    expect(run("bold", "word")).toBe("**word**");
    expect(run("bold", "**word**", 2, 6)).toBe("word");
    expect(run("bold", "**word**")).toBe("word");
  });

  it("does not mistake bold for italic", () => {
    expect(run("italic", "**word**", 2, 6)).toBe("***word***");
  });

  it("toggles a list over several lines", () => {
    expect(run("bullet", "a\nb")).toBe("- a\n- b");
    expect(run("bullet", "- a\n- b")).toBe("a\nb");
  });

  it("switches from bullets to numbers", () => {
    expect(run("numbered", "- a\n- b")).toBe("1. a\n2. b");
  });

  it("works when the document starts with a blank line", () => {
    expect(run("quote", "\ntext", 0, 0)).toBe("> \ntext");
  });

  it("selects the address of a new link", () => {
    const { selection } = applyFormat("link", "site", 0, 4);
    expect(selection).toEqual({ anchor: 7, head: 15 });
  });

  it("keeps selected text when adding a table", () => {
    expect(run("table", "keep")).toContain("keep\n\n| Column A");
  });

  it("rejects unknown formats", () => {
    expect(() => applyFormat("nope", "", 0, 0)).toThrow("Unknown format");
  });
});
