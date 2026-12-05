// Starfall Frontier — Make.fun entrypoint (Node 22, standard library only).
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes /output/dossier.json with buildDossier from the
// kit's vendor/makefun-game.ts. Outside the grader, MAKEFUN_OUTPUT_DIR
// stands in for /output.
//
// Usage:  MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Fail fast with a clear message if the game is missing, instead of
// handing in an empty output directory.
if (!existsSync(join(repoRoot, "game", "index.html"))) {
  throw new Error("game/index.html is missing from the repository");
}

// The grader's /output starts empty and is a mount point the program does
// not own, so it must NOT remove the output directory itself (rmSync on
// it fails with EPERM/EACCES and exits 1). Just ensure it exists.
mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, "game"), join(outDir, "game"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

const dossier = buildDossier(outDir, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
});
writeFileSync(join(outDir, "dossier.json"), dossier);

console.log("Starfall Frontier handed in: game/ + screenshots/ + dossier.json in " + outDir);
console.log("dossier.json: " + dossier.length + " bytes");
