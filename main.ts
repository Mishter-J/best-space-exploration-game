import { chmodSync, cpSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

mkdirSync(outputDir, { recursive: true });
for (const entry of readdirSync(outputDir)) {
  rmSync(join(outputDir, entry), { recursive: true, force: true });
}
cpSync(join(root, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
const dossier = buildDossier(root, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 } });
writeFileSync(join(outputDir, "dossier.json"), dossier);

function normalizeOutputTree(dir: string): void {
  for (const entry of readdirSync(dir)) {
    const path = join(dir, entry);
    const stats = lstatSync(path);
    if (stats.isDirectory()) {
      chmodSync(path, 0o755);
      normalizeOutputTree(path);
    } else if (stats.isFile()) {
      chmodSync(path, 0o644);
    }
  }
}

normalizeOutputTree(outputDir);
