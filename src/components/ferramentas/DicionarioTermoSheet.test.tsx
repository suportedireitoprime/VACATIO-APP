import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import DicionarioTermoSheet from "./DicionarioTermoSheet";
import type { DicionarioTermo } from "@/hooks/useDicionarioJuridico";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc: vi.fn(() => Promise.resolve({ data: null, error: null })) },
}));

const termo: DicionarioTermo = {
  id: "1",
  letra: "A",
  palavra: "Ação popular",
  significado:
    "Permite ao cidadão pedir a anulação de ato lesivo ao patrimônio público. Está prevista no art. 5º da Constituição Federal.",
  exemplo_pratico: "Um eleitor pode propor a ação para anular a venda de um terreno público.",
} as DicionarioTermo;

class UtteranceFake {
  lang = "";
  rate = 1;
  voice: unknown = null;
  onend: (() => void) | null = null;
  onerror: (() => void) | null = null;
  constructor(public text: string) {}
}

const faladas: string[] = [];

beforeEach(() => {
  faladas.length = 0;
  vi.stubGlobal("SpeechSynthesisUtterance", UtteranceFake);
  vi.stubGlobal("speechSynthesis", {
    getVoices: () => [],
    speak: (u: UtteranceFake) => {
      faladas.push(u.text);
      // Não encerra sozinha: a frase fica "falando" até pausar ou parar.
    },
    cancel: vi.fn(),
    pause: vi.fn(),
    resume: vi.fn(),
  });
});

afterEach(() => {
  vi.unstubAllGlobals();
  document.body.style.overflow = "";
});

describe("DicionarioTermoSheet", () => {
  it("tem exatamente um botão Fechar e trava a rolagem do fundo", () => {
    render(
      <DicionarioTermoSheet termo={termo} todos={[termo]} onClose={() => {}} onSelectRelated={() => {}} />,
    );
    expect(screen.getAllByRole("button", { name: "Fechar" })).toHaveLength(1);
    expect(document.body.style.overflow).toBe("hidden");
    const rolagem = screen.getByTestId("folha-termo-rolagem");
    expect(rolagem.className).toContain("overscroll-contain");
  }, 30000);

  it("narra frase por frase com pausar, retomar e parar", async () => {
    render(
      <DicionarioTermoSheet termo={termo} todos={[termo]} onClose={() => {}} onSelectRelated={() => {}} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ouvir narração/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pausar narração" })).toBeTruthy());
    expect(faladas[0]).toContain("Ação popular");
    expect(screen.getByTestId("player-narracao").textContent).toContain("Termo");

    fireEvent.click(screen.getByRole("button", { name: "Pausar narração" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Retomar narração" })).toBeTruthy());
    expect(screen.getByTestId("player-narracao").textContent).toContain("Pausado");

    fireEvent.click(screen.getByRole("button", { name: "Parar narração" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Ouvir narração/ })).toBeTruthy());
  }, 30000);
});
