import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { build } from "esbuild";
import { blockConfig } from "../victoria-prep/config.js";

const root = dirname(dirname(fileURLToPath(import.meta.url)));

export async function buildWidget() {
  const { outputFiles } = await build({
    entryPoints: [join(root, "widgets", "scriptable.js")],
    bundle: true, write: false, format: "esm", charset: "utf8", target: "safari16",
    define: {
      SITE_USER: JSON.stringify(blockConfig.userId),
      SITE_BLOCK: JSON.stringify(blockConfig.id),
    },
    banner: { js: "// Victoria | Paste this entire script into Scriptable, then tap Run." },
  });
  return {
    name: "Victoria", icon: { color: "teal", glyph: "bicycle" },
    always_run_in_app: false, share_sheet_inputs: [], script: outputFiles[0].text,
  };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const out = join(root, "dist", "widget");
  const archive = await buildWidget();
  await mkdir(out, { recursive: true });
  await Promise.all([
    writeFile(join(out, "Victoria.js"), archive.script),
    writeFile(join(out, "Victoria-Paste.txt"), archive.script),
    writeFile(join(out, "Victoria.scriptable"), JSON.stringify(archive, null, 2)),
  ]);
  console.log(`Built Victoria-Paste.txt, Victoria.scriptable and Victoria.js in ${out}`);
}
