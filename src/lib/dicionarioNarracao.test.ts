import { describe, expect, it } from "vitest";
import { dividirFrases, montarSegmentosNarracao } from "./dicionarioNarracao";

describe("dividirFrases", () => {
  it("não corta em abreviação jurídica nem em número com ponto", () => {
    const frases = dividirFrases(
      "Está prevista no art. 5º, inciso LXXIII, da Constituição. A Lei n. 8.112 trata do servidor. Fim.",
    );
    expect(frases).toHaveLength(3);
    expect(frases[0]).toContain("art. 5º");
    expect(frases[1]).toContain("8.112");
  });
});

describe("montarSegmentosNarracao", () => {
  it("narra termo, definição e exemplo frase por frase, com anúncio do exemplo", () => {
    const segmentos = montarSegmentosNarracao({
      palavra: "Ação popular",
      significado: "Permite ao cidadão pedir a anulação de ato lesivo. Está no art. 5º da CF.",
      exemplo_pratico: "Um eleitor pode propor a ação. O juiz decide.",
    });
    expect(segmentos.map((s) => s.parte)).toEqual([
      "Termo",
      "Definição",
      "Definição",
      "Exemplo prático",
      "Exemplo prático",
      "Exemplo prático",
    ]);
    // A fala sai humanizada, o texto de tela fica como está para o destaque.
    expect(segmentos[2].texto).toContain("art. 5º");
    expect(segmentos[2].fala).toContain("artigo 5");
    expect(segmentos[2].fala).toContain("Constituição Federal");
    expect(segmentos[3].indiceNaParte).toBe(-1);
  });

  it("sem exemplo, narra só termo e definição", () => {
    const segmentos = montarSegmentosNarracao({
      palavra: "Dolo",
      significado: "É a intenção de praticar o ato.",
      exemplo_pratico: null,
    });
    expect(segmentos).toHaveLength(2);
  });
});

import {
  formatarTempo,
  fraseNoTempo,
  mapearFrasesManifesto,
  slugTermo,
  type FraseManifesto,
} from "./dicionarioNarracao";

describe("narração do R2", () => {
  it("slug do termo casa com o nome do MP3", () => {
    expect(slugTermo("Ação popular")).toBe("acao-popular");
    expect(slugTermo("Habeas corpus")).toBe("habeas-corpus");
    expect(slugTermo("Usucapião")).toBe("usucapiao");
  });

  it("mapeia frases do manifesto e acha a frase pelo tempo do áudio", () => {
    const frases: FraseManifesto[] = [
      { secao: "termo", texto: "Ação popular.", inicio: 0, fim: 1.7 },
      { secao: "definicao", texto: "Permite pedir a anulação.", inicio: 1.7, fim: 8 },
      { secao: "definicao", texto: "Está na Constituição.", inicio: 8, fim: 12 },
      { secao: "exemplo", texto: "Exemplo prático.", inicio: 12, fim: 13.5 },
      { secao: "exemplo", texto: "Um eleitor pode propor.", inicio: 13.5, fim: 20 },
    ];
    expect(mapearFrasesManifesto(frases)).toEqual([
      { parte: "Termo", indiceNaParte: 0 },
      { parte: "Definição", indiceNaParte: 0 },
      { parte: "Definição", indiceNaParte: 1 },
      { parte: "Exemplo prático", indiceNaParte: -1 },
      { parte: "Exemplo prático", indiceNaParte: 0 },
    ]);
    expect(fraseNoTempo(frases, 0.5)).toBe(0);
    expect(fraseNoTempo(frases, 9)).toBe(2);
    expect(fraseNoTempo(frases, 19)).toBe(4);
    expect(formatarTempo(41.4)).toBe("0:41");
    expect(formatarTempo(65)).toBe("1:05");
  });
});
