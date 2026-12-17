import { describe, expect, it } from "vitest";
import {
  blogUrl,
  boletimProntoComAudio,
  escolherItem,
  headlineBoletim,
  montarItemBoletim,
  type ItemGrade,
} from "../../supabase/functions/push-grade-2h/selecao";

const pool: ItemGrade[] = [
  { id: "a1", title: "Lei e norma", url: blogUrl("a1"), tema: "01 - Leis" },
  { id: "a2", title: "Para que servem", url: blogUrl("a2"), tema: "01 - Leis" },
  { id: "b1", title: "Furto", url: blogUrl("b1"), tema: "02 - Penal" },
];

describe("push blog, selecao por tema", () => {
  it("link abre o artigo direto, nao a lista", () => {
    expect(blogUrl("a1")).toBe("/blog?post=a1");
  });

  it("segundo slot do dia nao repete o tema do primeiro", () => {
    const agora = new Date("2026-12-16T22:00:00Z"); // 19h BRT
    const escolha = escolherItem(
      pool,
      [
        {
          content_id: "a1",
          content_tema: "01 - Leis",
          sent_at: "2026-12-16T12:00:00Z", // 9h BRT
          status: "sent",
        },
      ],
      agora,
    );
    expect(escolha.item?.id).toBe("b1");
  });

  it("se so restar tema repetido do dia, nao manda", () => {
    const escolha = escolherItem(
      pool.slice(0, 2),
      [
        {
          content_id: "a1",
          content_tema: "01 - Leis",
          sent_at: "2026-12-16T12:00:00Z",
          status: "sent",
        },
      ],
      new Date("2026-12-16T22:00:00Z"),
    );
    expect(escolha).toEqual({ item: null, motivo: "tema_repetido_dia" });
  });

  it("prefere tema fora da janela de 7 dias", () => {
    const escolha = escolherItem(
      pool,
      [
        {
          content_id: "x1",
          content_tema: "01 - Leis",
          sent_at: "2026-12-14T12:00:00Z",
          status: "sent",
        },
      ],
      new Date("2026-12-16T12:00:00Z"),
    );
    expect(escolha.item?.id).toBe("b1");
  });

  it("catalogo esgotado nao repete artigo", () => {
    const escolha = escolherItem(
      pool,
      pool.map((p) => ({ content_id: p.id, content_tema: p.tema })),
      new Date("2026-12-16T12:00:00Z"),
    );
    expect(escolha).toEqual({ item: null, motivo: "catalogo_esgotado" });
  });
});

describe("push boletins, capa headline e link direto", () => {
  const juridico = {
    id: "abc",
    tipo: "juridico",
    titulo: "Boletim Jurídico",
    status: "pronto",
    roteiro_json: [
      { kind: "intro", titulo: "Boletim Jurídico", audio_url: "https://r2/intro.mp3" },
      { kind: "norma", titulo: "Lei nº 15.588, institui a CIDE-Digital", audio_url: "https://r2/norma.mp3" },
      { kind: "outro", titulo: "Bom dia", audio_url: "https://r2/outro.mp3" },
    ],
  };

  it("headline vem da norma principal, capa do R2 e clique direto", () => {
    const item = montarItemBoletim(juridico)!;
    expect(headlineBoletim(juridico)).toContain("CIDE-Digital");
    expect(item.url).toBe("/boletins/abc");
    expect(item.image).toContain("/boletins/capa-juridico.webp");
    expect(item.pushBody).toContain("CIDE-Digital");
  });

  it("noticias usa capa e rota de noticias", () => {
    const item = montarItemBoletim({ ...juridico, id: "xyz", tipo: "noticias" })!;
    expect(item.url).toBe("/boletins-noticias/xyz");
    expect(item.image).toContain("/boletins/capa-noticias.webp");
  });

  it("sem audio em todas as cenas nao manda", () => {
    const mudo = {
      ...juridico,
      roteiro_json: juridico.roteiro_json.map((c, i) =>
        i === 1 ? { ...c, audio_url: null } : c
      ),
    };
    expect(boletimProntoComAudio(mudo)).toBe(false);
    expect(montarItemBoletim(mudo)).toBeNull();
    expect(montarItemBoletim({ ...juridico, status: "erro" })).toBeNull();
  });

  it("mesmo boletim nao repete para a mesma pessoa", () => {
    const item = montarItemBoletim(juridico)!;
    const escolha = escolherItem(
      [item],
      [{ content_id: "abc", content_tema: "boletim_juridico", sent_at: "2026-12-17T10:00:00Z", status: "sent" }],
      new Date("2026-12-17T10:00:00Z"),
    );
    expect(escolha.item).toBeNull();
  });
});
