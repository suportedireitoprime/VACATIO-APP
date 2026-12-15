#!/usr/bin/env node
/**
 * Publica uma atualização sem loja (OTA) do Vacatio.
 *
 * Uso:
 *   node scripts/ota-publicar.mjs 3.0.5
 *
 * O que faz: gera o zip do conteúdo web já buildado em dist/, calcula o
 * checksum SHA-256 e monta ota-out/ com o pacote e o manifest.json.
 * Depois imprime os comandos de envio para a VPS. Nada é enviado sozinho
 * e nenhum segredo entra no repositório: o envio usa a chave SSH de quem
 * publica.
 *
 * Volta atrás: guarde o manifest.json anterior. Para voltar, envie de
 * novo o manifesto antigo, apontando para o pacote antigo, que continua
 * na VPS. Quem já baixou o pacote ruim e ele não abrir bem volta sozinho
 * pelo notifyAppReady, sem precisar de manifesto novo.
 */
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const version = process.argv[2];
if (!version || !/^\d+\.\d+\.\d+$/.test(version)) {
  console.error("Uso: node scripts/ota-publicar.mjs <versao, ex 3.0.5>");
  process.exit(1);
}
if (!existsSync("dist/index.html")) {
  console.error("dist/index.html nao existe. Rode a build web antes de publicar.");
  process.exit(1);
}

const outDir = "ota-out";
const bundleName = `vacatio-${version}.zip`;
mkdirSync(outDir, { recursive: true });
execFileSync("zip", ["-qr", join("..", outDir, bundleName), "."], { cwd: "dist", stdio: "inherit" });

const bundlePath = join(outDir, bundleName);
const checksum = createHash("sha256").update(readFileSync(bundlePath)).digest("hex");
const build = Number(new Date().toISOString().slice(0, 10).replaceAll("-", "") + String(Date.now()).slice(-4));

const manifest = {
  version,
  build,
  url: `https://api.vacatio.com.br/ota/bundles/${bundleName}`,
  checksum,
};
writeFileSync(join(outDir, "manifest.json"), JSON.stringify(manifest, null, 2) + "\n");

console.log("Pacote pronto:", bundlePath);
console.log("Manifesto:", JSON.stringify(manifest));
console.log("");
console.log("Enviar para a VPS, nesta ordem, pacote primeiro e manifesto por ultimo:");
console.log(`  scp ${bundlePath} ubuntu@147.224.236.150:/srv/vacatio-ota/bundles/`);
console.log(`  scp ${join(outDir, "manifest.json")} ubuntu@147.224.236.150:/srv/vacatio-ota/manifest.json`);
console.log("");
console.log("Conferir depois:");
console.log("  curl -s https://api.vacatio.com.br/ota/manifest.json");
