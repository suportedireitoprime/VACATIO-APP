// gerar-estudo corrigida, fase 1 do estudo Vacatio, 2026-12-17.
//
// Erros corrigidos em relacao a versao auditada:
// 1. Modo licoes gerava 10 questoes e gravava em study_questions.
//    Agora gera exatamente 8 desafios nos 5 tipos da tela e grava em
//    artigo_ai_cache, tipo licoes, conteudo {"desafios": [...]}.
// 2. Falha de IA gravava generico de 5 itens com gabarito sempre A.
//    Agora falha de IA devolve 503 e nao grava nada.
// 3. Flashcards pediam entre 8 e 15. Agora exatamente 8.
// 4. Numero nao era canonizado. Agora chave canonica unica, igual a
//    src/lib/chaveArtigo.ts, e cache consulta variantes antigas.
// 5. Nome por extenso nao resolvia a lei e gerava de texto vazio.
//    Agora resolve nome extenso, codigo interno e slug, busca o texto
//    real e recusa gerar sem texto, ou com texto revogado ou vetado.
// 6. Erro de gravacao era engolido. Agora confere error do upsert,
//    consulta de volta na chave canonica e so devolve saved true com
//    a contagem provada.
// 7. Mapa mental gravava em colunas inexistentes. Agora usa
//    tabela_codigo, numero_artigo e tipo, igual ao resto da tabela.
// 8. Sem validacao de saida. Agora valida contagem 10, 8 e 8, tetos
//    de 280 e 220, gabarito, alternativas distintas, tipos de
//    desafio, codigo interno vazando e travessao. Reprovou, tenta de
//    novo uma vez com o erro no prompt e depois devolve 502 sem gravar.
//
// Chaves de escrita, uma por tabela:
// - questoes: study_questions, tabela_nome com nome por extenso.
// - flashcards: study_flashcards, tabela_nome com codigo interno.
// - licoes e mapa: artigo_ai_cache, tabela_codigo com codigo interno.
// O codigo fica so na chave, nunca dentro do conteudo. Codigo interno
// so e conhecido de prova para o CP. Para as outras leis ele vem do
// chamador, lei_codigo, ou da linha da lei em vade_mecum_leis. Sem
// codigo provado, flashcards e licoes recusam com 422 em vez de
// gravar onde a tela nao le.

import { createClient } from "https://esm.sh/@supabase/supabase-js@2.49.1";
import { geminiFetch } from "../_shared/geminiFetch.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

const GEMINI_API_KEY = Deno.env.get("GEMINI_API_KEY") ?? "";
const GEMINI_API_KEY_RESERVA = Deno.env.get("GEMINI_API_KEY_RESERVA") ?? "";
const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY") ?? "";
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

// Fase 1, slug e nome por extenso. Codigo interno so entra aqui quando
// provado na tela e no banco. Hoje so o CP esta provado.
const LEIS_FASE1: Record<string, { nome: string; codigo?: string }> = {
  "cf": { nome: "Constituição Federal" },
  "cp": { nome: "Código Penal", codigo: "CP_CODIGO_PENAL" },
  "cpp": { nome: "Código de Processo Penal" },
  "cc": { nome: "Código Civil" },
  "cpc": { nome: "Código de Processo Civil" },
  "clt": { nome: "Consolidação das Leis do Trabalho" },
  "ctn": { nome: "Código Tributário Nacional" },
  "cdc": { nome: "Código de Defesa do Consumidor" },
  "estatuto-oab": { nome: "Estatuto da OAB" },
  "codigo-etica-oab-2015": {
    nome: "Código de Ética e Disciplina da OAB (CED 2015)",
  },
  "lei-drogas": { nome: "Lei de Drogas" },
  "lei-lep": { nome: "Lei de Execução Penal" },
  "lei-maria-penha": { nome: "Lei Maria da Penha" },
  "lei-improbidade": { nome: "Lei de Improbidade Administrativa" },
  "lei-licitacoes": { nome: "Lei de Licitações e Contratos" },
  "estatuto-eca": { nome: "Estatuto da Criança e do Adolescente" },
  "ctb": { nome: "Código de Trânsito Brasileiro" },
  "lei-lindb": {
    nome: "Lei de Introdução às Normas do Direito Brasileiro",
  },
  "lje": { nome: "Lei dos Juizados Especiais" },
  "lei-mandado-seguranca": { nome: "Lei do Mandado de Segurança" },
  "lei-acao-civil-publica": { nome: "Lei da Ação Civil Pública" },
  "lei-abuso-autoridade": { nome: "Lei de Abuso de Autoridade" },
  "lei-crimes-hediondos": { nome: "Lei de Crimes Hediondos" },
  "lei-lavagem-dinheiro": { nome: "Lei de Lavagem de Dinheiro" },
  "estatuto-desarmamento": { nome: "Estatuto do Desarmamento" },
  "lei-interceptacao-telefonica": {
    nome: "Lei de Interceptação Telefônica",
  },
};

