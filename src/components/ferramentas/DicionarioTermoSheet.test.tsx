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

class AudioFake {
  static instancias: AudioFake[] = [];
  src = "";
  preload = "";
  playbackRate = 1;
  currentTime = 0;
  duration = 20;
  ontimeupdate: (() => void) | null = null;
  onended: (() => void) | null = null;
  onerror: (() => void) | null = null;
  tocando = false;
  constructor() { AudioFake.instancias.push(this); }
  play() { this.tocando = true; return Promise.resolve(); }
  pause() { this.tocando = false; }
  load() {}
  removeAttribute(nome: string) { if (nome === "src") this.src = ""; }
}

const manifestoFake = {
  total: 1,
  termos: {
    "acao-popular": {
      palavra: "Ação popular",
      arquivo: "dicionario/acao-popular.mp3",
      duracao: 20,
      frases: [
        { secao: "termo", texto: "Ação popular.", inicio: 0, fim: 2 },
        { secao: "definicao", texto: "Permite ao cidadão pedir a anulação de ato lesivo ao patrimônio público.", inicio: 2, fim: 10 },
        { secao: "definicao", texto: "Está prevista no art. 5º da Constituição Federal.", inicio: 10, fim: 15 },
        { secao: "exemplo", texto: "Exemplo prático.", inicio: 15, fim: 16 },
        { secao: "exemplo", texto: "Um eleitor pode propor a ação para anular a venda de um terreno público.", inicio: 16, fim: 20 },
      ],
    },
  },
};

beforeEach(async () => {
  faladas.length = 0;
  AudioFake.instancias.length = 0;
  vi.stubGlobal("Audio", AudioFake);
  vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: true, json: () => Promise.resolve(manifestoFake) })));
  const lib = await import("@/lib/dicionarioNarracao");
  lib.limparCacheManifestoDicionario();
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

  it("toca o MP3 do R2 como fonte principal, com pausar, retomar e parar", async () => {
    render(
      <DicionarioTermoSheet termo={termo} todos={[termo]} onClose={() => {}} onSelectRelated={() => {}} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ouvir narração/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pausar narração" })).toBeTruthy());
    const audio = AudioFake.instancias[0];
    expect(audio.src).toContain("/dicionario/acao-popular.mp3");
    expect(audio.tocando).toBe(true);
    expect(faladas).toHaveLength(0);

    // Destaque segue o tempo do áudio: 11s cai na segunda frase da definição.
    audio.currentTime = 11;
    audio.ontimeupdate?.();
    await waitFor(() =>
      expect(screen.getByTestId("player-narracao").textContent).toContain("0:11 de 0:20"),
    );
    expect(screen.getByTestId("player-narracao").textContent).toContain("Definição");

    fireEvent.click(screen.getByRole("button", { name: "Pausar narração" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Retomar narração" })).toBeTruthy());
    expect(audio.tocando).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Retomar narração" }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pausar narração" })).toBeTruthy());
    expect(audio.tocando).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "Velocidade 1,25x" }));
    expect(audio.playbackRate).toBe(1.25);

    fireEvent.click(screen.getByRole("button", { name: "Parar narração" }));
    await waitFor(() => expect(screen.getByRole("button", { name: /Ouvir narração/ })).toBeTruthy());
    expect(audio.tocando).toBe(false);
  }, 30000);

  it("sem áudio no servidor, cai para a voz do aparelho com aviso honesto", async () => {
    vi.stubGlobal("fetch", vi.fn(() => Promise.resolve({ ok: false, status: 404, json: () => Promise.resolve({}) })));
    render(
      <DicionarioTermoSheet termo={termo} todos={[termo]} onClose={() => {}} onSelectRelated={() => {}} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ouvir narração/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pausar narração" })).toBeTruthy());
    expect(faladas[0]).toContain("Ação popular");
    expect(screen.getByTestId("player-narracao").textContent).toContain("voz do aparelho");
  }, 30000);

  it("fechar a folha para o áudio na hora", async () => {
    const onClose = vi.fn();
    render(
      <DicionarioTermoSheet termo={termo} todos={[termo]} onClose={onClose} onSelectRelated={() => {}} />,
    );
    fireEvent.click(screen.getByRole("button", { name: /Ouvir narração/ }));
    await waitFor(() => expect(screen.getByRole("button", { name: "Pausar narração" })).toBeTruthy());
    const audio = AudioFake.instancias[0];
    expect(audio.tocando).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "Fechar" }));
    expect(onClose).toHaveBeenCalled();
    expect(audio.tocando).toBe(false);
  }, 30000);
});
