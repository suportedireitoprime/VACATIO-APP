// Selecao de conteudo da grade push 2h, logica pura e testavel.
// Regra de Mason em 2026-12-16: nao mandar dois blog do mesmo assunto
// no mesmo dia para a mesma pessoa. Preferir tema nao visto, e se so
// restar tema repetido do dia, nao mandar nada naquele slot.

export type ItemGrade = {
  id: string;
  title: string;
  url: string;
  tema?: string;
  image?: string;
  pushTitle?: string;
  pushBody?: string;
};

// Push de boletim, pedido de Mason em 2026-12-17: juridico as 7h e
// noticias as 13h, so se pronto com audio em todas as cenas, capa do
// R2 por tipo, headline da norma ou manchete principal e clique direto
// no boletim certo. Sem boletim pronto, nao manda nada.
const R2_BOLETINS =
  "https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev/boletins";

export type BoletimGrade = {
  id: string;
  tipo: string;
  titulo?: string | null;
  subtitulo?: string | null;
  status?: string | null;
  roteiro_json?: unknown;
};

type CenaBoletim = {
  kind?: string;
  titulo?: string;
  audio_url?: string | null;
};

function cenas(boletim: BoletimGrade): CenaBoletim[] {
  return Array.isArray(boletim.roteiro_json)
    ? (boletim.roteiro_json as CenaBoletim[])
    : [];
}

export function boletimProntoComAudio(boletim: BoletimGrade): boolean {
  if (boletim.status !== "pronto") return false;
  const lista = cenas(boletim);
  return lista.length > 0 &&
    lista.every((c) => typeof c.audio_url === "string" && c.audio_url.trim());
}

export function headlineBoletim(boletim: BoletimGrade): string {
  const principal = cenas(boletim).find(
    (c) => c.kind === "norma" && c.titulo?.trim(),
  );
  const texto = principal?.titulo || boletim.subtitulo || boletim.titulo || "";
  return texto.replace(/\s+/g, " ").trim().slice(0, 110);
}

export function montarItemBoletim(boletim: BoletimGrade): ItemGrade | null {
  if (!boletimProntoComAudio(boletim)) return null;
  const noticias = boletim.tipo === "noticias";
  const headline = headlineBoletim(boletim);
  if (!headline) return null;
  return {
    id: String(boletim.id),
    title: headline,
    url: noticias
      ? `/boletins-noticias/${boletim.id}`
      : `/boletins/${boletim.id}`,
    tema: noticias ? "boletim_noticias" : "boletim_juridico",
    image: `${R2_BOLETINS}/capa-${noticias ? "noticias" : "juridico"}.webp`,
    pushTitle: noticias
      ? "📰 Saiu o boletim de notícias de hoje"
      : "⚖️ Saiu o boletim jurídico de hoje",
    pushBody:
      `${headline}. Toque para ouvir o boletim completo com narração.`,
  };
}

export type HistoricoGrade = {
  content_id: string;
  content_tema?: string | null;
  sent_at?: string | null;
  status?: string | null;
};

export function diaBrt(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(iso));
}

export function blogUrl(id: string): string {
  return `/blog?post=${encodeURIComponent(id)}`;
}

export type Escolha =
  | { item: ItemGrade; motivo: "tema_novo" | "tema_fora_do_dia" | "sem_tema" }
  | { item: null; motivo: "catalogo_esgotado" | "tema_repetido_dia" };

export function escolherItem(
  pool: ItemGrade[],
  historico: HistoricoGrade[],
  agora: Date = new Date(),
): Escolha {
  const vistos = new Set(historico.map((h) => h.content_id));
  const naoVistos = pool.filter((p) => !vistos.has(p.id));
  if (!naoVistos.length) return { item: null, motivo: "catalogo_esgotado" };

  const hoje = diaBrt(agora.toISOString());
  const seteDiasAtras = agora.getTime() - 7 * 24 * 60 * 60 * 1000;
  const temasHoje = new Set<string>();
  const temasRecentes = new Set<string>();
  for (const h of historico) {
    if (!h.content_tema || !h.sent_at) continue;
    if (diaBrt(h.sent_at) === hoje) temasHoje.add(h.content_tema);
    if (new Date(h.sent_at).getTime() >= seteDiasAtras) {
      temasRecentes.add(h.content_tema);
    }
  }

  const comTema = naoVistos.filter((p) => p.tema);
  if (!comTema.length) {
    return { item: naoVistos[0], motivo: "sem_tema" };
  }
  const temaNovo = comTema.find(
    (p) => !temasHoje.has(p.tema!) && !temasRecentes.has(p.tema!),
  );
  if (temaNovo) return { item: temaNovo, motivo: "tema_novo" };
  const foraDoDia = comTema.find((p) => !temasHoje.has(p.tema!));
  if (foraDoDia) return { item: foraDoDia, motivo: "tema_fora_do_dia" };
  const semTema = naoVistos.find((p) => !p.tema);
  if (semTema) return { item: semTema, motivo: "sem_tema" };
  return { item: null, motivo: "tema_repetido_dia" };
}
