/**
 * Fonte única das rotas do menu lateral desktop.
 *
 * Erro que motivou: os destinos viviam soltos dentro do componente do menu,
 * sem conferência contra as rotas reais do App. O item do chat se chamava
 * Chat IA e apontava para a rota do Chat Jurídico, desencontro de nome e
 * destino que fazia parecer rota errada, e nada impedia um item futuro de
 * apontar para rota inexistente ou para um redirecionamento.
 *
 * Regra: todo item do menu lateral desktop nasce aqui, com rótulo igual ao
 * nome da tela de destino, e o teste rotasMenuDesktop.test.ts confere item
 * por item contra as rotas declaradas no App.
 */

export interface RotaMenuDesktop {
  id: string;
  label: string;
  path: string;
  /** Prefixos que acendem o item, sempre casados por segmento inteiro. */
  matchPrefixes: string[];
  grupo: "navegacao" | "estudar" | "meu-espaco" | "sistema";
  somenteAdmin?: boolean;
}

export const ROTAS_MENU_DESKTOP: RotaMenuDesktop[] = [
  { id: "leis", label: "Início", path: "/", matchPrefixes: ["/legislacao"], grupo: "navegacao" },
  { id: "biblioteca", label: "Biblioteca", path: "/biblioteca", matchPrefixes: ["/biblioteca", "/bibliotecas"], grupo: "navegacao" },
  { id: "pilulas", label: "Pílulas", path: "/pilulas", matchPrefixes: ["/pilulas"], grupo: "navegacao" },
  { id: "chat", label: "Chat Jurídico", path: "/chat-juridico", matchPrefixes: ["/chat-juridico"], grupo: "navegacao" },
  { id: "blog", label: "Blog Jurídico", path: "/blog", matchPrefixes: ["/blog"], grupo: "navegacao" },
  { id: "feed", label: "Feed", path: "/feed", matchPrefixes: ["/feed", "/noticias"], grupo: "navegacao" },
  { id: "radar", label: "Radar", path: "/radar-360", matchPrefixes: ["/radar-360", "/radar", "/radares", "/novidades"], grupo: "navegacao" },
  { id: "boletins", label: "Boletins", path: "/boletins", matchPrefixes: ["/boletins", "/boletins-noticias"], grupo: "navegacao" },
  { id: "ferramentas", label: "Ferramentas", path: "/ferramentas", matchPrefixes: ["/ferramentas", "/tematica-juridica", "/modo-offline"], grupo: "navegacao" },
  { id: "aprender", label: "Aprender", path: "/aprender", matchPrefixes: ["/aprender", "/estudos"], grupo: "estudar" },
  { id: "praticar", label: "Praticar", path: "/praticar", matchPrefixes: ["/praticar"], grupo: "estudar" },
  { id: "jurisprudencia", label: "Jurisprudência", path: "/jurisprudencia", matchPrefixes: ["/jurisprudencia"], grupo: "estudar" },
  { id: "audioaulas", label: "Audioaulas", path: "/audioaulas", matchPrefixes: ["/audioaulas", "/audio-aulas", "/audio-leis", "/audioleis"], grupo: "estudar" },
  { id: "resumos", label: "Resumos Jurídicos", path: "/resumos-juridicos", matchPrefixes: ["/resumos-juridicos", "/resumos"], grupo: "estudar" },
  { id: "favoritos", label: "Favoritos", path: "/pessoal/favoritos", matchPrefixes: ["/pessoal/favoritos", "/favoritos"], grupo: "meu-espaco" },
  { id: "anotacoes", label: "Anotações", path: "/pessoal/anotacoes", matchPrefixes: ["/pessoal/anotacoes", "/anotacoes"], grupo: "meu-espaco" },
  { id: "admin", label: "Funções Admin", path: "/admin-funcoes", matchPrefixes: ["/admin-funcoes", "/admin", "/admin-"], grupo: "sistema", somenteAdmin: true },
  { id: "configuracoes", label: "Configurações", path: "/configuracoes", matchPrefixes: ["/configuracoes", "/ajustes"], grupo: "sistema" },
];

/** Rota do rodapé de perfil do menu lateral. */
export const ROTA_PERFIL = "/perfil";

/**
 * Item aceso somente em segmento inteiro: /radar não acende em /radar-360
 * pelo prefixo solto, e /blog não acende numa rota futura /blogueira.
 */
export function rotaMenuAtiva(item: RotaMenuDesktop, pathname: string): boolean {
  if (item.path === "/") {
    if (pathname === "/") return true;
  } else if (pathname === item.path || pathname.startsWith(`${item.path}/`)) {
    return true;
  }
  return item.matchPrefixes.some((prefixo) =>
    prefixo.endsWith("-")
      ? pathname.startsWith(prefixo)
      : pathname === prefixo || pathname.startsWith(`${prefixo}/`),
  );
}
