import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { haptic } from '@/lib/nativeHaptics';

// Apresentação das abas do artigo, sistema único aprovado por Mason em
// 2026-12-16: leitura elegante e organizada, cor da área só como filete
// fino, sem degradê, sem arco-íris e sem caixa dentro de caixa.
// O conteúdo gravado e os marcadores internos não mudam, só a apresentação.

const MARKER_LINE = /^\s*-{2,4}\s*[A-ZÁÉÍÓÚÇ_]+\s*-{2,4}\s*$/gim;

function cleanMarkers(text: string): string {
  return (text || '').replace(MARKER_LINE, '').replace(/\n{3,}/g, '\n\n').trim();
}

function computedFontSize(fontSize?: number): number {
  const base = fontSize ? Math.round(fontSize * 0.94) : 15;
  return Math.max(14, Math.min(base, 19));
}

const CopyIconButton: React.FC<{ text: string; label: string; toastMsg: string }> = ({
  text,
  label,
  toastMsg,
}) => {
  const [copied, setCopied] = useState(false);
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={() => {
        navigator.clipboard.writeText(cleanMarkers(text));
        setCopied(true);
        haptic.selection();
        toast.success(toastMsg);
        setTimeout(() => setCopied(false), 2000);
      }}
      className="shrink-0 w-9 h-9 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-secondary/70 transition-colors"
    >
      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
    </button>
  );
};

function extractText(node: React.ReactNode): string {
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(extractText).join('');
  if (React.isValidElement(node)) {
    return extractText((node.props as { children?: React.ReactNode }).children);
  }
  return '';
}

// Texto corrido das abas: parágrafos legíveis, negrito no texto e citação
// do artigo com filete fino e fundo neutro discreto.
const MarkdownText: React.FC<{ children: string; fontSize?: number; className?: string }> = ({
  children,
  fontSize,
  className = '',
}) => (
  <div
    className={`font-body break-words text-foreground/90 leading-[1.75] [&_strong]:text-foreground [&_strong]:font-semibold [&_ul]:my-3 [&_ul]:pl-5 [&_ul]:list-disc [&_li]:my-1.5 [&_li]:marker:text-primary [&_ol]:my-3 [&_ol]:pl-5 [&_ol]:list-decimal [&_a]:text-primary [&_a]:underline [&_a]:underline-offset-2 ${className}`}
    style={fontSize ? { fontSize: `${fontSize}px` } : undefined}
  >
    <ReactMarkdown
      components={{
        p: ({ children: pChildren }) => {
          const text = extractText(pChildren).trim();
          const isQuote = /^["“]/.test(text) && text.length > 40;
          if (isQuote) {
            return (
              <blockquote className="my-4 border-l-2 border-primary/70 bg-secondary/30 rounded-r-xl px-4 py-3 font-legal italic text-foreground/95">
                {pChildren}
              </blockquote>
            );
          }
          return <p className="my-3 first:mt-0 last:mb-0">{pChildren}</p>;
        },
        blockquote: ({ children: bqChildren }) => (
          <blockquote className="my-4 border-l-2 border-primary/70 bg-secondary/30 rounded-r-xl px-4 py-3 font-legal italic text-foreground/95 [&_p]:my-0">
            {bqChildren}
          </blockquote>
        ),
        h2: ({ children: hChildren }) => (
          <h3 className="font-card font-bold text-foreground text-[1.05em] mt-6 mb-2 first:mt-0">
            {hChildren}
          </h3>
        ),
        h3: ({ children: hChildren }) => (
          <h4 className="font-card font-semibold text-foreground text-[1em] mt-5 mb-1.5 first:mt-0">
            {hChildren}
          </h4>
        ),
      }}
    >
      {cleanMarkers(children)}
    </ReactMarkdown>
  </div>
);

const SectionLabel: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
    {children}
  </span>
);

const fadeIn = (idx = 0) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.2, delay: Math.min(idx, 6) * 0.03 },
});

// ─────────────────────────────────────────────────────────────────────────────
// 1. ABA IDEIA, frase de impacto limpa, sem degradê
// ─────────────────────────────────────────────────────────────────────────────

interface IdeiaTabContentProps {
  content: string;
  artigoNumero?: string;
  fontSize?: number;
}