const CODIGO_RE = /^[A-Z]{2,}(_[A-Z0-9]+){1,}$/;
const CODIGO_VAZANDO_RE =
  /\b[A-Z]{2,}(_[A-Z]+){1,}\b|tabela_nome|tabela_codigo|artigo_numero|numero_artigo|study_questions|study_flashcards|artigo_ai_cache/;

type Modo = "questoes" | "flashcards" | "licoes" | "mapa_mental";

interface LeiResolvida {
  nome: string;
  codigo: string | null;
  slug: string | null;
  leiId: string | null;
}

class ErroHttp extends Error {
  status: number;
  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

// Chave canonica, mesma regra de src/lib/chaveArtigo.ts.
export function chaveArtigoCanonica(entrada: unknown): string {
  const bruto = String(entrada ?? "").trim();
  if (!bruto) return "";
  const semPrefixo = bruto.replace(/^art(?:igo)?\s*\.?\s*/i, "").trim();
  const m = semPrefixo.match(
    /^(\d[\d.]*\d|\d)\s*[º°o]?\s*(?:[-–—]\s*([A-Za-z]{1,3})|([A-Za-z]{1,3}))?\s*\.?$/,
  );
  if (!m) return semPrefixo;
  const numero = String(parseInt(m[1].replace(/\./g, ""), 10));
  const letra = (m[2] || m[3] || "").toUpperCase();
  const base = Number(numero) >= 1 && Number(numero) <= 9
    ? `${numero}º`
    : numero;
  return letra ? `${base}-${letra}` : base;
}

function variantesChaveArtigo(entrada: unknown): string[] {
  const canonica = chaveArtigoCanonica(entrada);
  if (!canonica) return [];
  const variantes = new Set<string>([canonica]);
  const m = canonica.match(/^(\d+)(º)?(?:-([A-Z]{1,3}))?$/);
  if (m) {
    const numero = m[1];
    const letra = m[3];
    const ordinal = Number(numero) >= 1 && Number(numero) <= 9;
    const comPonto = numero.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
    const bases = [
      numero,
      ordinal ? `${numero}º` : numero,
      ordinal ? `${numero}°` : numero,
      comPonto,
    ];
    for (const base of bases) {
      variantes.add(base);
      if (letra) {
        variantes.add(`${base}-${letra}`);
        variantes.add(`${base} ${letra}`);
        variantes.add(`${base}${letra}`);
        variantes.add(`${base}-${letra.toLowerCase()}`);
      }
    }
  }
  const original = String(entrada ?? "").trim();
  if (original) variantes.add(original);
  return [...variantes];
}

function semAcento(texto: string): string {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();
}

function slugPorNome(nome: string): string | null {
  const alvo = semAcento(nome);
  for (const [slug, lei] of Object.entries(LEIS_FASE1)) {
    if (semAcento(lei.nome) === alvo) return slug;
  }
  return null;
}

function slugPorCodigo(codigo: string): string | null {
  for (const [slug, lei] of Object.entries(LEIS_FASE1)) {
    if (lei.codigo === codigo) return slug;
  }
  return null;
}

function candidatosSlug(entrada: string): string[] {
  const bruto = entrada.trim().toLowerCase();
  const partes = bruto.split("_");
  const head = (partes[0] || "").replace(/\d+$/, "");
  const tail = partes.slice(1).join("-");
  return Array.from(
    new Set(
      [
        bruto,
        bruto.replace(/_/g, "-"),
        head,
        tail,
        tail ? `estatuto-${tail.replace(/^estatuto-?/, "")}` : "",
        tail ? `lei-${tail.replace(/^lei-?/, "")}` : "",
      ].filter(Boolean),
    ),
  );
}

function codigoDaLinhaLei(linha: Record<string, unknown> | null): string | null {
  if (!linha) return null;
  for (const campo of ["codigo", "tabela_codigo", "tabela_nome", "chave"]) {
    const valor = String(linha[campo] ?? "").trim();
    if (CODIGO_RE.test(valor)) return valor;
  }
  return null;
}

async function buscarLeiNoBanco(
  slug: string | null,
  nome: string | null,
  codigo: string | null,
): Promise<Record<string, unknown> | null> {
  const slugs = new Set<string>();
  if (slug) slugs.add(slug);
  if (codigo) candidatosSlug(codigo).forEach((s) => slugs.add(s));
  if (nome) {
    const porNome = slugPorNome(nome);
    if (porNome) slugs.add(porNome);
  }
  if (slugs.size) {
    const { data, error } = await supabase
      .from("vade_mecum_leis")
      .select("*")
      .in("slug", [...slugs])
      .limit(5);
    if (!error && data?.length) {
      const exata = slug
        ? data.find((l: Record<string, unknown>) => l.slug === slug)
        : null;
      return (exata || data[0]) as Record<string, unknown>;
    }
  }
  if (nome) {
    const { data, error } = await supabase
      .from("vade_mecum_leis")
      .select("*")
      .ilike("nome", nome)
      .limit(1);
    if (!error && data?.length) return data[0] as Record<string, unknown>;
  }
  return null;
}

// Resolve as tres formas de identificar a lei: nome por extenso,
// codigo interno e slug. Aceita qualquer uma na entrada e devolve as
// tres, para cada tabela gravar na chave que a tela consulta.
async function resolverLei(body: Record<string, unknown>): Promise<LeiResolvida> {
  const tabelaNome = String(body.tabela_nome ?? "").trim();
  let nome = String(body.lei_nome ?? "").trim() || null;
  let codigo = String(body.lei_codigo ?? body.tabela_codigo ?? "").trim() ||
    null;
  let slug = String(body.lei_slug ?? body.slug ?? "").trim().toLowerCase() ||
    null;

  if (tabelaNome) {
    if (CODIGO_RE.test(tabelaNome)) {
      codigo = codigo || tabelaNome;
    } else if (LEIS_FASE1[tabelaNome.toLowerCase()]) {
      slug = slug || tabelaNome.toLowerCase();
    } else {
      nome = nome || tabelaNome;
    }
  }
  if (slug && LEIS_FASE1[slug]) {
    nome = nome || LEIS_FASE1[slug].nome;
    codigo = codigo || LEIS_FASE1[slug].codigo || null;
  }
  if (nome && !slug) slug = slugPorNome(nome);
  if (codigo && !slug) slug = slugPorCodigo(codigo);
  if (slug && LEIS_FASE1[slug]) {
    nome = nome || LEIS_FASE1[slug].nome;
    codigo = codigo || LEIS_FASE1[slug].codigo || null;
  }

  const linha = await buscarLeiNoBanco(slug, nome, codigo);
  if (linha) {
    slug = slug || String(linha.slug ?? "").trim() || null;
    nome = nome || String(linha.nome ?? "").trim() || null;
    codigo = codigo || codigoDaLinhaLei(linha);
    if (slug && LEIS_FASE1[slug]) {
      nome = nome || LEIS_FASE1[slug].nome;
      codigo = codigo || LEIS_FASE1[slug].codigo || null;
    }
  }

  if (!nome) {
    throw new ErroHttp(
      422,
      "Lei nao resolvida: informe lei_nome por extenso, lei_slug ou lei_codigo conhecido",
    );
  }
  return {
    nome,
    codigo,
    slug,
    leiId: linha ? String(linha.id ?? "") || null : null,
  };
}

async function fetchArticleText(
  lei: LeiResolvida,
  numeroCanonico: string,
): Promise<string> {
  let leiId = lei.leiId;
  if (!leiId) {
    const linha = await buscarLeiNoBanco(lei.slug, lei.nome, lei.codigo);
    leiId = linha ? String(linha.id ?? "") || null : null;
  }
  if (!leiId) {
    throw new ErroHttp(
      422,
      `Lei nao encontrada em vade_mecum_leis: ${lei.nome}. Informe artigo_texto real ou corrija a identificacao da lei`,
    );
  }
  const { data, error } = await supabase
    .from("vade_mecum_artigos")
    .select("numero, texto, epigrafe")
    .eq("lei_id", leiId)
    .in("numero", variantesChaveArtigo(numeroCanonico))
    .order("ordem", { ascending: true })
    .limit(1);
  if (error) {
    throw new ErroHttp(502, `Erro ao ler artigo da VPS: ${error.message}`);
  }
  const row = data?.[0];
  if (!row || !String(row.texto ?? "").trim()) {
    throw new ErroHttp(
      422,
      `Artigo nao encontrado ou sem texto: ${lei.nome}, art. ${numeroCanonico}`,
    );
  }
  let text = `Art. ${row.numero}`;
  if (row.epigrafe) text += `, ${row.epigrafe}`;
  text += `\n${row.texto}`;
  return text;
}

function recusarRevogadoOuVetado(texto: string, lei: LeiResolvida, numero: string) {
  const limpo = texto.trim();
  const semCabecalho = limpo.replace(/^art\.?\s*[^\n]*\n/i, "").trim();
  const alvo = semCabecalho || limpo;
  if (limpo.length < 20 || /^\(?\s*(revogad|vetad)/i.test(alvo)) {
    throw new ErroHttp(
      422,
      `Artigo revogado, vetado ou sem texto util, sem estudo: ${lei.nome}, art. ${numero}`,
    );
  }
}

async function callAi(prompt: string): Promise<string> {
  const model = "gemini-flash-latest";
  const keys = [GEMINI_API_KEY, GEMINI_API_KEY_RESERVA].filter(Boolean);
  // Sem chave direta no ambiente, chama mesmo assim: o geminiFetch
  // cai na Gemini Reserva do OmniRoute. Sem isto a reserva nunca era
  // tentada e a funcao devolvia 503 nenhuma chave configurada.
  if (!keys.length) keys.push("");
  const falhas: string[] = [];

  for (const key of keys) {
    try {
      const res = await geminiFetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${key}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.4,
              maxOutputTokens: 16384,
              responseMimeType: "application/json",
            },
          }),
        },
      );
      if (res.ok) {
        const json = await res.json();
        const raw = json?.candidates?.[0]?.content?.parts
          ?.map((part: { text?: string }) => part.text ?? "")
          .join("")
          .trim() ?? "";
        if (raw) return raw;
        falhas.push("gemini: resposta vazia");
      } else {
        falhas.push(`gemini: HTTP ${res.status}`);
      }
    } catch (e) {
      falhas.push(`gemini: ${e instanceof Error ? e.message : "erro"}`);
    }
  }

  if (LOVABLE_API_KEY) {
    try {
      const resp = await fetch(
        "https://ai.gateway.lovable.dev/v1/chat/completions",
        {
          method: "POST",
          headers: {
            "Lovable-API-Key": LOVABLE_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            model: "google/gemini-2.5-flash-lite",
            response_format: { type: "json_object" },
            messages: [
              {
                role: "system",
                content:
                  "Você é um jurista e professor de Direito. Retorne exclusivamente JSON estrito.",
              },
              { role: "user", content: prompt },
            ],
          }),
        },
      );
      if (resp.ok) {
        const data = await resp.json();
        const text = data?.choices?.[0]?.message?.content ?? "";
        if (text) return text;
        falhas.push("lovable: resposta vazia");
      } else {
        falhas.push(`lovable: HTTP ${resp.status}`);
      }
    } catch (e) {
      falhas.push(`lovable: ${e instanceof Error ? e.message : "erro"}`);
    }
  }

  // Sem generico. IA indisponivel e erro, nunca conteudo de molde.
  throw new ErroHttp(
    503,
    `Provedores de IA indisponiveis, nada gravado. Falhas: ${falhas.join("; ") || "nenhuma chave configurada"}`,
  );
}

