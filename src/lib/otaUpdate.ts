import { Capacitor } from "@capacitor/core";

/**
 * Atualização sem loja (OTA) com backend próprio na VPS.
 *
 * Como funciona para a pessoa: ao abrir o aplicativo, ele pergunta em
 * segundo plano se existe conteúdo web mais novo no servidor do Vacatio.
 * Se existir, baixa quieto, confere a assinatura do arquivo (checksum) e
 * deixa pronto para a próxima abertura. Nada muda no meio do uso.
 *
 * Volta atrás: se o pacote novo não confirmar abertura saudável pelo
 * notifyAppReady no boot, o plugin retorna sozinho ao pacote anterior.
 * Publicar uma versão antiga no manifesto também faz todo mundo voltar.
 *
 * Backend: arquivos estáticos servidos pela VPS em
 * https://api.vacatio.com.br/ota/ (manifesto + pacotes zip).
 * Publicação: scripts/ota-publicar.mjs. Passo da VPS: ota-backend/README.md.
 */

const MANIFEST_URL = "https://api.vacatio.com.br/ota/manifest.json";
const STORAGE_KEY = "vacatio_ota_build";

interface OtaManifest {
  version: string;
  build: number;
  url: string;
  checksum: string;
  minNative?: string;
}

function compareVersion(a: string, b: string): number {
  const pa = a.split(".").map((n) => parseInt(n, 10) || 0);
  const pb = b.split(".").map((n) => parseInt(n, 10) || 0);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const diff = (pa[i] || 0) - (pb[i] || 0);
    if (diff !== 0) return diff;
  }
  return 0;
}

export async function checkOtaUpdate(): Promise<void> {
  if (!Capacitor.isNativePlatform()) return;
  try {
    const response = await fetch(MANIFEST_URL, { cache: "no-store" });
    if (!response.ok) return;
    const manifest = (await response.json()) as OtaManifest;
    if (!manifest?.url || !manifest?.version || !manifest?.checksum) return;
    if (!manifest.url.startsWith("https://api.vacatio.com.br/ota/")) return;

    const appliedBuild = Number(localStorage.getItem(STORAGE_KEY) || 0);
    if (typeof manifest.build === "number" && manifest.build <= appliedBuild) return;

    const { CapacitorUpdater } = await import("@capgo/capacitor-updater");
    const { bundle } = await CapacitorUpdater.current();
    if (bundle.version === manifest.version) {
      localStorage.setItem(STORAGE_KEY, String(manifest.build || appliedBuild));
      return;
    }
    if (manifest.minNative && compareVersion(bundle.version, manifest.minNative) < 0) return;

    const downloaded = await CapacitorUpdater.download({
      url: manifest.url,
      version: manifest.version,
      checksum: manifest.checksum,
    });
    await CapacitorUpdater.next({ id: downloaded.id });
    localStorage.setItem(STORAGE_KEY, String(manifest.build || appliedBuild));
  } catch {
    // Sem rede ou servidor fora: o aplicativo segue na versão atual.
  }
}