export const IdeiaTabContent: React.FC<IdeiaTabContentProps> = ({
  content,
  artigoNumero,
  fontSize = 16,
}) => {
  const size = computedFontSize(fontSize);
  const formattedNumero = artigoNumero
    ? artigoNumero.toLowerCase().startsWith('art')
      ? artigoNumero
      : `Art. ${artigoNumero}`
    : null;

  return (
    <motion.div {...fadeIn()} className="max-w-2xl mx-auto px-1 sm:px-2 py-2 sm:py-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 pt-1">
          <span className="w-8 h-[3px] rounded-full bg-primary shrink-0" aria-hidden />
          <SectionLabel>Ideia central{formattedNumero ? ` · ${formattedNumero}` : ''}</SectionLabel>
        </div>
        <CopyIconButton text={content} label="Copiar ideia central" toastMsg="Ideia central copiada!" />
      </div>
      <div
        className="mt-5 font-title text-foreground leading-[1.55] [&_strong]:font-bold [&_p]:my-0"
        style={{ fontSize: `${Math.round(size * 1.28)}px` }}
      >
        <ReactMarkdown>{cleanMarkers(content)}</ReactMarkdown>
      </div>
    </motion.div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. ABA EXPLICAÇÃO, leitura contínua
// ─────────────────────────────────────────────────────────────────────────────

interface ExplicacaoTabContentProps {
  content: string;
  artigoNumero?: string;
  fontSize?: number;
}

interface ExplicacaoBloco {
  titulo: string;
  corpo: string;
  destaque: boolean;
}

function parseExplicacao(content: string): { intro: string; blocos: ExplicacaoBloco[] } {
  if (!content) return { intro: '', blocos: [] };
  const rawParts = content.includes('---SECAO---')
    ? content.split('---SECAO---')
    : content.split(/\n(?=## )/);
  const parts = rawParts.map((s) => s.trim()).filter(Boolean);
  let intro = '';
  const blocos: ExplicacaoBloco[] = [];

  parts.forEach((part, i) => {
    const lines = part.split('\n');
    const titleIdx = lines.findIndex((l) => /^#{2,3}\s+/.test(l) || /^\*\*[^*]+\*\*\s*$/.test(l.trim()));
    if (i === 0 && titleIdx === -1) {
      intro = part;
      return;
    }
    const rawTitle =
      titleIdx >= 0
        ? lines[titleIdx].replace(/^#{2,3}\s*/, '').replace(/^\*\*/, '').replace(/\*\*$/, '').trim()
        : '';
    const body = lines.filter((_, li) => li !== titleIdx).join('\n').trim();
    blocos.push({
      titulo: rawTitle.replace(/^\d+\.\s*/, ''),
      corpo: body || part,
      destaque: /pegadinha|armadilha|erro mais comum/i.test(rawTitle),
    });
  });

  if (blocos.length === 0 && intro) return { intro: '', blocos: [{ titulo: '', corpo: intro, destaque: false }] };
  return { intro, blocos };
}

export const ExplicacaoTabContent: React.FC<ExplicacaoTabContentProps> = ({
  content,
  fontSize = 16,
}) => {
  const size = computedFontSize(fontSize);
  const { intro, blocos } = React.useMemo(() => parseExplicacao(content), [content]);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      {intro && (
        <MarkdownText fontSize={size} className="text-muted-foreground pb-2">
          {intro.replace(/explica[çc][ãa]o\s+detalhada/gi, 'explicação conceitual e fundamentos')}
        </MarkdownText>
      )}
      {blocos.map((bloco, idx) => (
        <motion.section
          key={idx}
          {...fadeIn(idx)}
          className={idx > 0 || intro ? 'mt-8 pt-7 border-t border-border/50' : 'pt-1'}
        >
          {bloco.titulo && (
            <div className="flex items-start justify-between gap-3 mb-3">
              <h3 className="font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug flex items-baseline gap-2.5 min-w-0">
                <span className="text-primary text-sm font-bold shrink-0">
                  {String(idx + 1).padStart(2, '0')}
                </span>
                <span>{bloco.titulo}</span>
              </h3>
              <CopyIconButton
                text={`${bloco.titulo}\n\n${bloco.corpo}`}
                label="Copiar trecho da explicação"
                toastMsg="Trecho copiado!"
              />
            </div>
          )}
          {bloco.destaque ? (
            <div className="border-l-2 border-primary/70 pl-4 sm:pl-5">
              <MarkdownText fontSize={size}>{bloco.corpo}</MarkdownText>
            </div>
          ) : (
            <MarkdownText fontSize={size}>{bloco.corpo}</MarkdownText>
          )}
        </motion.section>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 3. ABA RAIO-X, trecho a trecho escaneável
// ─────────────────────────────────────────────────────────────────────────────

interface TrechoData {
  title: string;
  textoOficial?: string;
  explicacao?: string;
  porque?: string;
  palavras: Array<{
    termo: string;
    significado?: string;
    porque?: string;
    outra?: string;
  }>;
}

function fieldAfter(part: string, labelPattern: string): string {
  const re = new RegExp(
    `-\\s*\\*\\*${labelPattern}\\*\\*:\\s*([\\s\\S]*?)(?=\\n-\\s*\\*\\*|\\n---|$)`,
    'i'
  );
  const m = part.match(re);
  return m ? m[1].trim() : '';
}

function parseDesdobramentoText(text: string): TrechoData[] {
  if (!text) return [];
  const parts = text.split('---TRECHO---').filter((p) => p.trim());
  if (parts.length === 0) {
    return [{ title: 'Raio-X do artigo', explicacao: cleanMarkers(text), palavras: [] }];
  }

  return parts.map((part, idx) => {
    const titleLine = part.split('\n').find((l) => l.startsWith('## '));
    const title = titleLine ? titleLine.replace(/^##\s*/, '').trim() : `Trecho ${idx + 1}`;

    const textoMatch = part.match(
      /\*\*Texto(?:\s+oficial)?\*\*:\s*([\s\S]*?)(?=\n###|\n---PALAVRA---|$)/i
    );
    const textoOficial = textoMatch
      ? textoMatch[1].trim().replace(/^["“]|["”]$/g, '').trim()
      : '';

    const expMatch = part.match(/###\s*Explicação[^\n]*\n([\s\S]*?)(?=\n###|\n---PALAVRA---|$)/i);
    const pqMatch = part.match(
      /###\s*Por que a lei fez assim\??\s*\n([\s\S]*?)(?=\n###|\n---PALAVRA---|$)/i
    );

    const palavras: TrechoData['palavras'] = [];
    for (const p of part.split('---PALAVRA---').slice(1)) {
      const termoMatch = p.match(/\*\*Palavra\*\*:\s*([^\n]+)/i);
      if (!termoMatch) continue;
      palavras.push({
        termo: termoMatch[1].replace(/["“”']/g, '').trim(),
        significado: fieldAfter(p, 'O que significa aqui') || undefined,
        porque: fieldAfter(p, 'Por que a lei escolheu esta palavra') || undefined,
        outra: fieldAfter(p, 'E se fosse outra\\??') || undefined,
      });
    }

    const explicacao = expMatch ? expMatch[1].trim() : '';
    return {
      title,
      textoOficial: textoOficial || undefined,
      explicacao:
        explicacao ||
        (!textoOficial && !pqMatch && palavras.length === 0 ? cleanMarkers(part) : undefined),
      porque: pqMatch ? pqMatch[1].trim() : undefined,
      palavras,
    };
  });
}

interface DesdobramentoTabContentProps {
  content: string;
  fontSize?: number;
}

export const DesdobramentoTabContent: React.FC<DesdobramentoTabContentProps> = ({
  content,
  fontSize = 15,
}) => {
  const size = computedFontSize(fontSize);
  const trechos = React.useMemo(() => parseDesdobramentoText(content), [content]);

  const copyText = (t: TrechoData) => {
    const parts: string[] = [t.title];
    if (t.textoOficial) parts.push(`Texto oficial:\n"${t.textoOficial}"`);
    if (t.explicacao) parts.push(`Explicação:\n${t.explicacao}`);
    if (t.porque) parts.push(`Por que a lei fez assim:\n${t.porque}`);
    if (t.palavras.length > 0) {
      parts.push(
        'Palavra por palavra:\n' +
          t.palavras
            .map((p) =>
              [
                `• ${p.termo}`,
                p.significado ? `  Significado: ${p.significado}` : '',
                p.porque ? `  Por que a lei escolheu: ${p.porque}` : '',
                p.outra ? `  E se fosse outra: ${p.outra}` : '',
              ]
                .filter(Boolean)
                .join('\n')
            )
            .join('\n')
      );
    }
    return parts.join('\n\n');
  };

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      {trechos.map((t, idx) => (
        <motion.section
          key={idx}
          {...fadeIn(idx)}
          className={idx > 0 ? 'mt-10 pt-8 border-t border-border/50' : 'pt-1'}
        >
          <div className="flex items-start justify-between gap-3">
            <h3 className="font-card font-bold text-foreground text-lg sm:text-xl leading-snug flex items-baseline gap-2.5 min-w-0">
              <span className="text-primary text-sm font-bold shrink-0">
                {String(idx + 1).padStart(2, '0')}
              </span>
              <span>{t.title}</span>
            </h3>
            <CopyIconButton
              text={copyText(t)}
              label="Copiar análise do trecho"
              toastMsg="Trecho do Raio-X copiado!"
            />
          </div>

          {t.textoOficial && (
            <blockquote className="mt-4 border-l-2 border-primary/70 bg-secondary/30 rounded-r-xl px-4 py-3.5">
              <SectionLabel>Texto oficial</SectionLabel>
              <p
                className="mt-1.5 font-legal italic text-foreground/95 leading-[1.7]"
                style={{ fontSize: `${size}px` }}
              >
                “{t.textoOficial}”
              </p>
            </blockquote>
          )}

          {t.explicacao && (
            <div className="mt-5">
              <MarkdownText fontSize={size}>{t.explicacao}</MarkdownText>
            </div>
          )}

          {t.porque && (
            <div className="mt-6">
              <SectionLabel>Por que a lei fez assim</SectionLabel>
              <div className="mt-2">
                <MarkdownText fontSize={size}>{t.porque}</MarkdownText>
              </div>
            </div>
          )}

          {t.palavras.length > 0 && (
            <div className="mt-7">
              <div className="flex items-baseline justify-between gap-3">
                <SectionLabel>Palavra por palavra</SectionLabel>
                <span className="text-[11px] text-muted-foreground">
                  {t.palavras.length} {t.palavras.length === 1 ? 'expressão' : 'expressões'}
                </span>
              </div>
              <dl className="mt-2 divide-y divide-border/50">
                {t.palavras.map((p, pIdx) => (
                  <div key={pIdx} className="py-4 first:pt-3 last:pb-0">
                    <dt className="font-card font-bold text-foreground text-[15px] sm:text-base">
                      {p.termo}
                    </dt>
                    {p.significado && (
                      <dd className="mt-1.5">
                        <MarkdownText fontSize={size}>{p.significado}</MarkdownText>
                      </dd>
                    )}
                    {p.porque && (
                      <dd className="mt-2.5 text-muted-foreground">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                          Por que esta palavra ·{' '}
                        </span>
                        <span className="font-body leading-[1.7]" style={{ fontSize: `${size}px` }}>
                          {cleanMarkers(p.porque)}
                        </span>
                      </dd>
                    )}
                    {p.outra && (
                      <dd className="mt-2 text-muted-foreground">
                        <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">
                          E se fosse outra ·{' '}
                        </span>
                        <span
                          className="font-body italic leading-[1.7]"
                          style={{ fontSize: `${size}px` }}
                        >
                          {cleanMarkers(p.outra)}
                        </span>
                      </dd>
                    )}
                  </div>
                ))}
              </dl>
            </div>
          )}
        </motion.section>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 4. ABA JURISPRUDÊNCIA, mesmo sistema, fonte sempre visível
// ─────────────────────────────────────────────────────────────────────────────

interface JulgadoData {
  titulo: string;
  fonte: string;
  ano?: string;
  caso?: string;
  decisao?: string;
  importancia?: string;
  fonteOficial?: string;
  link?: string;
}

function parseJurisprudenciaText(text: string): JulgadoData[] {
  if (!text) return [];
  const parts = text.split('---JULGADO---').filter((p) => p.trim());
  if (parts.length === 0) {
    return [{ titulo: 'Precedente relevante', fonte: 'Tribunais superiores', caso: cleanMarkers(text) }];
  }

  return parts.map((part, idx) => {
    const titleLine = part.split('\n').find((l) => l.startsWith('## '));
    const titulo = titleLine
      ? titleLine.replace(/^##\s*/, '').trim()
      : `Precedente ${idx + 1}`;

    let fonte = 'Tribunais superiores';
    if (/STF|Supremo/i.test(titulo)) fonte = 'STF';
    else if (/STJ|Superior Tribunal de Justiça/i.test(titulo)) fonte = 'STJ';
    else if (/Constituição/i.test(titulo)) fonte = 'Constituição Federal';
    else if (/Convenção|Tratado/i.test(titulo)) fonte = 'Tratado internacional';
    else if (/Súmula/i.test(titulo)) fonte = 'Súmula';
    else {
      const prefix = titulo.split(/\s[-–]\s/)[0]?.trim();
      if (prefix && prefix.length <= 40) fonte = prefix;
    }

    const anoMatch = titulo.match(/\b(19\d{2}|20\d{2})\b/);
    const fonteOficial =
      fieldAfter(part, 'Fonte oficial') || fieldAfter(part, 'Ler a decisão[^*]*') || '';
    const urlMatch = fonteOficial.match(/https?:\/\/[^\s)]+/i) || part.match(/https?:\/\/[^\s)]+/i);

    return {
      titulo,
      fonte,
      ano: anoMatch ? anoMatch[1] : undefined,
      caso: fieldAfter(part, 'O\\s*Caso') || undefined,
      decisao: fieldAfter(part, 'A\\s*Decisão') || undefined,
      importancia: fieldAfter(part, 'Por que importa[^*]*') || undefined,
      fonteOficial: fonteOficial || undefined,
      link: urlMatch ? urlMatch[0] : undefined,
    };
  });
}

interface JurisprudenciaTabContentProps {
  content: string;
  tabelaNome?: string;
  artigoNumero?: string;
  onExploreMore?: () => void;
  fontSize?: number;
}

export const JurisprudenciaTabContent: React.FC<JurisprudenciaTabContentProps> = ({
  content,
  onExploreMore,
  fontSize = 15,
}) => {
  const size = computedFontSize(fontSize);
  const julgados = React.useMemo(() => parseJurisprudenciaText(content), [content]);

  const copyText = (j: JulgadoData) =>
    [
      j.titulo,
      j.caso ? `O caso:\n${j.caso}` : '',
      j.decisao ? `A decisão:\n${j.decisao}` : '',
      j.importancia ? `Por que importa para o artigo:\n${j.importancia}` : '',
      j.fonteOficial ? `Fonte oficial: ${j.fonteOficial}` : '',
    ]
      .filter(Boolean)
      .join('\n\n');

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      <div className="flex items-baseline justify-between gap-3 pt-1">
        <SectionLabel>Precedentes e normas relacionadas</SectionLabel>
        <span className="text-[11px] text-muted-foreground shrink-0">
          {julgados.length} {julgados.length === 1 ? 'item' : 'itens'}
        </span>
      </div>

      {julgados.map((j, idx) => (
        <motion.article
          key={idx}
          {...fadeIn(idx)}
          className="mt-7 pt-7 border-t border-border/50 first:mt-5 first:pt-0 first:border-t-0"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                {j.fonte}
                {j.ano ? <span className="text-muted-foreground"> · {j.ano}</span> : null}
              </p>
              <h3 className="mt-1.5 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                {j.titulo}
              </h3>
            </div>
            <CopyIconButton
              text={copyText(j)}
              label="Copiar jurisprudência"
              toastMsg="Jurisprudência copiada!"
            />
          </div>

          {j.caso && (
            <div className="mt-4">
              <SectionLabel>O caso</SectionLabel>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.caso}</MarkdownText>
              </div>
            </div>
          )}

          {j.decisao && (
            <div className="mt-5 border-l-2 border-primary/70 pl-4 sm:pl-5">
              <SectionLabel>A decisão</SectionLabel>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.decisao}</MarkdownText>
              </div>
            </div>
          )}

          {j.importancia && (
            <div className="mt-5">
              <SectionLabel>Por que importa para o artigo</SectionLabel>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.importancia}</MarkdownText>
              </div>
            </div>
          )}

          {j.fonteOficial && (
            <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground/70">Fonte oficial: </span>
              {j.link ? (
                <>
                  {cleanMarkers(j.fonteOficial.replace(j.link, '').trim())}{' '}
                  <a
                    href={j.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-primary font-medium hover:underline underline-offset-2"
                  >
                    Ler a fonte <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </>
              ) : (
                cleanMarkers(j.fonteOficial)
              )}
            </p>
          )}
        </motion.article>
      ))}

      {onExploreMore && (
        <div className="mt-10 pt-7 border-t border-border/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="font-card font-bold text-sm text-foreground">
              Quer ver todos os acórdãos e súmulas?
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Explore a busca completa de jurisprudência deste artigo no aplicativo.
            </p>
          </div>
          <button
            type="button"
            onClick={onExploreMore}
            className="shrink-0 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-full bg-primary text-primary-foreground font-semibold text-xs hover:bg-primary/90 transition-colors"
          >
            Ver no Radar Juris <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 5. ABA EXEMPLO, caso leve com conclusão separada
// ─────────────────────────────────────────────────────────────────────────────

interface ExemploData {
  titulo: string;
  cena: string;
  conclusao?: string;
}

const CONCLUSION_START =
  /^(Pelo art|Pela regra|Por isso|Portanto|Logo,|Assim,|Aplica-se|Não se aplica|Conclui-se|O resultado|Nesse caso, a lei|Diante disso)/i;

function splitSceneConclusion(text: string): { cena: string; conclusao?: string } {
  const paragraphs = text.split(/\n\s*\n/).map((p) => p.trim()).filter(Boolean);
  if (paragraphs.length >= 2) {
    return {
      cena: paragraphs.slice(0, -1).join('\n\n'),
      conclusao: paragraphs[paragraphs.length - 1],
    };
  }
  const single = paragraphs[0] || text.trim();
  const sentences = single.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ])/);
  const cut = sentences.findIndex((s, i) => i > 0 && CONCLUSION_START.test(s.trim()));
  if (cut > 0) {
    return {
      cena: sentences.slice(0, cut).join(' '),
      conclusao: sentences.slice(cut).join(' '),
    };
  }
  return { cena: single };
}

function parseExemploText(text: string): ExemploData[] {
  if (!text) return [];
  const normalized = text.replace(/^(?:-{2,4}\s*EXEMPLO\s*-{2,4})/gim, '---SPLIT_EXEMPLO---');
  const parts = normalized.split('---SPLIT_EXEMPLO---').map((p) => p.trim()).filter(Boolean);
  const list = parts.length > 0 ? parts : [cleanMarkers(text)];

  return list.map((part, idx) => {
    const cleanPart = part.replace(/^(?:-{2,4}\s*EXEMPLO\s*-{2,4})\s*/gim, '').trim();
    const lines = cleanPart.split('\n');
    const titleIdx = lines.findIndex(
      (l) => /^##\s+/i.test(l) || /^\*\*(?:Caso Prático|Exemplo)[^*]*\*\*/i.test(l)
    );
    let titulo = `Caso prático ${idx + 1}`;
    let contentLines = lines;
    if (titleIdx !== -1) {
      titulo =
        lines[titleIdx]
          .replace(/^##\s*/, '')
          .replace(/^\*\*/, '')
          .replace(/\*\*.*$/, '')
          .replace(/^Exemplo\s*\d+\s*[:.-]\s*/i, '')
          .trim() || titulo;
      contentLines = lines.filter((_, i) => i !== titleIdx);
    }
    const rest = contentLines.join('\n').trim();
    const desfechoMatch = rest.match(
      /(?:###\s*Desfecho\s*[jJ]urídico|\*\*Desfecho\s*[jJ]urídico\*\*:?)\s*([\s\S]*)$/i
    );
    if (desfechoMatch && desfechoMatch.index !== undefined) {
      return {
        titulo,
        cena: rest.substring(0, desfechoMatch.index).trim(),
        conclusao: desfechoMatch[1].trim() || undefined,
      };
    }
    const { cena, conclusao } = splitSceneConclusion(rest);
    return { titulo, cena, conclusao };
  });
}

interface ExemploTabContentProps {
  content: string;
  artigoNumero?: string;
  fontSize?: number;
}

export const ExemploTabContent: React.FC<ExemploTabContentProps> = ({
  content,
  fontSize = 15,
}) => {
  const size = computedFontSize(fontSize);
  const exemplos = React.useMemo(() => parseExemploText(content), [content]);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2 space-y-5">
      {exemplos.map((ex, idx) => (
        <motion.article
          key={idx}
          {...fadeIn(idx)}
          className="rounded-3xl border border-border/60 bg-card/60 px-5 py-5 sm:px-6 sm:py-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-primary">
                Caso {idx + 1}
              </p>
              <h3 className="mt-1.5 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                {ex.titulo}
              </h3>
            </div>
            <CopyIconButton
              text={`${ex.titulo}\n\n${ex.cena}${ex.conclusao ? `\n\nConclusão:\n${ex.conclusao}` : ''}`}
              label="Copiar caso prático"
              toastMsg="Exemplo prático copiado!"
            />
          </div>

          <div className="mt-4">
            <MarkdownText fontSize={size}>{ex.cena}</MarkdownText>
          </div>

          {ex.conclusao && (
            <div className="mt-5 pt-5 border-t border-border/50">
              <SectionLabel>Conclusão</SectionLabel>
              <div className="mt-2 border-l-2 border-primary/70 pl-4 sm:pl-5">
                <MarkdownText fontSize={size}>{ex.conclusao}</MarkdownText>
              </div>
            </div>
          )}
        </motion.article>
      ))}
    </div>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// 6. ABA TERMOS, glossário organizado sem caixa dentro de caixa
// ─────────────────────────────────────────────────────────────────────────────

interface TermoData {
  termo: string;
  simples?: string;
  tecnica?: string;
  rawText: string;
}

function parseTermosText(text: string): TermoData[] {
  if (!text) return [];
  const normalized = text.replace(/^(?:-{2,4}\s*TERMO\s*-{2,4})/gim, '---SPLIT_TERMO---');
  const parts = normalized.split('---SPLIT_TERMO---').map((p) => p.trim()).filter(Boolean);
  const list = parts.length > 0 ? parts : [cleanMarkers(text)];

  return list.map((part, idx) => {
    const cleanPart = part.replace(/^(?:-{2,4}\s*TERMO\s*-{2,4})\s*/gim, '').trim();
    const titleLine = cleanPart
      .split('\n')
      .find((l) => /^##\s+/i.test(l) || /^\*\*[^*]+\*\*\s*$/.test(l.trim()));
    const termo = titleLine
      ? titleLine.replace(/^##\s*/, '').replace(/^\*\*/, '').replace(/\*\*.*$/, '').trim()
      : `Termo ${idx + 1}`;
    return {
      termo: termo || `Termo ${idx + 1}`,
      simples: fieldAfter(cleanPart, 'Definição simples') || undefined,
      tecnica: fieldAfter(cleanPart, 'Definição técnica') || undefined,
      rawText: cleanPart,
    };
  });
}

export const TermosTabContent: React.FC<{ content: string; fontSize?: number }> = ({
  content,
  fontSize = 15,
}) => {
  const size = computedFontSize(fontSize);
  const termos = React.useMemo(() => parseTermosText(content), [content]);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      <dl className="divide-y divide-border/50">
        {termos.map((t, idx) => (
          <motion.div key={idx} {...fadeIn(idx)} className="py-6 first:pt-2 last:pb-2">
            <div className="flex items-start justify-between gap-3">
              <dt className="font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug flex items-baseline gap-2.5 min-w-0">
                <span className="w-6 h-[3px] rounded-full bg-primary shrink-0 translate-y-[-3px]" aria-hidden />
                <span>{t.termo}</span>
              </dt>
              <CopyIconButton
                text={`${t.termo}\n\nDefinição simples: ${t.simples || ''}\n\nDefinição técnica: ${t.tecnica || ''}`}
                label="Copiar termo"
                toastMsg="Termo copiado!"
              />
            </div>

            {t.simples ? (
              <dd className="mt-3 pl-[34px]">
                <MarkdownText fontSize={size}>{t.simples}</MarkdownText>
              </dd>
            ) : (
              !t.tecnica && (
                <dd className="mt-3 pl-[34px]">
                  <MarkdownText fontSize={size}>
                    {t.rawText.replace(/^##[^\n]*\n?/, '')}
                  </MarkdownText>
                </dd>
              )
            )}

            {t.tecnica && (
              <dd className="mt-4 pl-[34px]">
                <SectionLabel>Definição técnica</SectionLabel>
                <div className="mt-1.5 text-muted-foreground">
                  <MarkdownText fontSize={size} className="text-muted-foreground">
                    {t.tecnica}
                  </MarkdownText>
                </div>
              </dd>
            )}
          </motion.div>
        ))}
      </dl>
    </div>
  );
};