function extractJson(raw: string): unknown {
  const cleaned = raw
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  const hasArray = cleaned.includes("[");
  const hasObj = cleaned.includes("{");
  const startChar = hasArray && (!hasObj || cleaned.indexOf("[") < cleaned.indexOf("{"))
    ? "["
    : "{";
  const start = cleaned.indexOf(startChar);
  const end = startChar === "["
    ? cleaned.lastIndexOf("]")
    : cleaned.lastIndexOf("}");
  if (start === -1 || end === -1 || end <= start) {
    throw new Error("Nao foi possivel extrair JSON da resposta da IA");
  }
  return JSON.parse(cleaned.slice(start, end + 1));
}

function listaDe(parsed: unknown, chaves: string[]): unknown[] | null {
  if (Array.isArray(parsed)) return parsed;
  if (parsed && typeof parsed === "object") {
    for (const chave of chaves) {
      const valor = (parsed as Record<string, unknown>)[chave];
      if (Array.isArray(valor)) return valor;
    }
  }
  return null;
}

function textoLimpo(valor: unknown): string {
  return typeof valor === "string" ? valor.trim() : "";
}

function errosConteudo(obj: unknown, codigo: string | null): string[] {
  const erros: string[] = [];
  const bruto = JSON.stringify(obj ?? "");
  if (/[—–]/.test(bruto)) erros.push("conteudo com travessao");
  if (CODIGO_VAZANDO_RE.test(bruto)) {
    erros.push("codigo interno vazando no conteudo");
  }
  if (codigo && bruto.includes(codigo)) {
    erros.push("codigo da lei vazando no conteudo");
  }
  return erros;
}

