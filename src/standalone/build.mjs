// Bundles the planner into ONE self-contained index.html at the repo root:
// React + app JS + Tailwind CSS inlined. Fonts load from Google Fonts
// when online and fall back to system fonts offline.
//
// Usage (from src/):  bun install && bun standalone/build.mjs
//
// It stages the original client source next to the localStorage api shim
// in this folder, so App.tsx runs unchanged with browser storage instead
// of the Muse server actions.
import tailwind from "bun-plugin-tailwind";
import { copyFileSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const stage = join(here, ".stage");
rmSync(stage, { recursive: true, force: true });
mkdirSync(stage, { recursive: true });
copyFileSync(join(here, "..", "client", "src", "App.tsx"), join(stage, "App.tsx"));
copyFileSync(join(here, "..", "client", "src", "theme.css"), join(stage, "theme.css"));
copyFileSync(join(here, "api.ts"), join(stage, "api.ts"));
copyFileSync(join(here, "main.tsx"), join(stage, "main.tsx"));

const result = await Bun.build({
  entrypoints: [join(stage, "main.tsx")],
  outdir: join(stage, "out"),
  minify: true,
  target: "browser",
  define: { "process.env.NODE_ENV": '"production"' },
  plugins: [tailwind],
});

if (!result.success) {
  for (const log of result.logs) console.error(log);
  process.exit(1);
}

let js = "";
let css = "";
for (const output of result.outputs) {
  const text = await output.text();
  if (output.path.endsWith(".js")) js += text;
  if (output.path.endsWith(".css")) css += text;
}
if (!js || !css) {
  console.error("missing js or css output", result.outputs.map((o) => o.path));
  process.exit(1);
}

// Guard against breaking out of the inline <script>/<style> tags.
js = js.replaceAll("</script", "<\\/script");
css = css.replaceAll("</style", "<\\/style");

const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />
    <meta name="color-scheme" content="light" />
    <meta name="description" content="2027 Planner V2 — a bilingual Arabic/English life planner: today, goals, calendar, money, health, content, vision and review. Runs fully in your browser; data is saved in localStorage." />
    <link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Crect width='100' height='100' rx='24' fill='%231d2a3d'/%3E%3Ctext x='50' y='68' font-size='52' font-weight='bold' text-anchor='middle' fill='%23ff6b4a' font-family='sans-serif'%3E27%3C/text%3E%3C/svg%3E" />
    <title>2027 Planner V2 — مخطط 2027</title>
    <!--
      2027 Planner V2 — single-file standalone build.
      By @whosherehd (https://x.com/whosherehd). MIT licensed — see README.md.
      Everything (React, app code, styles) is inlined below. Your data is
      stored only in this browser's localStorage under "planner-2027-v2-doc".
      Source: src/client/src/App.tsx in the repository.
    -->
    <style>${css}</style>
  </head>
  <body>
    <div id="root"></div>
    <noscript>This planner needs JavaScript enabled. / يحتاج هذا المخطط إلى تفعيل JavaScript.</noscript>
    <script>${js}</script>
  </body>
</html>
`;

const outPath = join(here, "..", "..", "index.html");
writeFileSync(outPath, html);
rmSync(stage, { recursive: true, force: true });
console.log(`wrote ${outPath} (${html.length} bytes; js ${js.length}, css ${css.length})`);
