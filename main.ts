import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const root = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || "/output";

rmSync(outputDir, { recursive: true, force: true });
mkdirSync(outputDir, { recursive: true });
cpSync(join(root, "game"), join(outputDir, "game"), { recursive: true });
cpSync(join(root, "screenshots"), join(outputDir, "screenshots"), { recursive: true });
const dossier = buildDossier(root, { text_max_bytes: 163840, screenshots: { max: 4, max_bytes: 262144 } });
writeFileSync(join(outputDir, "dossier.json"), dossier);