function validarQuestoes(parsed: unknown, codigo: string | null): string[] {
  const qs = listaDe(parsed, ["questoes", "questions", "data"]);
  if (!qs || qs.length !== 10) {
    return [`questoes: esperado exatamente 10, veio ${qs ? qs.length : "formato invalido"}`];
  }
  const erros: string[] = [];
  const gabaritos: string[] = [];
  qs.forEach((item, i) => {
    const q = (item ?? {}) as Record<string, unknown>;
    const alt = (q.alternativas ?? {}) as Record<string, unknown>;
    const valores = ["A", "B", "C", "D"].map((k) => textoLimpo(alt[k]));
    if (valores.some((v) => !v) || new Set(valores).size !== 4) {
      erros.push(`questao ${i + 1}: alternativas A a D vazias ou repetidas`);
    }
    const gabarito = textoLimpo(q.gabarito).toUpperCase();
    if (!["A", "B", "C", "D"].includes(gabarito)) {
      erros.push(`questao ${i + 1}: gabarito invalido`);
    }
    gabaritos.push(gabarito);
    if (!textoLimpo(q.enunciado)) erros.push(`questao ${i + 1}: enunciado vazio`);
    const comentario = textoLimpo(q.comentario);
    if (!comentario || comentario.length > 280) {
      erros.push(`questao ${i + 1}: comentario vazio ou acima de 280 caracteres`);
    }
    if (!textoLimpo(q.exemplo_pratico)) {
      erros.push(`questao ${i + 1}: exemplo_pratico vazio`);
    }
  });
  if (new Set(gabaritos).size < 3) {
    erros.push(`questoes: gabarito concentrado em ${gabaritos.join("")}, sinal de generico`);
  }
  return [...erros, ...errosConteudo(qs, codigo)];
}

