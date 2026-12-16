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
