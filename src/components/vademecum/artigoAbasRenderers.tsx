import React, { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, Copy, ExternalLink } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { toast } from 'sonner';
import { haptic } from '@/lib/nativeHaptics';

// Apresentação das abas do artigo, sistema único aprovado por Mason em
// 2026-12-16, com hierarquia de cor, vermelho no nível principal e amarelo
// âmbar no destaque secundário, e elementos visuais pedidos no mesmo dia
// para quebrar a parede de texto: ícones SVG próprios por tipo de bloco,
// grifo amarelo nos termos-chave, cartões de atenção, passos numerados
// quando há sequência e entrada animada leve ao rolar. Sem degradê na
// Ideia, sem arco-íris e sem caixa dentro de caixa pesada. Conteúdo e
// marcadores não mudam, os elementos nascem da estrutura real do texto.


// Grifo dos termos-chave: amarelo de marca-texto, vivo sobre o fundo
// escuro e sobre o claro, com texto escuro por cima para contraste bom.
// A versão anterior, âmbar translúcido na metade de baixo, ficava marrom
// apagado e destoava do vermelho e do âmbar da hierarquia, correção de
// Mason em 2026-12-16.
const GRIFO =
  'bg-yellow-300 text-neutral-900 rounded-[4px] px-1 py-[1px] shadow-[inset_0_-2px_0_rgba(245,158,11,0.95)] [box-decoration-break:clone]';

const MARKER_LINE = /^\s*-{2,4}\s*[A-ZÁÉÍÓÚÇ_]+\s*-{2,4}\s*$/gim;

function cleanMarkers(text: string): string {
  return (text || '').replace(MARKER_LINE, '').replace(/\n{3,}/g, '\n\n').trim();
}

function computedFontSize(fontSize?: number): number {
  const base = fontSize ? Math.round(fontSize * 0.94) : 15;
  return Math.max(14, Math.min(base, 19));
}


// ── Elementos visuais das abas ─────────────────────────────────────────────
// Ícones SVG próprios, traço fino, um por tipo de bloco, para a pessoa
// escanear a aba sem ler tudo de uma vez. Vermelho é o nível principal e
// âmbar o destaque, mesma hierarquia dos rótulos.

type IconKind =
  | 'ideia' | 'regra' | 'atencao' | 'contraste' | 'passos' | 'limite'
  | 'relacao' | 'exemplo' | 'termo' | 'juris' | 'conclusao' | 'palavra'
  | 'porque' | 'simples' | 'tecnica' | 'caso' | 'decisao' | 'importancia';