function validarFlashcards(parsed: unknown, codigo: string | null): string[] {
  const cards = listaDe(parsed, ["flashcards", "cards", "data"]);
  if (!cards || cards.length !== 8) {
    return [`flashcards: esperado exatamente 8, veio ${cards ? cards.length : "formato invalido"}`];
  }
  const erros: string[] = [];
  const frentes = new Set<string>();
  cards.forEach((item, i) => {
    const c = (item ?? {}) as Record<string, unknown>;
    const frente = textoLimpo(c.frente);
    const verso = textoLimpo(c.verso);
    if (!frente || frente.length > 140) {
      erros.push(`flashcard ${i + 1}: frente vazia ou acima de 140 caracteres`);
    }
    if (!verso || verso.length > 220) {
      erros.push(`flashcard ${i + 1}: verso vazio ou acima de 220 caracteres`);
    }
    if (!textoLimpo(c.exemplo_pratico)) {
      erros.push(`flashcard ${i + 1}: exemplo_pratico vazio`);
    }
    if (frentes.has(frente)) erros.push(`flashcard ${i + 1}: frente repetida`);
    frentes.add(frente);
  });
  return [...erros, ...errosConteudo(cards, codigo)];
}

const TIPOS_DESAFIO = [
  "complete",
  "monte",
  "certo_errado",
  "caso",
  "identifique_erro",
];

function validarLicoes(parsed: unknown, codigo: string | null): string[] {
  const desafios = listaDe(parsed, ["desafios", "licoes", "data"]);
  if (!desafios || desafios.length !== 8) {
    return [`licoes: esperado exatamente 8 desafios, veio ${desafios ? desafios.length : "formato invalido"}`];
  }
  const erros: string[] = [];
  const tipos = new Set<string>();
  desafios.forEach((item, i) => {
    const d = (item ?? {}) as Record<string, unknown>;
    const tipo = textoLimpo(d.tipo);
    tipos.add(tipo);
    if (!TIPOS_DESAFIO.includes(tipo)) {
      erros.push(`desafio ${i + 1}: tipo invalido ${tipo || "vazio"}`);
    }
    if (!textoLimpo(d.titulo)) erros.push(`desafio ${i + 1}: titulo vazio`);
    if (!textoLimpo(d.enunciado)) erros.push(`desafio ${i + 1}: enunciado vazio`);
    const comentario = textoLimpo(d.comentario);
    if (!comentario || comentario.length > 280) {
      erros.push(`desafio ${i + 1}: comentario vazio ou acima de 280 caracteres`);
    }
    if (tipo === "monte") {
      const fragmentos = Array.isArray(d.fragmentos)
        ? d.fragmentos.map(textoLimpo)
        : [];
      const ordem = Array.isArray(d.ordem) ? d.ordem : [];
      const ordemOk = ordem.length === fragmentos.length &&
        [...ordem].sort((a, b) => Number(a) - Number(b))
          .every((v, idx) => Number(v) === idx);
      if (
        fragmentos.length < 3 || fragmentos.some((f) => !f) ||
        new Set(fragmentos).size !== fragmentos.length || !ordemOk
      ) {
        erros.push(`desafio ${i + 1}: monte com fragmentos ou ordem invalidos`);
      }
    } else if (tipo === "certo_errado") {
      if (typeof d.correta !== "boolean") {
        erros.push(`desafio ${i + 1}: certo_errado sem correta booleana`);
      }
    } else if (TIPOS_DESAFIO.includes(tipo)) {
      const opcoes = Array.isArray(d.opcoes) ? d.opcoes.map(textoLimpo) : [];
      if (
        opcoes.length < 3 || opcoes.length > 4 ||
        opcoes.some((o) => !o) || new Set(opcoes).size !== opcoes.length ||
        !Number.isInteger(d.correta) ||
        Number(d.correta) < 0 || Number(d.correta) >= opcoes.length
      ) {
        erros.push(`desafio ${i + 1}: opcoes ou correta invalidas`);
      }
    }
  });
  for (const tipo of TIPOS_DESAFIO) {
    if (!tipos.has(tipo)) erros.push(`licoes: falta desafio do tipo ${tipo}`);
  }
  return [...erros, ...errosConteudo(desafios, codigo)];
}

function validarMapa(parsed: unknown, codigo: string | null): string[] {
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
    return ["mapa_mental: esperado objeto JSON"];
  }
  const mapa = parsed as Record<string, unknown>;
  const erros: string[] = [];
  if (!textoLimpo(mapa.label)) erros.push("mapa_mental: label vazio");
  if (!Array.isArray(mapa.children) || mapa.children.length < 2) {
    erros.push("mapa_mental: children com menos de 2 itens");
  }
  return [...erros, ...errosConteudo(mapa, codigo)];
}

function validar(modo: Modo, parsed: unknown, codigo: string | null): string[] {
  if (modo === "questoes") return validarQuestoes(parsed, codigo);
  if (modo === "flashcards") return validarFlashcards(parsed, codigo);
  if (modo === "licoes") return validarLicoes(parsed, codigo);
  return validarMapa(parsed, codigo);
}

