import { humanizarTexto } from "@/lib/aulaNarrator";
import { getR2PublicUrl } from "@/lib/r2Url";

export type ParteNarracao = "Termo" | "Definição" | "Exemplo prático";

export interface SegmentoNarracao {
  parte: ParteNarracao;
  /** Texto como aparece na tela, para destacar a frase falada. Vazio em anúncio de parte. */
  texto: string;
  /** Texto humanizado que vai para a voz. */
  fala: string;
  /** Índice da frase dentro da parte, para casar com o destaque. -1 em anúncio. */
  indiceNaParte: number;
}

/** Quebra um texto em frases de exibição, sem cortar em abreviação jurídica. */
export function dividirFrases(texto: string): string[] {
  const limpo = (texto || "").replace(/\s+/g, " ").trim();
  if (!limpo) return [];
  // Protege abreviações e números que levam ponto sem encerrar frase.
  const protegido = limpo
    .replace(/\b(art|arts|inc|incs|par|n|ex|etc|dr|dra|sr|sra)\./gi, "$1\u0001")
    .replace(/(\d)\.(\d)/g, "$1\u0001$2");
  const partes = protegido.match(/[^.!?…]+[.!?…]+["”)]?\s*|[^.!?…]+$/g) ?? [protegido];
  return partes
    .map((p) => p.replace(/\u0001/g, ".").trim())
    .filter(Boolean);
}

/**
 * Monta a narração do termo frase por frase: nome do termo, definição e
 * exemplo prático, com anúncio curto ao trocar de parte.
 */
export function montarSegmentosNarracao(termo: {
  palavra: string;
  significado: string;
  exemplo_pratico?: string | null;
}): SegmentoNarracao[] {
  const segmentos: SegmentoNarracao[] = [
    { parte: "Termo", texto: termo.palavra, fala: `${humanizarTexto(termo.palavra)}.`, indiceNaParte: 0 },
  ];
  dividirFrases(termo.significado).forEach((frase, i) => {
    segmentos.push({
      parte: "Definição",
      texto: frase,
      fala: humanizarTexto(frase),
      indiceNaParte: i,
    });
  });
  const exemplo = dividirFrases(termo.exemplo_pratico || "");
  if (exemplo.length > 0) {
    segmentos.push({
      parte: "Exemplo prático",
      texto: "",
      fala: "Exemplo prático.",
      indiceNaParte: -1,
    });
    exemplo.forEach((frase, i) => {
      segmentos.push({
        parte: "Exemplo prático",
        texto: frase,
        fala: humanizarTexto(frase),
        indiceNaParte: i,
      });
    });
  }
  return segmentos.filter((s) => s.fala.trim().length > 0);
}

// ------------------------------------------------------------------ R2

export interface FraseManifesto {
  secao: "termo" | "definicao" | "exemplo";
  texto: string;
  inicio: number;
  fim: number;
}

export interface TermoManifesto {
  palavra: string;
  arquivo: string;
  duracao: number;
  frases: FraseManifesto[];
}

export interface ManifestoDicionario {
  voz?: string;
  velocidade?: number;
  total?: number;
  termos: Record<string, TermoManifesto>;
}

/** Slug do termo igual ao nome do MP3 no R2, sem acento e com hífen. */
export function slugTermo(palavra: string): string {
  return (palavra || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export const URL_MANIFESTO_DICIONARIO = getR2PublicUrl("dicionario/manifesto.json");

let manifestoCache: Promise<ManifestoDicionario> | null = null;

/** Manifesto buscado uma vez e guardado em cache na sessão. */
export function carregarManifestoDicionario(): Promise<ManifestoDicionario> {
  if (!manifestoCache) {
    manifestoCache = fetch(URL_MANIFESTO_DICIONARIO)
      .then((r) => {
        if (!r.ok) throw new Error(`manifesto HTTP ${r.status}`);
        return r.json() as Promise<ManifestoDicionario>;
      })
      .then((m) => {
        if (!m || typeof m !== "object" || !m.termos) throw new Error("manifesto inválido");
        return m;
      })
      .catch((e) => {
        manifestoCache = null;
        throw e;
      });
  }
  return manifestoCache;
}

/** Só para teste: limpa o cache do manifesto. */
export function limparCacheManifestoDicionario(): void {
  manifestoCache = null;
}

export function urlAudioTermo(termoManifesto: TermoManifesto): string {
  return getR2PublicUrl(termoManifesto.arquivo);
}

/**
 * Casa cada frase do manifesto com a parte e o índice de exibição, para o
 * destaque seguir o tempo do áudio. A primeira frase de exemplo é o anúncio
 * "Exemplo prático.", índice -1, igual aos segmentos da voz do aparelho.
 */
export function mapearFrasesManifesto(
  frases: FraseManifesto[],
): Array<{ parte: ParteNarracao; indiceNaParte: number }> {
  let def = 0;
  let ex = 0;
  return frases.map((f) => {
    if (f.secao === "termo") return { parte: "Termo" as const, indiceNaParte: 0 };
    if (f.secao === "definicao") return { parte: "Definição" as const, indiceNaParte: def++ };
    const indice = ex === 0 ? -1 : ex - 1;
    ex += 1;
    return { parte: "Exemplo prático" as const, indiceNaParte: indice };
  });
}

/** Índice da frase do manifesto no tempo dado, -1 antes da primeira. */
export function fraseNoTempo(frases: FraseManifesto[], tempo: number): number {
  let atual = -1;
  for (let i = 0; i < frases.length; i++) {
    if (tempo >= frases[i].inicio) atual = i;
    else break;
  }
  return atual;
}

export function formatarTempo(segundos: number): string {
  const s = Math.max(0, Math.floor(segundos || 0));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
}
