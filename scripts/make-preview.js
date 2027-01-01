import { mkdir, readFile, writeFile } from "node:fs/promises";
import { Resvg } from "@resvg/resvg-js";

const source = new URL("./preview.svg", import.meta.url);
const outputDir = new URL("../public/", import.meta.url);
const output = new URL("preview.png", outputDir);

try {
  const svg = await readFile(source, "utf8");
  const image = new Resvg(svg, {
    font: { loadSystemFonts: true, defaultFontFamily: "Georgia" },
  }).render();

  await mkdir(outputDir, { recursive: true });
  await writeFile(output, image.asPng());
  console.log("Created public/preview.png");
} catch (error) {
  console.error(`Could not create the preview image: ${error.message}`);
  process.exitCode = 1;
}
