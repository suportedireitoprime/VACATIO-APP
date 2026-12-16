import { humanizarTexto } from "@/lib/aulaNarrator";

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
