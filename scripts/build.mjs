import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { generateVictoriaPlan } from "./build-victoria-plan.mjs";
import { makeWidgetPlan } from "./widget-plan.mjs";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(repoRoot, "dist");
const victoriaDir = join(repoRoot, "victoria-prep");
// Permanent archive URL for the fall block: /abid-workouts/fall-2026/.
const fallArchiveDist = join(distDir, "fall-2026");
// Old Victoria URL, kept as a redirect so bookmarks and home-screen links still work.
const victoriaLegacyDist = join(distDir, "victoria-prep");

const bundle = (entry, outDir) =>
  build({
    entryPoints: [entry],
    bundle: true,
    format: "esm",
    outfile: join(outDir, "app.js"),
    platform: "browser",
  });

async function clean() {
  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });
  // GitHub Pages should serve files as-is instead of running them through Jekyll.
  await writeFile(join(distDir, ".nojekyll"), "");
}

// The Victoria 70.3 prep app is the main site at /.
async function buildVictoria() {
  const { data, warnings } = await generateVictoriaPlan({ write: true });
  warnings.forEach((w) => console.warn(`[victoria-plan] ${w}`));
  await Promise.all([
    writeFile(join(distDir, "widget-plan.json"), JSON.stringify(makeWidgetPlan(data))),
    ...["index.html", "styles.css"].map((f) => copyFile(join(victoriaDir, f), join(distDir, f))),
    copyFile(join(repoRoot, "site.webmanifest"), join(distDir, "site.webmanifest")),
    // The app is hash-routed, but a 404 fallback makes accidental deep links friendlier.
    copyFile(join(victoriaDir, "index.html"), join(distDir, "404.html")),
    bundle(join(victoriaDir, "app.js"), distDir),
  ]);
}

// The fall 2026 base block (root index.html/app.js/plan.js), frozen at /fall-2026/.
async function buildFallArchive() {
  await mkdir(fallArchiveDist, { recursive: true });
  await Promise.all([
    ...["index.html", "styles.css", "site.webmanifest"].map((f) =>
      copyFile(join(repoRoot, f), join(fallArchiveDist, f)),
    ),
    bundle(join(repoRoot, "app.js"), fallArchiveDist),
  ]);
}

async function writeVictoriaRedirect() {
  await mkdir(victoriaLegacyDist, { recursive: true });
  await writeFile(
    join(victoriaLegacyDist, "index.html"),
    `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>70.3 Victoria Prep</title>
    <meta http-equiv="refresh" content="0; url=../" />
    <link rel="canonical" href="../" />
    <script>location.replace("../" + location.search + location.hash);</script>
  </head>
  <body><p>Moved to <a href="../">the main site</a>.</p></body>
</html>
`,
  );
}

await clean();
await Promise.all([buildVictoria(), buildFallArchive(), writeVictoriaRedirect()]);

console.log("Built static site into dist/");