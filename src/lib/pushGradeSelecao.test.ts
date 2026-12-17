import { describe, expect, it } from "vitest";
import {
  blogUrl,
  escolherItem,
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
