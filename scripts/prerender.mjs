// Runs after `vite build` and `vite build --ssr src/prerender.tsx`.
// Writes each public page as its own static HTML file (dist/public/<path>/index.html)
// with its content, title, description and canonical URL baked in.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const SITE = "https://guru2u.com";
const dist = resolve("dist/public");
const ssrDir = resolve("dist-ssr");

const pages = [
  {
    path: "/",
    title: "Guru 2 u: know who you're dealing with",
    description:
      "Read anyone from their face, palm, voice or birth date. Get a 1–100% judgment, how things will go between you, and what to do next. In 21 languages.",
  },
  {
    path: "/privacy",
    title: "Privacy Policy · Guru 2 u",
    description: "How Guru 2 u collects, uses and protects your data.",
  },
  {
    path: "/delete-account",
    title: "Delete your account · Guru 2 u",
    description: "How to delete your Guru 2 u account and the data stored with it.",
  },
];

const shell = readFileSync(join(dist, "index.html"), "utf8");

const { render } = await import(pathToFileURL(join(ssrDir, "prerender.js")).href);

const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
function setTag(html, re, replacement) {
  if (!re.test(html)) throw new Error(`prerender: pattern not found in index.html: ${re}`);
  return html.replace(re, replacement);
}

for (const page of pages) {
  const url = SITE + page.path;
  let html = shell;
  html = setTag(html, /<title>[^<]*<\/title>/, `<title>${esc(page.title)}</title>`);
  html = setTag(html, /<meta name="description" content="[^"]*"\s*\/?>/, `<meta name="description" content="${esc(page.description)}" />`);
  html = setTag(html, /<link rel="canonical" href="[^"]*"\s*\/?>/, `<link rel="canonical" href="${url}" />`);
  html = setTag(html, /<meta property="og:url" content="[^"]*"\s*\/?>/, `<meta property="og:url" content="${url}" />`);
  html = setTag(html, /<meta property="og:title" content="[^"]*"\s*\/?>/, `<meta property="og:title" content="${esc(page.title)}" />`);
  html = setTag(html, /<meta property="og:description" content="[^"]*"\s*\/?>/, `<meta property="og:description" content="${esc(page.description)}" />`);
  html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${render(page.path)}</div>`);
  const out = page.path === "/" ? join(dist, "index.html") : join(dist, page.path.slice(1), "index.html");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  console.log(`prerendered ${page.path} -> ${out.replace(dist, "dist/public")}`);
}

rmSync(ssrDir, { recursive: true, force: true });
