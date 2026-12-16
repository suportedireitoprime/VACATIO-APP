import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  ROTAS_MENU_DESKTOP,
  ROTA_PERFIL,
  rotaMenuAtiva,
} from "./rotasMenuDesktop";

/**
 * Auditoria item por item do menu lateral desktop contra as rotas reais
 * declaradas no App: destino existe, não é redirecionamento e o rótulo
 * combina com a tela. Se um item apontar para rota errada, este teste quebra.
 */
const app = readFileSync(resolve(__dirname, "../App.tsx"), "utf8");

const rotasDeclaradas = new Map<string, string>();
for (const match of app.matchAll(/<Route\s+path="([^"]+)"\s+element=\{([^}]*)\}/g)) {
  rotasDeclaradas.set(match[1], match[2]);
}

describe("menu lateral desktop, item por item", () => {
  it.each(ROTAS_MENU_DESKTOP.map((rota) => [rota.label, rota] as const))(
    "%s aponta para rota real, sem redirecionamento",
    (_label, rota) => {
      const elemento = rotasDeclaradas.get(rota.path);
      expect(elemento, `rota ${rota.path} não existe no App`).toBeDefined();
      expect(elemento).not.toContain("Navigate");
    },
  );

  it("perfil do rodapé do menu aponta para rota real", () => {
    expect(rotasDeclaradas.get(ROTA_PERFIL)).toBeDefined();
    expect(rotasDeclaradas.get(ROTA_PERFIL)).not.toContain("Navigate");
  });

  it("chat do menu é o Chat Jurídico, não o Horus", () => {
    const chat = ROTAS_MENU_DESKTOP.find((rota) => rota.id === "chat");
    expect(chat?.label).toBe("Chat Jurídico");
    expect(chat?.path).toBe("/chat-juridico");
    expect(rotasDeclaradas.get("/chat-juridico")).toContain("ChatJuridico");
  });

  it("nenhum item repete destino", () => {
    const destinos = ROTAS_MENU_DESKTOP.map((rota) => rota.path);
    expect(new Set(destinos).size).toBe(destinos.length);
  });

  it("item aceso só em segmento inteiro", () => {
    const radar = ROTAS_MENU_DESKTOP.find((rota) => rota.id === "radar")!;
    const blog = ROTAS_MENU_DESKTOP.find((rota) => rota.id === "blog")!;
    const leis = ROTAS_MENU_DESKTOP.find((rota) => rota.id === "leis")!;
    const admin = ROTAS_MENU_DESKTOP.find((rota) => rota.id === "admin")!;
    expect(rotaMenuAtiva(radar, "/radar-360")).toBe(true);
    expect(rotaMenuAtiva(radar, "/radar/proposicoes")).toBe(true);
    expect(rotaMenuAtiva(blog, "/blog")).toBe(true);
    expect(rotaMenuAtiva(blog, "/blogueira")).toBe(false);
    expect(rotaMenuAtiva(leis, "/")).toBe(true);
    expect(rotaMenuAtiva(leis, "/legislacao/codigos")).toBe(true);
    expect(rotaMenuAtiva(leis, "/feed")).toBe(false);
    expect(rotaMenuAtiva(admin, "/admin-push")).toBe(true);
  });
});
