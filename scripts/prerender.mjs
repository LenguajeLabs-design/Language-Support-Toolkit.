// Writes the finished home page into dist/index.html, so search engines and other readers
// that don't run JavaScript get the real text. The app replaces it as soon as it starts.
import { readFile, rm, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";

// The app reads the address while it renders; this stands in for a visit to the home page.
globalThis.window = { location: { hash: "" } };
const { default: App } = await import("../.prerender/App.js");
const page = new URL("../dist/index.html", import.meta.url);
const template = await readFile(page, "utf8");
const root = '<div id="root"></div>';
if (!template.includes(root)) throw new Error("index.html has no empty #root to fill");
const html = renderToString(createElement(App));
if (!html.includes("<h1")) throw new Error("The prerendered page has no heading");
await writeFile(page, template.replace(root, () => `<div id="root">${html}</div>`));
await rm(new URL("../.prerender", import.meta.url), { recursive: true });
console.log("Prerendered the home page.");