const ICON_PATHS: Record<IconKind, React.ReactNode> = {
  ideia: (<><path d="M9 18h6M10 21h4" /><path d="M12 3a6 6 0 0 0-4 10.5c.8.7 1 1.5 1 2.5h6c0-1 .2-1.8 1-2.5A6 6 0 0 0 12 3Z" /></>),
  regra: (<><path d="M12 3v18M8 21h8M12 6H5m7 0h7" /><path d="M5 6 2.5 12a3.5 3.5 0 0 0 5 0L5 6Zm14 0-2.5 6a3.5 3.5 0 0 0 5 0L19 6Z" /></>),
  atencao: (<><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 10v4m0 3.5v.5" /></>),
  contraste: (<><path d="M8 7H3m0 0 3-3M3 7l3 3M16 17h5m0 0-3-3m3 3-3 3" /><path d="M12 4v16" strokeDasharray="2.5 3" /></>),
  passos: (<><circle cx="5" cy="5" r="2.2" /><circle cx="12" cy="12" r="2.2" /><circle cx="19" cy="19" r="2.2" /><path d="M6.8 6.8 10 10m4 4 3.2 3.2" /></>),
  limite: (<><path d="M12 3l7 3v5c0 5-3 8.5-7 10-4-1.5-7-5-7-10V6l7-3Z" /><path d="m9 9 6 6m0-6-6 6" /></>),
  relacao: (<><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></>),
  exemplo: (<><rect x="3" y="5" width="18" height="14" rx="3" /><path d="m10 9.5 5 2.5-5 2.5v-5Z" /></>),
  termo: (<><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20V4H6.5A2.5 2.5 0 0 0 4 6.5v13Z" /><path d="M4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5" /></>),
  juris: (<><path d="m13 6 5 5M11 4l5 5-3.5 3.5-5-5L11 4Zm-4 8 5 5M3 21h9" /><path d="m14.5 10.5-6 6" /></>),
  conclusao: (<><path d="M5 21V4" /><path d="M5 4h13l-2.5 4L18 12H5" /></>),
  palavra: (<><circle cx="11" cy="11" r="7" /><path d="m20 20-3.8-3.8M8.5 11h5" /></>),
  porque: (<><circle cx="12" cy="12" r="9" /><path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" /></>),
  simples: (<><circle cx="12" cy="12" r="9" /><path d="m8.5 12.5 2.5 2.5 4.5-5.5" /></>),
  tecnica: (<><path d="M6 3h9l5 5v13H6V3Z" /><path d="M14 3v6h6M9 13h6m-6 4h6" /></>),
  caso: (<><circle cx="12" cy="8" r="3.5" /><path d="M5 20c1.5-3.5 4-5 7-5s5.5 1.5 7 5" /></>),
  decisao: (<><path d="M12 3v3m0 12v3M5 12H2m20 0h-3" /><circle cx="12" cy="12" r="4" /><path d="m10.5 12 1.2 1.2L14 10.8" /></>),
  importancia: (<><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" /></>),
};

const AbaIcon: React.FC<{ kind: IconKind; className?: string }> = ({ kind, className = 'w-[18px] h-[18px]' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
    {ICON_PATHS[kind]}
  </svg>
);

const IconBadge: React.FC<{ kind: IconKind; tone?: 'principal' | 'destaque'; pulse?: boolean }> = ({
  kind,
  tone = 'principal',
  pulse = false,
}) => {
  const reduce = useReducedMotion();
  return (
    <motion.span
      initial={reduce ? false : { scale: 0.7, opacity: 0 }}
      whileInView={reduce ? undefined : { scale: 1, opacity: 1 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      className={`relative shrink-0 w-9 h-9 rounded-xl border flex items-center justify-center ${
        tone === 'destaque'
          ? 'border-amber-400/40 bg-amber-400/10 text-amber-300'
          : 'border-rose-500/40 bg-rose-500/10 text-rose-300'
      }`}
      aria-hidden
    >
      {pulse && !reduce && (
        <motion.span
          className="absolute inset-0 rounded-xl border border-amber-400/50"
          animate={{ scale: [1, 1.35], opacity: [0.7, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: 'easeOut' }}
        />
      )}
      <AbaIcon kind={kind} />
    </motion.span>
  );
};

// Entrada leve ao rolar: sobe poucos pixels e aparece, uma vez só, sem
// travar a rolagem. Quem pede menos movimento no aparelho não anima.
const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({
  children,
  className,
  delay = 0,
}) => {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-30px' }}
      transition={{ duration: 0.38, delay: Math.min(delay, 4) * 0.05, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
};

// Rótulo de seção com ícone, para pontuar cada bloco das abas.
const LabelComIcone: React.FC<{
  kind: IconKind;
  tone?: 'principal' | 'destaque';
  children: React.ReactNode;
}> = ({ kind, tone = 'principal', children }) => (
  <span className="inline-flex items-center gap-2">
    <AbaIcon
      kind={kind}
      className={`w-4 h-4 ${tone === 'destaque' ? 'text-amber-300' : 'text-rose-400'}`}
    />
    <span
      className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
        tone === 'destaque' ? 'text-amber-300' : 'text-rose-400'
      }`}
    >
      {children}
    </span>
  </span>
);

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
    className={`font-body break-words text-foreground/90 leading-[1.75] [&_ul]:my-3 [&_ul]:pl-5 [&_ul]:list-disc [&_li]:my-1.5 [&_li]:marker:text-primary [&_ol]:my-3 [&_ol]:pl-5 [&_ol]:list-decimal [&_a]:text-amber-300 [&_a]:underline [&_a]:underline-offset-2 ${className}`}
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
        strong: ({ children: sChildren }) => (
          <strong className={`font-semibold ${GRIFO}`}>
            {sChildren}
          </strong>
        ),
        li: ({ children: liChildren }) => (
          <li className="my-2 flex gap-2.5 list-none -ml-5">
            <span className="mt-[9px] w-1.5 h-1.5 rounded-full bg-rose-400 shrink-0" aria-hidden />
            <span className="min-w-0">{liChildren}</span>
          </li>
        ),
        h2: ({ children: hChildren }) => (
          <h3 className="font-card font-bold text-rose-400 text-[1.05em] mt-6 mb-2 first:mt-0">
            {hChildren}
          </h3>
        ),
        h3: ({ children: hChildren }) => (
          <h4 className="font-card font-semibold text-amber-300 text-[1em] mt-5 mb-1.5 first:mt-0">
            {hChildren}
          </h4>
        ),
      }}
    >
      {cleanMarkers(children).replace(
        /(?<!\*)[“"]([^“”"\n]{12,140})[”"](?!\*)/g,
        '**“$1”**'
      )}
    </ReactMarkdown>
  </div>
);

// Hierarquia de cor das abas: vermelho principal, âmbar destaque secundário.
const SectionLabel: React.FC<{ children: React.ReactNode; tone?: 'principal' | 'destaque' }> = ({
  children,
  tone = 'principal',
}) => (
  <span
    className={`text-[11px] font-bold uppercase tracking-[0.14em] ${
      tone === 'destaque' ? 'text-amber-300' : 'text-rose-400'
    }`}
  >
    {children}
  </span>
);

const fadeIn = (idx = 0) => ({
  initial: { opacity: 0, y: 14 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-30px' },
  transition: { duration: 0.38, delay: Math.min(idx, 4) * 0.05, ease: 'easeOut' as const },
});

// Navegação por trecho pedida por Mason em 2026-12-16: chips Caput,
// Parágrafo 1º, Parágrafo 2º e demais trechos reais do artigo, incisos
// incluídos, no topo da Explicação e do Raio-X. Toque rola suave até o
// trecho, chip do trecho visível em vermelho, fileira rolável na horizontal.
function rotuloTrecho(titulo: string, idx: number): string {
  const t = (titulo || '').trim();
  if (!t) return `Trecho ${idx + 1}`;
  const paragrafo = t.match(/^§\s*(\d+)\s*º?/);
  if (paragrafo) return `Parágrafo ${paragrafo[1]}º`;
  if (/^par[áa]grafo\s+[úu]nico/i.test(t)) return 'Parágrafo único';
  if (/^caput/i.test(t)) return 'Caput';
  const inciso = t.match(/^inciso\s+([IVXLCDM]+|\d+)/i);
  if (inciso) return `Inciso ${inciso[1].toUpperCase()}`;
  const alinea = t.match(/^al[íi]nea\s+["']?([a-z])/i);
  if (alinea) return `Alínea ${alinea[1].toLowerCase()}`;
  return t.length > 30 ? `${t.slice(0, 29).trimEnd()}…` : t;
}

function useTrechoNav(count: number) {
  const refs = React.useRef<Array<HTMLElement | null>>([]);
  const [active, setActive] = useState(0);

  React.useEffect(() => {
    setActive(0);
    const els = refs.current.slice(0, count).filter(Boolean) as HTMLElement[];
    if (els.length < 2 || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = refs.current.indexOf(entry.target as HTMLElement);
            if (idx >= 0) setActive(idx);
          }
        });
      },
      { rootMargin: '-18% 0px -68% 0px', threshold: 0 }
    );
    els.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [count]);

  const go = (idx: number) => {
    setActive(idx);
    refs.current[idx]?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return { refs, active, go };
}

const TrechoChips: React.FC<{
  labels: string[];
  active: number;
  onSelect: (idx: number) => void;
  ariaLabel?: string;
}> = ({ labels, active, onSelect, ariaLabel = 'Ir direto ao trecho' }) => {
  if (labels.length < 2) return null;
  return (
    <nav
      aria-label={ariaLabel}
      className="sticky top-0 z-20 -mx-1 px-1 py-2.5 bg-background/95 backdrop-blur-sm"
    >
      <div className="flex gap-2 overflow-x-auto no-scrollbar">
        {labels.map((label, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onSelect(idx)}
            aria-current={idx === active ? 'true' : undefined}
            className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[12.5px] font-semibold whitespace-nowrap transition-colors ${
              idx === active
                ? 'border-rose-500 bg-rose-600 text-white'
                : 'border-border/70 bg-secondary/40 text-foreground/80 hover:border-amber-400/60 hover:text-amber-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>
    </nav>
  );
};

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
        <div className="flex items-center gap-3.5">
          <IconBadge kind="ideia" tone="destaque" pulse />
          <SectionLabel>Ideia central{formattedNumero ? ` · ${formattedNumero}` : ''}</SectionLabel>
        </div>
        <CopyIconButton text={content} label="Copiar ideia central" toastMsg="Ideia central copiada!" />
      </div>
      <div
        className="mt-5 font-title text-foreground leading-[1.55] [&_p]:my-0"
        style={{ fontSize: `${Math.round(size * 1.28)}px` }}
      >
        <ReactMarkdown
          components={{
            strong: ({ children: sChildren }) => (
              <strong className={`font-bold ${GRIFO}`}>
                {sChildren}
              </strong>
            ),
          }}
        >
          {cleanMarkers(content)}
        </ReactMarkdown>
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


// Tipo visual de cada bloco da Explicação, derivado do título real da
// seção. Sem estrutura reconhecida, cai no ícone de regra, sem forçar.
function tipoBlocoExplicacao(titulo: string, destaque: boolean): { kind: IconKind; rotulo: string } {
  const t = titulo.toLowerCase();
  if (destaque || /pegadinha|armadilha|erro/.test(t)) return { kind: 'atencao', rotulo: 'Pegadinha' };
  if (/contraste|diferen[çc]a|versus|compar/.test(t)) return { kind: 'contraste', rotulo: 'Comparação' };
  if (/limite|n[ãa]o faz|n[ãa]o se aplica|pro[íi]be|exce[çc][ãa]o/.test(t)) return { kind: 'limite', rotulo: 'Limites' };
  if (/por que|raz[ãa]o|fundamento/.test(t)) return { kind: 'porque', rotulo: 'Por que existe' };
  if (/rela[çc][ãa]o|constitui[çc][ãa]o/.test(t)) return { kind: 'relacao', rotulo: 'Relação' };
  if (/desdobramento|quatro|etapa|passo/.test(t)) return { kind: 'passos', rotulo: 'Passo a passo' };
  if (/caput|par[áa]grafo|inciso|al[íi]nea|^§/.test(t)) return { kind: 'regra', rotulo: 'Trecho da lei' };
  return { kind: 'regra', rotulo: 'Explicação' };
}

const ATENCAO_RE =
  /pegadinha|ponto decisivo|palavra-chave|repare|n[ãa]o confunda|diferen[çc]a importa|importante separar|aten[çc][ãa]o/i;
const SEQUENCIA_RE =
  /^(a primeira|a segunda|a terceira|a quarta|a quinta|primeiro|segundo|terceiro|quarto|quinto|em primeiro lugar|em segundo lugar|em terceiro lugar)\b/i;

// Parágrafo longo vira grupos visuais de até duas frases, só respiro na
// tela, o texto continua o mesmo e na mesma ordem.
function quebrarParagrafoLongo(texto: string): string[] {
  if (texto.length <= 460) return [texto];
  const frases = texto.split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÀÂÊÔÃÕÇ"“])/);
  if (frases.length < 3) return [texto];
  const grupos: string[] = [];
  for (let i = 0; i < frases.length; i += 2) grupos.push(frases.slice(i, i + 2).join(' '));
  return grupos;
}

const ParagrafoPontuado: React.FC<{ texto: string; size: number; lead?: boolean }> = ({
  texto,
  size,
  lead = false,
}) => {
  if (ATENCAO_RE.test(texto)) {
    return (
      <Reveal className="my-5">
        <div className="flex gap-3.5 border border-amber-400/35 bg-amber-400/[0.06] rounded-2xl px-4 py-4 sm:px-5">
          <IconBadge kind="atencao" tone="destaque" />
          <div className="min-w-0">
            <LabelComIcone kind="atencao" tone="destaque">Ponto de atenção</LabelComIcone>
            <div className="mt-1.5">
              <MarkdownText fontSize={size}>{texto}</MarkdownText>
            </div>
          </div>
        </div>
      </Reveal>
    );
  }
  return (
    <>
      {quebrarParagrafoLongo(texto).map((grupo, i) => (
        <Reveal key={i} className={lead && i === 0 ? 'text-[1.04em]' : undefined}>
          <MarkdownText fontSize={size}>{grupo}</MarkdownText>
        </Reveal>
      ))}
    </>
  );
};

// Corpo da seção pontuado: sequência vira passos numerados com linha do
// tempo, comparação ganha cartões alternados vermelho e âmbar, o restante
// ganha respiro, grifo e cartão de atenção onde o texto pede.
const CorpoExplicacao: React.FC<{ corpo: string; size: number; kind: IconKind }> = ({
  corpo,
  size,
  kind,
}) => {
  const paragrafos = corpo.split(/\n\s*\n/).map((x) => x.trim()).filter(Boolean);
  const seqIdx = paragrafos
    .map((par, i) => (SEQUENCIA_RE.test(par.replace(/^\*\*/, '')) ? i : -1))
    .filter((i) => i >= 0);

  if (seqIdx.length >= 2) {
    const primeiro = seqIdx[0];
    const ultimo = seqIdx[seqIdx.length - 1];
    return (
      <div>
        {paragrafos.slice(0, primeiro).map((par, i) => (
          <ParagrafoPontuado key={`pre-${i}`} texto={par} size={size} lead={i === 0} />
        ))}
        <ol className="relative my-6 space-y-5 before:absolute before:left-[17px] before:top-2 before:bottom-2 before:w-px before:bg-gradient-to-b before:from-rose-500/60 before:via-amber-400/40 before:to-rose-500/20">
          {seqIdx.map((parIdx, passo) => (
            <Reveal key={parIdx} delay={passo}>
              <li className="relative flex gap-4 pl-0">
                <span className="relative z-10 shrink-0 w-9 h-9 rounded-full border border-rose-500/50 bg-background flex items-center justify-center font-card font-bold text-sm text-rose-300">
                  {passo + 1}
                </span>
                <div className="min-w-0 pt-1">
                  <MarkdownText fontSize={size}>{paragrafos[parIdx]}</MarkdownText>
                </div>
              </li>
            </Reveal>
          ))}
        </ol>
        {paragrafos.slice(ultimo + 1).map((par, i) => (
          <ParagrafoPontuado key={`pos-${i}`} texto={par} size={size} />
        ))}
      </div>
    );
  }

  if (kind === 'contraste' && paragrafos.length >= 2) {
    return (
      <div className="space-y-4">
        {paragrafos.map((par, i) => (
          <Reveal key={i} delay={i}>
            <div
              className={`flex gap-3.5 rounded-2xl border px-4 py-4 sm:px-5 ${
                i % 2 === 0
                  ? 'border-rose-500/30 bg-rose-500/[0.05]'
                  : 'border-amber-400/30 bg-amber-400/[0.05] sm:ml-8'
              }`}
            >
              <IconBadge kind="contraste" tone={i % 2 === 0 ? 'principal' : 'destaque'} />
              <div className="min-w-0">
                <MarkdownText fontSize={size}>{par}</MarkdownText>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div>
      {paragrafos.map((par, i) => (
        <ParagrafoPontuado key={i} texto={par} size={size} lead={i === 0} />
      ))}
    </div>
  );
};

export const ExplicacaoTabContent: React.FC<ExplicacaoTabContentProps> = ({
  content,
  fontSize = 16,
}) => {
  const size = computedFontSize(fontSize);
  const { intro, blocos } = React.useMemo(() => parseExplicacao(content), [content]);
  const nav = useTrechoNav(blocos.length);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      <TrechoChips
        labels={blocos.map((b, i) => rotuloTrecho(b.titulo, i))}
        active={nav.active}
        onSelect={nav.go}
      />
      {intro && (
        <Reveal>
          <div className="flex gap-3.5 pb-2">
            <IconBadge kind="ideia" tone="destaque" />
            <div className="min-w-0 pt-1">
              <MarkdownText fontSize={size} className="text-muted-foreground">
                {intro.replace(/explica[çc][ãa]o\s+detalhada/gi, 'explicação conceitual e fundamentos')}
              </MarkdownText>
            </div>
          </div>
        </Reveal>
      )}
      {blocos.map((bloco, idx) => {
        const tipo = tipoBlocoExplicacao(bloco.titulo, bloco.destaque);
        return (
        <motion.section
          key={idx}
          ref={(el) => {
            nav.refs.current[idx] = el;
          }}
          {...fadeIn(idx)}
          className={`scroll-mt-16 ${idx > 0 || intro ? 'mt-9 pt-8 border-t border-border/50' : 'pt-1'}`}
        >
          {bloco.titulo && (
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-start gap-3.5 min-w-0">
                <IconBadge kind={tipo.kind} tone={bloco.destaque ? 'destaque' : 'principal'} />
                <div className="min-w-0">
                  <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
                    {String(idx + 1).padStart(2, '0')} · {tipo.rotulo}
                  </p>
                  <h3 className="mt-0.5 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                    {bloco.titulo}
                  </h3>
                </div>
              </div>
              <CopyIconButton
                text={`${bloco.titulo}\n\n${bloco.corpo}`}
                label="Copiar trecho da explicação"
                toastMsg="Trecho copiado!"
              />
            </div>
          )}
          {bloco.destaque ? (
            <div className="border border-amber-400/35 bg-amber-400/[0.05] rounded-2xl px-4 py-4 sm:px-5">
              <CorpoExplicacao corpo={bloco.corpo} size={size} kind={tipo.kind} />
            </div>
          ) : (
            <CorpoExplicacao corpo={bloco.corpo} size={size} kind={tipo.kind} />
          )}
        </motion.section>
        );
      })}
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
  const nav = useTrechoNav(trechos.length);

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
      <TrechoChips
        labels={trechos.map((t, i) => rotuloTrecho(t.title, i))}
        active={nav.active}
        onSelect={nav.go}
      />
      {trechos.map((t, idx) => (
        <motion.section
          key={idx}
          ref={(el) => {
            nav.refs.current[idx] = el;
          }}
          {...fadeIn(idx)}
          className={`scroll-mt-16 ${idx > 0 ? 'mt-10 pt-8 border-t border-border/50' : 'pt-1'}`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge kind="palavra" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
                  Trecho {String(idx + 1).padStart(2, '0')}
                </p>
                <h3 className="mt-0.5 font-card font-bold text-foreground text-lg sm:text-xl leading-snug">
                  {t.title}
                </h3>
              </div>
            </div>
            <CopyIconButton
              text={copyText(t)}
              label="Copiar análise do trecho"
              toastMsg="Trecho do Raio-X copiado!"
            />
          </div>

          {t.textoOficial && (
            <blockquote className="mt-4 border-l-2 border-rose-500 bg-rose-500/[0.06] rounded-r-xl px-4 py-3.5">
              <LabelComIcone kind="regra">Texto oficial</LabelComIcone>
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
              <LabelComIcone kind="ideia" tone="destaque">O que quer dizer</LabelComIcone>
              <div className="mt-2">
                <CorpoExplicacao corpo={t.explicacao} size={size} kind="regra" />
              </div>
            </div>
          )}

          {t.porque && (
            <div className="mt-6 border-l-2 border-amber-400/80 bg-amber-400/[0.04] rounded-r-xl pl-4 pr-3 py-3 sm:pl-5">
              <LabelComIcone kind="porque" tone="destaque">Por que a lei fez assim</LabelComIcone>
              <div className="mt-2">
                <MarkdownText fontSize={size}>{t.porque}</MarkdownText>
              </div>
            </div>
          )}

          {t.palavras.length > 0 && (
            <div className="mt-7">
              <div className="flex items-baseline justify-between gap-3">
                <LabelComIcone kind="palavra">Palavra por palavra</LabelComIcone>
                <span className="text-[11px] font-semibold text-amber-300">
                  {t.palavras.length} {t.palavras.length === 1 ? 'expressão' : 'expressões'}
                </span>
              </div>
              <dl className="mt-2 divide-y divide-border/50">
                {t.palavras.map((p, pIdx) => (
                  <div key={pIdx} className="py-4 first:pt-3 last:pb-0">
                    <dt className="flex items-center gap-2.5 font-card font-bold text-rose-300 text-[15px] sm:text-base">
                      <span className="w-7 h-7 rounded-lg border border-rose-500/35 bg-rose-500/10 flex items-center justify-center shrink-0" aria-hidden>
                        <AbaIcon kind="palavra" className="w-4 h-4" />
                      </span>
                      <span className={GRIFO}>
                        {p.termo}
                      </span>
                    </dt>
                    {p.significado && (
                      <dd className="mt-1.5">
                        <MarkdownText fontSize={size}>{p.significado}</MarkdownText>
                      </dd>
                    )}
                    {p.porque && (
                      <dd className="mt-2.5 text-foreground/85">
                        <span className="inline-flex items-center gap-1.5 align-middle text-[11px] font-bold uppercase tracking-[0.12em] text-amber-300">
                          <AbaIcon kind="porque" className="w-3.5 h-3.5" /> Por que esta palavra ·{' '}
                        </span>
                        <span className="font-body leading-[1.7]" style={{ fontSize: `${size}px` }}>
                          {cleanMarkers(p.porque)}
                        </span>
                      </dd>
                    )}
                    {p.outra && (
                      <dd className="mt-2 text-foreground/85">
                        <span className="inline-flex items-center gap-1.5 align-middle text-[11px] font-bold uppercase tracking-[0.12em] text-amber-300">
                          <AbaIcon kind="contraste" className="w-3.5 h-3.5" /> E se fosse outra ·{' '}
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
        <LabelComIcone kind="juris">Precedentes e normas relacionadas</LabelComIcone>
        <span className="text-[11px] font-semibold text-amber-300 shrink-0">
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
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge kind="juris" />
              <div className="min-w-0">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
                {j.fonte}
                {j.ano ? <span className="text-amber-300"> · {j.ano}</span> : null}
              </p>
              <h3 className="mt-1.5 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                <span className={GRIFO}>
                  {j.titulo}
                </span>
              </h3>
              </div>
            </div>
            <CopyIconButton
              text={copyText(j)}
              label="Copiar jurisprudência"
              toastMsg="Jurisprudência copiada!"
            />
          </div>

          {j.caso && (
            <div className="mt-4">
              <LabelComIcone kind="caso">O caso</LabelComIcone>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.caso}</MarkdownText>
              </div>
            </div>
          )}

          {j.decisao && (
            <div className="mt-5 border-l-2 border-amber-400/80 bg-amber-400/[0.04] rounded-r-xl pl-4 pr-3 py-3 sm:pl-5">
              <LabelComIcone kind="decisao" tone="destaque">A decisão</LabelComIcone>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.decisao}</MarkdownText>
              </div>
            </div>
          )}

          {j.importancia && (
            <div className="mt-5">
              <LabelComIcone kind="importancia">Por que importa para o artigo</LabelComIcone>
              <div className="mt-1.5">
                <MarkdownText fontSize={size}>{j.importancia}</MarkdownText>
              </div>
            </div>
          )}

          {j.fonteOficial && (
            <p className="mt-5 text-[13px] leading-relaxed text-muted-foreground">
              <span className="font-bold text-amber-300">Fonte oficial: </span>
              {j.link ? (
                <>
                  {cleanMarkers(j.fonteOficial.replace(j.link, '').trim())}{' '}
                  <a
                    href={j.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-amber-300 font-semibold hover:underline underline-offset-2"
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
  const nav = useTrechoNav(exemplos.length);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2">
      <TrechoChips
        labels={exemplos.map((_, idx) => `Caso ${idx + 1}`)}
        active={nav.active}
        onSelect={nav.go}
        ariaLabel="Ir direto ao caso"
      />
      <div className="space-y-5">
      {exemplos.map((ex, idx) => (
        <motion.article
          key={idx}
          ref={(el) => {
            nav.refs.current[idx] = el;
          }}
          {...fadeIn(idx)}
          className="scroll-mt-16 rounded-3xl border border-border/60 bg-card/60 px-5 py-5 sm:px-6 sm:py-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge kind="exemplo" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-rose-400">
                  Caso {idx + 1} de {exemplos.length}
                </p>
                <h3 className="mt-1 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                  <span className={GRIFO}>
                    {ex.titulo}
                  </span>
                </h3>
              </div>
            </div>
            <CopyIconButton
              text={`${ex.titulo}\n\n${ex.cena}${ex.conclusao ? `\n\nConclusão:\n${ex.conclusao}` : ''}`}
              label="Copiar caso prático"
              toastMsg="Exemplo prático copiado!"
            />
          </div>

          <div className="mt-5">
            <LabelComIcone kind="caso">A cena</LabelComIcone>
            <div className="mt-2">
              <CorpoExplicacao corpo={ex.cena} size={size} kind="exemplo" />
            </div>
          </div>

          {ex.conclusao && (
            <div className="mt-5 pt-5 border-t border-border/50">
              <LabelComIcone kind="conclusao" tone="destaque">Conclusão</LabelComIcone>
              <div className="mt-2 border-l-2 border-amber-400/80 bg-amber-400/[0.04] rounded-r-xl pl-4 pr-3 py-3 sm:pl-5">
                <MarkdownText fontSize={size}>{ex.conclusao}</MarkdownText>
              </div>
            </div>
          )}
        </motion.article>
      ))}
      </div>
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
              <dt className="font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug flex items-center gap-3.5 min-w-0">
                <IconBadge kind="termo" />
                <span className={GRIFO}>
                  {t.termo}
                </span>
              </dt>
              <CopyIconButton
                text={`${t.termo}\n\nDefinição simples: ${t.simples || ''}\n\nDefinição técnica: ${t.tecnica || ''}`}
                label="Copiar termo"
                toastMsg="Termo copiado!"
              />
            </div>

            {t.simples ? (
              <dd className="mt-3 pl-[50px]">
                <LabelComIcone kind="simples">Definição simples</LabelComIcone>
                <div className="mt-1.5">
                  <MarkdownText fontSize={size}>{t.simples}</MarkdownText>
                </div>
              </dd>
            ) : (
              !t.tecnica && (
                <dd className="mt-3 pl-[50px]">
                  <MarkdownText fontSize={size}>
                    {t.rawText.replace(/^##[^\n]*\n?/, '')}
                  </MarkdownText>
                </dd>
              )
            )}

            {t.tecnica && (
              <dd className="mt-4 ml-[50px] border-l-2 border-amber-400/80 bg-amber-400/[0.04] rounded-r-xl pl-4 pr-3 py-3">
                <LabelComIcone kind="tecnica" tone="destaque">Definição técnica</LabelComIcone>
                <div className="mt-1.5 text-foreground/90">
                  <MarkdownText fontSize={size}>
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

// ─────────────────────────────────────────────────────────────────────────────
// 7. ABA PEGADINHAS, confusões clássicas que as bancas cobram
// Pedida por Mason em 2026-12-16: pegadinhas com base nas bancas que mais
// cobram, pesquisadas de verdade. Conteúdo gerado e salvo em lote no
// servidor, nunca gerado na abertura da aba pelo cliente. Formato salvo:
// marcador ---PEGADINHA--- por cartão, título em ##, campos A pegadinha,
// Por que cai, Resposta certa e Origem com banca, prova e ano, ou
// pegadinha doutrinária clássica declarada quando não há questão específica.
// ─────────────────────────────────────────────────────────────────────────────

interface PegadinhaData {
  titulo: string;
  pegadinha?: string;
  porqueCai?: string;
  resposta?: string;
  origem?: string;
  rawText: string;
}

function parsePegadinhasText(text: string): PegadinhaData[] {
  if (!text) return [];
  const normalized = text.replace(/^(?:-{2,4}\s*PEGADINHA\s*-{2,4})/gim, '---SPLIT_PEGADINHA---');
  const parts = normalized.split('---SPLIT_PEGADINHA---').map((p) => p.trim()).filter(Boolean);
  const list = parts.length > 0 ? parts : [cleanMarkers(text)];

  return list.map((part, idx) => {
    const cleanPart = part.replace(/^(?:-{2,4}\s*PEGADINHA\s*-{2,4})\s*/gim, '').trim();
    const titleLine = cleanPart
      .split('\n')
      .find((l) => /^##\s+/i.test(l) || /^\*\*[^*]+\*\*\s*$/.test(l.trim()));
    const titulo = titleLine
      ? titleLine.replace(/^##\s*/, '').replace(/^\*\*/, '').replace(/\*\*.*$/, '').trim()
      : `Pegadinha ${idx + 1}`;
    return {
      titulo: titulo || `Pegadinha ${idx + 1}`,
      pegadinha: fieldAfter(cleanPart, 'A pegadinha') || undefined,
      porqueCai: fieldAfter(cleanPart, 'Por que cai') || undefined,
      resposta: fieldAfter(cleanPart, 'Resposta certa') || undefined,
      origem: fieldAfter(cleanPart, 'Origem') || undefined,
      rawText: cleanPart,
    };
  });
}

export const PegadinhasTabContent: React.FC<{ content: string; fontSize?: number }> = ({
  content,
  fontSize = 15,
}) => {
  const size = computedFontSize(fontSize);
  const pegadinhas = React.useMemo(() => parsePegadinhasText(content), [content]);

  return (
    <div className="max-w-2xl mx-auto px-1 sm:px-2 space-y-5">
      <div className="flex items-center justify-between gap-3 px-1">
        <LabelComIcone kind="atencao" tone="destaque">Pegadinhas de prova</LabelComIcone>
        <span className="text-[11px] font-semibold text-amber-300/90">
          {pegadinhas.length} {pegadinhas.length === 1 ? 'cartão' : 'cartões'}
        </span>
      </div>
      {pegadinhas.map((p, idx) => (
        <motion.article
          key={idx}
          {...fadeIn(idx)}
          className="rounded-3xl border border-amber-400/30 bg-amber-400/[0.05] px-5 py-5 sm:px-6 sm:py-6"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3.5 min-w-0">
              <IconBadge kind="atencao" tone="destaque" />
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-amber-300">
                  Pegadinha {idx + 1} de {pegadinhas.length}
                </p>
                <h3 className="mt-1 font-card font-bold text-foreground text-[17px] sm:text-lg leading-snug">
                  <span className={GRIFO}>{p.titulo}</span>
                </h3>
              </div>
            </div>
            <CopyIconButton
              text={`${p.titulo}\n\nA pegadinha: ${p.pegadinha || ''}\n\nPor que cai: ${p.porqueCai || ''}\n\nResposta certa: ${p.resposta || ''}${p.origem ? `\n\nOrigem: ${p.origem}` : ''}`}
              label="Copiar pegadinha"
              toastMsg="Pegadinha copiada!"
            />
          </div>

          {p.pegadinha ? (
            <div className="mt-5">
              <LabelComIcone kind="atencao" tone="destaque">A pegadinha</LabelComIcone>
              <div className="mt-2">
                <MarkdownText fontSize={size}>{p.pegadinha}</MarkdownText>
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <MarkdownText fontSize={size}>
                {p.rawText.replace(/^##[^\n]*\n?/, '')}
              </MarkdownText>
            </div>
          )}

          {p.porqueCai && (
            <div className="mt-5">
              <LabelComIcone kind="porque" tone="destaque">Por que cai</LabelComIcone>
              <div className="mt-2">
                <MarkdownText fontSize={size}>{p.porqueCai}</MarkdownText>
              </div>
            </div>
          )}

          {p.resposta && (
            <div className="mt-5 pt-5 border-t border-amber-400/20">
              <LabelComIcone kind="simples">Resposta certa</LabelComIcone>
              <div className="mt-2 border-l-2 border-rose-500/80 bg-rose-500/[0.05] rounded-r-xl pl-4 pr-3 py-3 sm:pl-5">
                <MarkdownText fontSize={size}>{p.resposta}</MarkdownText>
              </div>
            </div>
          )}

          {p.origem && (
            <p className="mt-4 text-[12px] font-medium text-muted-foreground">
              Origem: {p.origem.replace(/\*\*/g, '')}
            </p>
          )}
        </motion.article>
      ))}
    </div>
  );
};

export const PegadinhasVazio: React.FC = () => (
  <div className="max-w-2xl mx-auto px-1 sm:px-2 py-10 text-center">
    <div className="flex justify-center">
      <IconBadge kind="atencao" tone="destaque" />
    </div>
    <h3 className="mt-4 font-card font-bold text-foreground text-[17px]">
      Ainda sem pegadinhas salvas para este artigo
    </h3>
    <p className="mt-2 text-sm leading-relaxed text-muted-foreground max-w-md mx-auto">
      Esta aba só mostra confusões pesquisadas de verdade nas bancas, salvas
      antes no servidor. Nada é inventado na hora. Quando o lote deste artigo
      for publicado, os cartões aparecem aqui.
    </p>
  </div>
);