function normalizar(modo: Modo, parsed: unknown): unknown {
  if (modo === "questoes") return listaDe(parsed, ["questoes", "questions", "data"]);
  if (modo === "flashcards") return listaDe(parsed, ["flashcards", "cards", "data"]);
  if (modo === "licoes") {
    return { desafios: listaDe(parsed, ["desafios", "licoes", "data"]) };
  }
  return parsed;
}

function contagemDe(modo: Modo, dados: unknown): number {
  if (modo === "licoes") {
    const desafios = listaDe(dados, ["desafios"]);
    return desafios ? desafios.length : 0;
  }
  if (Array.isArray(dados)) return dados.length;
  return dados ? 1 : 0;
}

const REGRA_GERAL = `Regras obrigatorias:
- Use somente o texto do artigo abaixo. Nunca invente paragrafo, inciso, pena, prazo, excecao ou requisito que nao esteja no texto.
- Se parte do artigo estiver revogada ou vetada, gere estudo somente do trecho vivo e nunca trate trecho revogado como regra atual.
- Ao citar a lei, use o nome por extenso. Nunca use codigo interno, nome de tabela ou nome de coluna.
- Nunca use travessao. Use virgula ou ponto.
- Direto e reto, sem enrolacao.
- Retorne exclusivamente JSON estrito, sem markdown e sem texto fora do JSON.`;

function montarPrompt(
  modo: Modo,
  lei: LeiResolvida,
  numero: string,
  artigoTexto: string,
): string {
  const base = `${REGRA_GERAL}

LEGISLACAO: ${lei.nome}
ARTIGO ${numero}:
${artigoTexto}`;
  if (modo === "questoes") {
    return `Você é um jurista e professor de Direito sênior, padrão OAB e concursos. Gere exatamente 10 questões didáticas comentadas de múltipla escolha sobre o artigo abaixo, variando caput, parágrafos e incisos quando existirem, e variando a letra do gabarito entre A, B, C e D.

RETORNE EXCLUSIVAMENTE UM ARRAY JSON com 10 objetos contendo:
- "tipo": "multipla_escolha"
- "dispositivo": parte testada, por exemplo "Caput" ou "Parágrafo 1º"
- "enunciado": texto claro da questão
- "alternativas": objeto com chaves "A", "B", "C", "D", todas diferentes e plausíveis
- "gabarito": letra correta, "A", "B", "C" ou "D"
- "comentario": fundamentação curta do gabarito, direto e reto, no máximo 280 caracteres
- "exemplo_pratico": caso concreto ilustrativo, uma frase

${base}`;
  }
  if (modo === "flashcards") {
    return `Você é um jurista e professor de Direito. Gere exatamente 8 flashcards de alto rendimento para memorização do artigo abaixo. Nem mais, nem menos: exatamente 8.

RETORNE EXCLUSIVAMENTE UM ARRAY JSON com 8 objetos contendo:
- "frente": pergunta ou conceito direto, no máximo 140 caracteres
- "verso": resposta curta fundamentada no texto da lei, direto e reto, no máximo 220 caracteres
- "exemplo_pratico": caso hipotético concreto, uma frase

${base}`;
  }
  if (modo === "licoes") {
    return `Você é um jurista e professor de Direito. Gere exatamente 8 desafios de lição sobre o artigo abaixo, cobrindo os 5 tipos: 2 do tipo "complete", 2 do tipo "monte", 2 do tipo "certo_errado", 1 do tipo "caso" e 1 do tipo "identifique_erro".

RETORNE EXCLUSIVAMENTE UM OBJETO JSON no formato {"desafios": [8 objetos]}. Cada desafio contém:
- "tipo": um dos 5 tipos acima
- "titulo": título curto do desafio
- "enunciado": comando claro para o aluno
- "comentario": explicação curta da resposta, direto e reto, no máximo 280 caracteres
E conforme o tipo:
- "complete", "caso" e "identifique_erro": "opcoes" com 4 textos diferentes e "correta" com o índice da opção certa, de 0 a 3. Em "complete", o enunciado traz uma lacuna marcada com ____. Em "caso", o enunciado traz um caso prático curto. Em "identifique_erro", uma das opções é a afirmação errada e "correta" aponta para ela, com o enunciado pedindo para identificar o erro.
- "certo_errado": "correta" booleana, true se a afirmação do enunciado está certa, false se está errada.
- "monte": "fragmentos" com 3 a 5 trechos diferentes que montam uma frase fiel ao artigo, embaralhados, e "ordem" com os índices dos fragmentos na ordem certa de leitura.

${base}`;
  }
  return `Você é um professor de Direito brasileiro especialista em mapas mentais. Gere um mapa mental hierárquico do artigo abaixo em JSON:
{
  "label": "Art. ${numero}, resumo",
  "explicacao": "Breve explicação do artigo, 1 a 2 frases",
  "exemplo": "Exemplo prático concreto",
  "children": [
    {"label": "Conceito 1", "explicacao": "Explicação curta", "exemplo": "Exemplo", "children": []}
  ]
}

${base}`;
}

