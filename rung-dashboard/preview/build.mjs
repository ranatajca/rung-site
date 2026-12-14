// Bundles preview/main.tsx and inlines it into preview.html (one file, no build step for the reviewer).
import { build } from "esbuild";
import { readFileSync, writeFileSync } from "node:fs";

const out = await build({
  entryPoints: ["preview/main.tsx"],
  bundle: true,
  minify: true,
  format: "iife",
  jsx: "automatic",
  target: "es2020",
  write: false,
  define: { "process.env.NODE_ENV": '"production"' },
});
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
const tpl = readFileSync("preview/template.html", "utf8");
writeFileSync("preview.html", tpl.replace("/*BUNDLE*/", () => js));
console.log("preview.html", Math.round(js.length / 1024), "KB");
