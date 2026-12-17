import { act, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import BoletimPlayer, { type BoletimScene } from "./BoletimPlayer";

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    auth: { getUser: vi.fn(() => Promise.resolve({ data: { user: null } })) },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => Promise.resolve({ data: [] })),
      })),
    })),
  },
}));

const cena = (titulo: string, audio_url: string | null): BoletimScene => ({
  kind: "norma",
  tipo: "lei",
  titulo,
  texto: `Texto da cena ${titulo}`,
  audio_url,
  imagem_url: "",
  cor_hex: "#3B82F6",
  duracao_s: 3,
});

describe("BoletimPlayer cena sem narração", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.HTMLMediaElement.prototype.play = vi.fn(() => Promise.resolve());
    window.HTMLMediaElement.prototype.pause = vi.fn();
    window.HTMLMediaElement.prototype.load = vi.fn();
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("mostra aviso honesto e avança por tempo em vez de travar muda", async () => {
    render(
      <BoletimPlayer
        scenes={[cena("Primeira", null), cena("Segunda", "https://exemplo.test/segunda.wav")]}
        onClose={() => {}}
      />,
    );
    expect(screen.getByText(/sem narração/i)).toBeTruthy();
    expect(screen.getByText("Texto da cena Primeira")).toBeTruthy();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(5000);
    });

    expect(screen.getByText(/2 de 2/)).toBeTruthy();
    await act(async () => { await vi.advanceTimersByTimeAsync(2000); });
    expect(screen.queryByText(/sem narração/i)).toBeNull();
  });

  it("cena de lei sem imagem usa a imagem padrão do R2 e o fundo de notícia toca do R2", () => {
    const { container } = render(
      <BoletimPlayer scenes={[cena("Lei nova", "https://exemplo.test/lei.mp3")]} onClose={() => {}} />,
    );
    const imgs = Array.from(container.querySelectorAll("img")).map((i) => i.getAttribute("src") || "");
    expect(imgs.some((src) => src.includes("boletins/lei-padrao.webp"))).toBe(true);
    const audios = Array.from(container.querySelectorAll("audio")).map((a) => a.getAttribute("src") || "");
    expect(audios.some((src) => src.includes("boletins/news-bg.mp3"))).toBe(true);
  });
});
