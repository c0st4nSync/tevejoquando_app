// Exporta o código-fonte do calendário para um único arquivo .txt,
// para facilitar o envio (WhatsApp, e-mail, etc.).
//
// Uso (dentro da pasta app):  npm run export:txt
// Saída: ../publicar-github/calendario-codigo.txt (pasta raiz do projeto)

import { readdir, readFile, stat, writeFile, mkdir } from "node:fs/promises";
import { join, relative, sep, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const appDir = join(here, "..");
const rootDir = join(appDir, "..");
const outDir = join(rootDir, "publicar-github");
const outFile = join(outDir, "calendario-codigo.txt");

// Pastas e arquivos que não entram no export.
const IGNORED_DIRS = new Set(["node_modules", "dist", ".git", ".claude", "publicar-github", ".github"]);
const IGNORED_FILES = new Set(["package-lock.json", "skills-lock.json", "calendario-codigo.txt"]);

// Só arquivos de texto.
const TEXT_EXT = new Set([
  ".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs", ".css", ".html", ".json",
  ".svg", ".md", ".webmanifest", ".bat", ".txt",
]);

async function walk(dir, files = []) {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) await walk(join(dir, entry.name), files);
    } else if (entry.isFile()) {
      if (IGNORED_FILES.has(entry.name)) continue;
      if (!TEXT_EXT.has(extname(entry.name).toLowerCase())) continue;
      files.push(join(dir, entry.name));
    }
  }
  return files;
}

// Arquivos da raiz do projeto (fora de app/) que fazem parte do calendário.
const rootFiles = ["README.md", "design.md", "server.js", "iniciar.bat"].map((f) => join(rootDir, f));

const files = [...(await walk(join(appDir)))];
const all = [];
for (const f of [...files, ...rootFiles]) {
  try {
    await stat(f);
    all.push(f);
  } catch {
    // arquivo opcional ausente: ignora
  }
}

all.sort((a, b) => {
  const ra = relative(rootDir, a).split(sep).join("/");
  const rb = relative(rootDir, b).split(sep).join("/");
  return ra.localeCompare(rb);
});

const parts = [];
parts.push("CALENDÁRIO — CÓDIGO-FONTE EXPORTADO");
parts.push(`Gerado em: ${new Date().toLocaleString("pt-BR")}`);
parts.push(`Arquivos: ${all.length}`);
parts.push("");
parts.push("Índice:");
for (const f of all) parts.push(`  - ${relative(rootDir, f).split(sep).join("/")}`);
parts.push("");

for (const f of all) {
  const rel = relative(rootDir, f).split(sep).join("/");
  const content = await readFile(f, "utf8");
  parts.push("=".repeat(80));
  parts.push(`ARQUIVO: ${rel}`);
  parts.push("=".repeat(80));
  parts.push(content.replace(/\r\n/g, "\n").replace(/\n+$/, ""));
  parts.push("");
}

await writeFile(outFile, parts.join("\n"), "utf8");
console.log(`Exportado: ${outFile} (${all.length} arquivos)`);
