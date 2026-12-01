import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";
import { generateVictoriaPlan } from "./build-victoria-plan.mjs";

const repoRoot = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(repoRoot, "dist");
const victoriaDir = join(repoRoot, "victoria-prep");
const victoriaDist = join(distDir, "victoria-prep");

const staticFiles = ["index.html", "styles.css", "site.webmanifest"];

async function copyStaticFiles() {
  await rm(distDir, { recursive: true, force: true });
  await mkdir(distDir, { recursive: true });

  await Promise.all(
    staticFiles.map((fileName) => copyFile(join(repoRoot, fileName), join(distDir, fileName))),
  );

  // GitHub Pages should serve files as-is instead of running them through Jekyll.
  await writeFile(join(distDir, ".nojekyll"), "");

  // The app is hash-routed, but a 404 fallback makes accidental deep links friendlier.
  await copyFile(join(repoRoot, "index.html"), join(distDir, "404.html"));
}

async function bundleJS() {
  await build({
    entryPoints: [join(repoRoot, "app.js")],
    bundle: true,
    format: "esm",
    outfile: join(distDir, "app.js"),
    platform: "browser",
  });
}

// Victoria 70.3 prep lives at /victoria-prep/ as its own app until it replaces the root.
async function buildVictoria() {
  const { warnings } = await generateVictoriaPlan({ write: true });
  warnings.forEach((w) => console.warn(`[victoria-plan] ${w}`));
  await mkdir(victoriaDist, { recursive: true });
  await Promise.all(
    ["index.html", "styles.css"].map((f) => copyFile(join(victoriaDir, f), join(victoriaDist, f))),
  );
  await build({
    entryPoints: [join(victoriaDir, "app.js")],
    bundle: true,
    format: "esm",
    outfile: join(victoriaDist, "app.js"),
    platform: "browser",
  });
}

await copyStaticFiles();
await bundleJS();
await buildVictoria();

console.log("Built static site into dist/");