import { describe, expect, it } from "vitest";
import { renderMarkdown } from "../src/preview/render.js";

describe("renderMarkdown", () => {
  it("renders common formatting", () => {
    const html = renderMarkdown("# Title\n\n**bold** and ~~gone~~");
    expect(html).toContain("<h1>Title</h1>");
    expect(html).toContain("<strong>bold</strong>");
    expect(html).toContain("<del>gone</del>");
  });

  it("highlights known code languages", () => {
    const html = renderMarkdown("```js\nconst a = 0;\n```");
    expect(html).toContain("hljs-keyword");
  });

  it("escapes code in unknown languages", () => {
    const html = renderMarkdown("```nope\n<b>x</b>\n```");
    expect(html).toContain("&lt;b&gt;");
  });

  it("removes unsafe HTML", () => {
    const html = renderMarkdown(
      '<script>alert(1)</script><img src="x" onerror="alert(1)">\n\n[bad](javascript:alert(1))',
    );
    expect(html).not.toContain("<script");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("javascript:");
  });

  it("protects external links", () => {
    const html = renderMarkdown("[site](https://example.com)");
    expect(html).toContain('rel="noopener noreferrer"');
  });

  it("keeps task checkboxes disabled", () => {
    const html = renderMarkdown("- [x] done");
    expect(html).toContain("disabled");
    expect(html).toContain("Completed task");
  });

  it("rejects input that is not text", () => {
    expect(() => renderMarkdown(null)).toThrow(TypeError);
  });
});