function chaveEscrita(
  modo: Modo,
  lei: LeiResolvida,
  numero: string,
): { tabela: string; coluna: string; nomeChave: string } {
  if (modo === "questoes") {
    return { tabela: "study_questions", coluna: "questions", nomeChave: lei.nome };
  }
  if (!lei.codigo) {
    throw new ErroHttp(
      422,
      `Codigo interno da lei nao provado para ${lei.nome}. Informe lei_codigo conferido na tela antes de gravar flashcards ou licoes`,
    );
  }
  if (modo === "flashcards") {
    return { tabela: "study_flashcards", coluna: "cards", nomeChave: lei.codigo };
  }
  return { tabela: "artigo_ai_cache", coluna: "conteudo", nomeChave: lei.codigo };
}

async function lerCache(
  modo: Modo,
  lei: LeiResolvida,
  numero: string,
): Promise<unknown | null> {
  const { tabela, coluna, nomeChave } = chaveEscrita(modo, lei, numero);
  const variantes = variantesChaveArtigo(numero);
  // Leitura aceita nome e codigo, escrita so na chave canonica da tabela.
  const nomes = Array.from(
    new Set([nomeChave, lei.nome, lei.codigo].filter(Boolean) as string[]),
  );
  let query = supabase.from(tabela).select(
    modo === "questoes" || modo === "flashcards"
      ? `${coluna}, tabela_nome, artigo_numero`
      : `${coluna}, tabela_codigo, numero_artigo`,
  );
  if (modo === "questoes" || modo === "flashcards") {
    query = query.in("tabela_nome", nomes).in("artigo_numero", variantes);
  } else {
    query = query
      .in("tabela_codigo", nomes)
      .in("numero_artigo", variantes)
      .eq("tipo", modo === "licoes" ? "licoes" : "mapa_mental");
  }
  const { data, error } = await query.limit(10);
  if (error) {
    throw new ErroHttp(502, `Erro ao consultar cache na VPS: ${error.message}`);
  }
  if (!data?.length) return null;
  const linhas = data as unknown as Record<string, unknown>[];
  const ordenadas = [...linhas].sort((a, b) => {
    const canonicaA = String(a.artigo_numero ?? a.numero_artigo ?? "") === numero &&
      String(a.tabela_nome ?? a.tabela_codigo ?? "") === nomeChave;
    const canonicaB = String(b.artigo_numero ?? b.numero_artigo ?? "") === numero &&
      String(b.tabela_nome ?? b.tabela_codigo ?? "") === nomeChave;
    return Number(canonicaB) - Number(canonicaA);
  });
  for (const linha of ordenadas) {
    let valor: unknown = linha[coluna];
    if (typeof valor === "string") {
      try {
        valor = JSON.parse(valor);
      } catch {
        continue;
      }
    }
    const normalizado = normalizar(modo, valor);
    // Cache so vale se passar na mesma validacao da geracao. Linha
    // generica antiga, de 5 itens, reprova e e regenerada por cima.
    if (normalizado && validar(modo, normalizado, lei.codigo).length === 0) {
      return normalizado;
    }
  }
  return null;
}

async function gravarEConferir(
  modo: Modo,
  lei: LeiResolvida,
  numero: string,
  dados: unknown,
): Promise<{ count: number; tabela: string; chave: string }> {
  const { tabela, coluna, nomeChave } = chaveEscrita(modo, lei, numero);
  const linhaBase: Record<string, unknown> =
    modo === "questoes" || modo === "flashcards"
      ? { tabela_nome: nomeChave, artigo_numero: numero }
      : {
        tabela_codigo: nomeChave,
        numero_artigo: numero,
        tipo: modo === "licoes" ? "licoes" : "mapa_mental",
      };
  const onConflict = modo === "questoes" || modo === "flashcards"
    ? "tabela_nome,artigo_numero"
    : "tabela_codigo,numero_artigo,tipo";

  // conteudo pode ser jsonb ou text conforme o esquema real da VPS.
  // Tenta objeto e, se o banco recusar o tipo, tenta texto JSON. O
  // erro final nunca e engolido.
  const tentativas: unknown[] = tabela === "artigo_ai_cache"
    ? [dados, JSON.stringify(dados)]
    : [dados];
  let ultimoErro = "";
  let gravou = false;
  for (const valor of tentativas) {
    const { error } = await supabase
      .from(tabela)
      .upsert({ ...linhaBase, [coluna]: valor }, { onConflict });
    if (!error) {
      gravou = true;
      break;
    }
    ultimoErro = error.message;
  }
  if (!gravou) {
    throw new ErroHttp(
      502,
      `Erro ao gravar em ${tabela} na VPS, nada confirmado: ${ultimoErro}`,
    );
  }

  // Consulta de volta na chave canonica exata da escrita.
  let query = supabase.from(tabela).select(coluna);
  if (modo === "questoes" || modo === "flashcards") {
    query = query.eq("tabela_nome", nomeChave).eq("artigo_numero", numero);
  } else {
    query = query
      .eq("tabela_codigo", nomeChave)
      .eq("numero_artigo", numero)
      .eq("tipo", modo === "licoes" ? "licoes" : "mapa_mental");
  }
  const { data, error } = await query.limit(1).maybeSingle();
  if (error) {
    throw new ErroHttp(
      502,
      `Gravou mas a consulta de volta falhou em ${tabela}: ${error.message}`,
    );
  }
  let valor: unknown = (data as Record<string, unknown> | null)?.[coluna];
  if (typeof valor === "string") {
    try {
      valor = JSON.parse(valor);
    } catch {
      valor = null;
    }
  }
  const normalizado = normalizar(modo, valor);
  const erros = normalizado
    ? validar(modo, normalizado, lei.codigo)
    : ["consulta de volta vazia"];
  if (erros.length) {
    throw new ErroHttp(
      502,
      `Consulta de volta reprovou em ${tabela}: ${erros.join("; ")}`,
    );
  }
  return {
    count: contagemDe(modo, normalizado),
    tabela,
    chave: `${nomeChave} art. ${numero}`,
  };
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return jsonResponse({ error: "Metodo nao permitido, use POST" }, 405);
  }

  try {
    const body = (await req.json().catch(() => ({}))) as Record<
      string,
      unknown
    >;
    const modoBruto = String(body.mode ?? body.modo ?? "").trim();
    const artigoNumero = body.artigo_numero ?? body.numero_artigo;
    const temLei = Boolean(
      body.tabela_nome || body.lei_nome || body.lei_codigo ||
        body.tabela_codigo || body.lei_slug || body.slug,
    );
    if (!temLei || !artigoNumero || !modoBruto) {
      return jsonResponse(
        {
          error:
            "Parâmetros obrigatórios: tabela_nome, artigo_numero, mode",
        },
        400,
      );
    }
    const modos: Modo[] = ["questoes", "flashcards", "licoes", "mapa_mental"];
    if (!modos.includes(modoBruto as Modo)) {
      return jsonResponse(
        { error: `mode invalido: ${modoBruto}. Use questoes, flashcards, licoes ou mapa_mental` },
        400,
      );
    }
    const modo = modoBruto as Modo;
    const numero = chaveArtigoCanonica(artigoNumero);
    if (!numero) {
      return jsonResponse({ error: "artigo_numero invalido" }, 400);
    }
    const lei = await resolverLei(body);
    const forcar = body.force === true || body.regenerar === true;

    if (!forcar) {
      const cache = await lerCache(modo, lei, numero);
      if (cache) {
        return jsonResponse({
          data: modo === "licoes"
            ? (cache as { desafios: unknown }).desafios
            : cache,
          cached: true,
          saved: true,
          count: contagemDe(modo, cache),
          mode: modo,
          lei_nome: lei.nome,
          lei_codigo: lei.codigo,
          artigo_numero: numero,
        });
      }
    }

    let artigoTexto = textoLimpo(body.artigo_texto);
    if (!artigoTexto) {
      artigoTexto = await fetchArticleText(lei, numero);
    }
    recusarRevogadoOuVetado(artigoTexto, lei, numero);

    const prompt = montarPrompt(modo, lei, numero, artigoTexto);
    let dados: unknown = null;
    let erros: string[] = [];
    for (let tentativa = 1; tentativa <= 2; tentativa++) {
      const promptTentativa = tentativa === 1
        ? prompt
        : `${prompt}\n\nA resposta anterior foi reprovada nestes pontos, corrija todos: ${erros.join("; ")}`;
      const raw = await callAi(promptTentativa);
      let parsed: unknown;
      try {
        parsed = extractJson(raw);
      } catch (e) {
        erros = [e instanceof Error ? e.message : "JSON invalido"];
        continue;
      }
      dados = normalizar(modo, parsed);
      erros = dados
        ? validar(modo, dados, lei.codigo)
        : [`${modo}: formato de saida invalido`];
      if (erros.length === 0) break;
    }
    if (!dados || erros.length) {
      return jsonResponse(
        {
          error: `Saida da IA reprovada na validacao, nada gravado: ${erros.join("; ")}`,
          saved: false,
        },
        502,
      );
    }

    const prova = await gravarEConferir(modo, lei, numero, dados);
    return jsonResponse({
      data: modo === "licoes"
        ? (dados as { desafios: unknown }).desafios
        : dados,
      cached: false,
      saved: true,
      count: prova.count,
      mode: modo,
      lei_nome: lei.nome,
      lei_codigo: lei.codigo,
      artigo_numero: numero,
      tabela: prova.tabela,
      chave: prova.chave,
    });
  } catch (err) {
    if (err instanceof ErroHttp) {
      return jsonResponse({ error: err.message, saved: false }, err.status);
    }
    console.error("gerar-estudo error:", err);
    return jsonResponse(
      {
        error: err instanceof Error ? err.message : "Erro interno",
        saved: false,
      },
      500,
    );
  }
});
