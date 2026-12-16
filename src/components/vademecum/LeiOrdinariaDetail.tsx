import { useState, useMemo, useEffect, useRef } from 'react';
import { ExternalLink, FileText, ChevronRight, Scale, Sparkles, Loader2, Focus } from 'lucide-react';
import { PageHeader } from '@/components/vademecum/PageHeader';
import ReactMarkdown from 'react-markdown';
import { motion } from 'framer-motion';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import brasaoImgAsset from '@/assets/brasao-republica.webp';
const brasaoImg = brasaoImgAsset;
import ArtigoBottomSheet from './ArtigoBottomSheet';
import type { LeiOrdinaria } from '@/services/legislacaoService';
import { generateOmniText } from '@/lib/omniRouteClient';

interface ParsedLei {
  titulo: string;
  ementa: string;
  preambulo: string;
  artigos: { numero: string; texto: string }[];
  assinatura: string;
}

function normalizeOrdinals(text: string): string {
  return text
    .replace(/(\d+)o\b/g, '$1º')
    .replace(/(\d+)a\b(?=\s+da\b)/g, '$1ª');
}

function normalizeLegislativeText(text: string): string {
  return normalizeOrdinals(
    text
      .replace(/<br\s*\/?>/gi, '\n')
      .replace(/<\/p>/gi, '\n')
      .replace(/<[^>]+>/g, '')
      .replace(/\u00A0/g, ' ')
      .replace(/\r/g, '')
      .trim()
  );
}

/**
 * Inject line breaks before structural legal markers that may be
 * glued together on a single line after scraping.
 * Only breaks when the marker appears in a normative-structure context
 * (preceded by sentence-ending punctuation, start of line, or another marker).
 */
function injectStructuralBreaks(text: string): string {
  // Insert \n before § markers (§ 1º, § 2º …) when not at line start
  // Negative lookbehind: don't break if preceded by "art." or "inciso" references
  let result = text.replace(/(?<=[.;:,\s])(?=§\s*\d)/g, '\n');

  // Insert \n before "Parágrafo único" / "Paragrafo unico"
  result = result.replace(/(?<=[.;:,\s])(?=Par[aá]grafo\s+[uú]nico)/gi, '\n');

  // Insert \n before Roman-numeral incisos: "I - ", "II - ", "III – ", …
  // Only when preceded by punctuation/space and followed by dash patterns
  result = result.replace(/(?<=[.;:,\s])(?=(?:XC|XL|L?X{0,3})(?:IX|IV|V?I{1,3})\s*[–—-]\s)/g, '\n');
  // Also handle single-char numerals I, V, X, L, C, D, M at boundary
  result = result.replace(/(?<=[.;:,\s])(?=[IVXLCDM]{1,4}\s*[–—-]\s)/g, '\n');

  // Insert \n before lowercase letter alíneas: "a) ", "b) "
  result = result.replace(/(?<=[.;:,\s])(?=[a-z]\)\s)/g, '\n');

  // Clean up any double newlines we may have introduced
  result = result.replace(/\n{2,}/g, '\n');

  return result;
}

function normalizeArticleText(text: string): string {
  // First inject structural breaks for compacted text
  const expanded = injectStructuralBreaks(text);

  const lines = expanded.split('\n');
  if (lines.length <= 1) return expanded;
  
  const structuralPattern = /^(§\s*\d|Par[aá]grafo\s+[uú]nico|[IVXLCDM]+\s*[–—-]\s|[a-z]\)\s|Art\.\s|\.{3,}|…)/i;
  
  const result: string[] = [lines[0]];
  for (let i = 1; i < lines.length; i++) {
    const line = lines[i].trim();
    if (!line) continue;
    if (structuralPattern.test(line)) {
      result.push(line);
    } else {
      result[result.length - 1] += ' ' + line;
    }
  }
  return result.join('\n');
}

function parseTextoCompleto(texto: string): ParsedLei {
  let clean = normalizeLegislativeText(texto);
  
  // 1. Título do ato (Emenda Constitucional, Lei, Decreto, MP, LC, etc.)
  const leiTitleMatch = clean.match(
    /(?:EMENDA\s+CONSTITUCIONAL|LEI\s+COMPLEMENTAR|MEDIDA\s+PROVIS[ÓO]RIA|LEI|DECRETO|ATO\s+DECLARAT[ÓO]RIO|ATO\s+CONJUNTO|RESOLU[ÇC][ÃA]O|PORTARIA)\s*(?:N[ºo°°]\s*)?[\d.]+[^\n]*(?:\n[^\n]*)?/i
  );
  let titulo = '';
  
  if (leiTitleMatch) {
    const idx = clean.indexOf(leiTitleMatch[0]);
    titulo = leiTitleMatch[0].replace(/\s+/g, ' ').trim();
    clean = clean.substring(idx + leiTitleMatch[0].length);
  }

  let ementa = '';
  let preambulo = '';
  
  // 2. Preâmbulo e Ementa
  const preambuloMatch = clean.match(
    /(?:O\s*PRESIDENTE\s*DA\s*REP(?:Ú|U)BLICA|AS\s*MESAS\s*DA\s*C\s*[ÂA]MARA|O\s*CONGRESSO\s*NACIONAL|FA[ÇC]O\s*SABER)/i
  );
  
  if (preambuloMatch) {
    const presIdx = clean.indexOf(preambuloMatch[0]);
    ementa = clean.substring(0, presIdx).replace(/\s+/g, ' ').trim();
    
    const afterPreambulo = clean.substring(presIdx);
    const artMatch = afterPreambulo.match(/(?:^|\n)\s*Art(?:igo)?\.\s*1[ºo°]?\b/i);
    if (artMatch) {
      const artIdx = afterPreambulo.indexOf(artMatch[0]);
      preambulo = afterPreambulo.substring(0, artIdx).replace(/\s+/g, ' ').trim();
      clean = afterPreambulo.substring(artIdx);
    } else {
      preambulo = afterPreambulo.replace(/\s+/g, ' ').trim();
      clean = '';
    }
  } else {
    const artMatch = clean.match(/(?:^|\n)\s*Art(?:igo)?\.\s*1[ºo°]?\b/i);
    if (artMatch) {
      const artIdx = clean.indexOf(artMatch[0]);
      const headerPart = clean.substring(0, artIdx).trim();
      const blocks = headerPart.split('\n\n').filter(Boolean);
      if (blocks.length > 1) {
        ementa = blocks[0].replace(/\s+/g, ' ').trim();
        preambulo = blocks.slice(1).join(' ').replace(/\s+/g, ' ').trim();
      } else {
        ementa = headerPart.replace(/\s+/g, ' ').trim();
      }
      clean = clean.substring(artIdx);
    }
  }

  // 3. Artigos
  const artigos: { numero: string; texto: string }[] = [];
  const artPattern = /(?=(?:^|\n)\s*Art(?:igo)?\.\s*\d+[ºo°]?(?:-[A-Z])?\b)/g;
  const artParts = clean.split(artPattern).filter(s => s.trim());

  let assinatura = '';
  
  for (const part of artParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    
    if (
      /^Bras[ií]lia/i.test(trimmed) ||
      /^LUIZ\s+IN[ÁA]CIO/i.test(trimmed) ||
      /^Deputad[oa]/i.test(trimmed) ||
      /^Senador[a]?/i.test(trimmed)
    ) {
      assinatura += (assinatura ? '\n' : '') + trimmed;
      continue;
    }
    
    const numMatch = trimmed.match(/^(Art(?:igo)?\.\s*\d+[ºo°]?(?:-[A-Z])?)/i);
    if (numMatch) {
      const numero = numMatch[1].replace(/\s+/g, ' ');
      let textoArt = trimmed.substring(numMatch[0].length).trim();
      
      if (/^[\s.…]{5,}/.test(textoArt) || /^\.{3,}/.test(textoArt.replace(/\s/g, ''))) {
        if (artigos.length > 0) {
          artigos[artigos.length - 1].texto += '\n' + trimmed;
        }
        continue;
      }
      
      const sigMatch = textoArt.match(/\n\s*(Bras[ií]lia,[\s\S]*)$/i);
      if (sigMatch) {
        assinatura = sigMatch[1].trim();
        textoArt = textoArt.substring(0, sigMatch.index).trim();
      }
      
      const dontSubMatch = textoArt.match(/\n?\s*Este texto n(?:ã|a)o substitui[\s\S]*/i);
      if (dontSubMatch) {
        textoArt = textoArt.substring(0, dontSubMatch.index).trim();
      }
      
      artigos.push({ numero, texto: normalizeArticleText(textoArt) });
    } else {
      if (trimmed.length > 0 && artigos.length > 0) {
        if (/Secret[aá]ri[oa]|Presidente|Mesa/i.test(trimmed)) {
          assinatura += (assinatura ? '\n' : '') + trimmed;
        } else {
          artigos[artigos.length - 1].texto += '\n\n' + trimmed;
        }
      }
    }
  }
  
  assinatura = assinatura.replace(/Este texto n(?:ã|a)o substitui[\s\S]*/i, '').replace(/\*+\s*$/, '').trim();

  // Normalize signature: join broken name lines
  const sigLines = assinatura.split('\n').filter(l => l.trim());
  const mergedSigLines: string[] = [];
  for (let i = 0; i < sigLines.length; i++) {
    const trimmed = sigLines[i].trim();
    const isName = /^[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ\s]+$/.test(trimmed) && trimmed.length > 3;
    const startsWithBrasilia = /^Bras[ií]lia/i.test(trimmed);
    
    const nextTrimmed = i + 1 < sigLines.length ? sigLines[i + 1].trim() : '';
    const nextIsName = /^[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ\s]+$/.test(nextTrimmed) && nextTrimmed.length > 3;
    
    if (isName && nextIsName && !startsWithBrasilia) {
      mergedSigLines.push(trimmed + ' ' + nextTrimmed);
      i++;
    } else if (isName || startsWithBrasilia) {
      mergedSigLines.push(trimmed);
    } else if (mergedSigLines.length > 0) {
      mergedSigLines[mergedSigLines.length - 1] += ' ' + trimmed;
    } else {
      mergedSigLines.push(trimmed);
    }
  }
  assinatura = mergedSigLines.join('\n');

  return { titulo, ementa, preambulo, artigos, assinatura };
}

interface LeiOrdinariaDetailProps {
  lei: LeiOrdinaria;
  onBack: () => void;
}

const LeiOrdinariaDetail = ({ lei, onBack }: LeiOrdinariaDetailProps) => {
  const [openArtigo, setOpenArtigo] = useState<{ numero: string; texto: string } | null>(null);
  
  const [focusMode, setFocusMode] = useState(false);
  const [focusedIndex, setFocusedIndex] = useState<number>(0);
  const articleRefs = useRef<(HTMLButtonElement | null)[]>([]);

  useEffect(() => {
    if (!focusMode) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            setFocusedIndex(index);
          }
        });
      },
      {
        rootMargin: '-30% 0px -40% 0px', // Ativa no centro da tela
        threshold: 0,
      }
    );

    articleRefs.current.forEach((ref) => {
      if (ref) observer.observe(ref);
    });

    return () => observer.disconnect();
  }, [focusMode]);
  
  const parsed = useMemo(() => {
    if (!lei.texto_completo) return null;
    return parseTextoCompleto(lei.texto_completo);
  }, [lei.texto_completo]);

  const fullUrl = lei.url?.startsWith('http') ? lei.url : 
    lei.url?.startsWith('/') ? `https://www.planalto.gov.br${lei.url}` : 
    lei.url ? `https://www.planalto.gov.br/${lei.url}` : null;

  return (
    <div className="min-h-dvh bg-background pb-20 lg:pb-0">
      <PageHeader
        title={lei.numero_lei}
        subtitle={lei.data_publicacao || undefined}
        onBack={onBack}
        leading={
          <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center shrink-0">
            <FileText className="w-5 h-5 text-primary" />
          </div>
        }
      />


      <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 py-6">
        {/* Brasão */}
        <div className="flex flex-col items-center text-center mb-6">
          <img src={brasaoImg} alt="Brasão da República" loading="eager" decoding="sync" fetchPriority="high" className="w-16 h-16 mb-3" />
          <p className="text-[var(--copper-light)] font-display text-sm font-bold">Presidência da República</p>
          <p className="text-[var(--copper-light)] font-display text-xs">Casa Civil</p>
          <p className="text-muted-foreground font-display text-[11px]">Subchefia para Assuntos Jurídicos</p>
        </div>

        <Tabs defaultValue="lei" className="w-full">
          <TabsList className="bg-secondary/60 rounded-xl h-11 grid grid-cols-2 w-full mb-6">
            <TabsTrigger value="lei" className="rounded-lg text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2">Lei</TabsTrigger>
            <TabsTrigger value="explicacao" className="rounded-lg text-sm font-semibold data-[state=active]:bg-primary data-[state=active]:text-primary-foreground px-4 py-2">Explicação</TabsTrigger>
          </TabsList>

          <TabsContent value="lei" className="space-y-6">
            {parsed ? (
              <>
                {/* Title */}
                {(parsed.titulo || lei.numero_lei) && (
                  <h2 className="text-primary-light font-display text-lg font-bold text-center">
                    {parsed.titulo || lei.numero_lei}
                  </h2>
                )}

                {/* Ementa */}
                {(parsed.ementa || lei.ementa) && (
                  <div className="bg-card/50 border border-red-500/20 rounded-2xl p-3 sm:p-4">
                    <p className="text-red-400 font-body italic text-[15px] leading-relaxed">
                      {parsed.ementa || lei.ementa}
                    </p>
                  </div>
                )}

                {/* Preâmbulo */}
                {parsed.preambulo && (
                  <p className="text-muted-foreground font-body text-sm leading-relaxed">
                    {parsed.preambulo}
                  </p>
                )}

                {/* Artigos */}
                {parsed.artigos.length > 0 ? (
                  <div className="space-y-2">
                    {parsed.artigos.map((art, i) => {
                      const isFocused = focusMode ? focusedIndex === i : true;
                      
                      return (
                        <motion.button
                          key={i}
                          ref={(el) => (articleRefs.current[i] = el)}
                          data-index={i}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: i * 0.02 }}
                          onClick={() => setOpenArtigo(art)}
                          className={`w-full text-left rounded-2xl transition-[transform,opacity] duration-300 group flex overflow-hidden min-h-[68px] ${
                            focusMode 
                              ? isFocused 
                                ? 'bg-card scale-[1.02] shadow-[0_0_20px_rgba(255,255,255,0.05)] border border-primary/30 z-10 relative' 
                                : 'bg-card/40 opacity-40 blur-[1px] grayscale hover:opacity-100 hover:blur-none'
                              : 'bg-card hover:bg-secondary/60'
                          }`}
                        >
                        <div className="w-1.5 bg-primary rounded-l-2xl shrink-0" />
                        <div className="flex items-center gap-3 p-4 flex-1 min-w-0">
                          <div className="w-9 h-9 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                            <Scale className="w-4 h-4 text-primary-light" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="font-display text-[15px] font-bold text-primary-light mb-0.5">
                              {art.numero}
                            </h4>
                            <p className="text-[13px] leading-relaxed line-clamp-2 text-foreground/80 font-body">
                              {art.texto.substring(0, 150)}{art.texto.length > 150 ? '...' : ''}
                            </p>
                          </div>
                          <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary shrink-0 transition-colors" />
                        </div>
                      </motion.button>
                      );
                    })}
                  </div>
                ) : lei.texto_completo ? (
                  <div className="bg-card/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4">
                    {lei.texto_completo.split('\n\n').filter(Boolean).map((paragraph, idx) => (
                      <p key={idx} className="text-foreground/90 font-body text-[14px] leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                ) : null}

                {/* Assinatura */}
                {parsed.assinatura && (
                  <div className="text-center mt-8 space-y-2">
                    {parsed.assinatura.split('\n').filter(l => l.trim()).map((line, i) => {
                      const trimmed = line.trim();
                      // Names in ALL CAPS get their own line; other text flows naturally
                      const isName = /^[A-ZÁÀÂÃÉÈÊÍÏÓÔÕÚÜÇ\s]+$/.test(trimmed) && trimmed.length > 3;
                      return (
                        <p key={i} className={`font-body text-sm text-signature ${isName ? 'font-semibold mt-1' : ''}`}>
                          {trimmed}
                        </p>
                      );
                    })}
                  </div>
                )}
              </>
            ) : (
              /* Fallback: se não houver parse mas houver texto completo */
              lei.texto_completo ? (
                <div className="space-y-4">
                  {lei.numero_lei && (
                    <h2 className="text-primary-light font-display text-lg font-bold text-center">
                      {lei.numero_lei}
                    </h2>
                  )}
                  {lei.ementa && (
                    <div className="bg-card/50 border border-red-500/20 rounded-2xl p-3 sm:p-4">
                      <p className="text-red-400 font-body italic text-[15px] leading-relaxed">
                        {lei.ementa}
                      </p>
                    </div>
                  )}
                  <div className="bg-card/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-4">
                    {lei.texto_completo.split('\n\n').filter(Boolean).map((paragraph, idx) => (
                      <p key={idx} className="text-foreground/90 font-body text-[14px] leading-relaxed">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-card/40 border border-white/5 rounded-2xl p-4 sm:p-6 space-y-3">
                  <p className="text-foreground font-body text-sm leading-relaxed">
                    {lei.ementa}
                  </p>
                  <p className="text-xs text-muted-foreground italic">
                    Texto integral ainda não disponível localmente. Toque no botão abaixo para abrir a publicação no portal oficial do Planalto.
                  </p>
                </div>
              )
            )}

            {/* Ver texto oficial */}
            {fullUrl && (
              <a
                href={fullUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-3 p-4 rounded-2xl bg-card hover:bg-secondary/60 transition-[transform,opacity] group mt-6"
              >
                <div className="w-10 h-10 rounded-xl bg-primary/15 flex items-center justify-center">
                  <ExternalLink className="w-5 h-5 text-primary" />
                </div>
                <div className="flex-1">
                  <p className="text-foreground font-display text-sm font-semibold">Ver texto oficial</p>
                  <p className="text-muted-foreground text-xs">Planalto.gov.br</p>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground group-hover:text-primary transition-colors" />
              </a>
            )}
          </TabsContent>

          <TabsContent value="explicacao" className="py-6">
            <ExplicacaoTab lei={lei} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Régua de Foco FAB */}
      <button
        onClick={() => setFocusMode(!focusMode)}
        className={`fixed bottom-24 right-4 md:right-8 z-40 w-12 h-12 rounded-full flex items-center justify-center shadow-lg transition-[transform,opacity] ${
          focusMode ? 'bg-primary text-primary-foreground scale-110 shadow-primary/30' : 'bg-secondary text-foreground hover:bg-secondary/80'
        }`}
        title="Modo Foco"
      >
        <Focus className="w-5 h-5" />
      </button>

      {/* Bottom sheet for individual article */}
      {openArtigo && (
        <ArtigoBottomSheet
          artigo={{
            id: `${lei.id}-${openArtigo.numero}`,
            numero: openArtigo.numero,
            caput: openArtigo.texto,
          }}
          tabelaNome={`resenha_${lei.id}`}
          onClose={() => setOpenArtigo(null)}
          onNext={parsed?.artigos ? () => {
            const idx = parsed.artigos.findIndex((a) => a.numero === openArtigo.numero);
            if (idx >= 0 && idx < parsed.artigos.length - 1) setOpenArtigo(parsed.artigos[idx + 1]);
          } : undefined}
          onPrev={parsed?.artigos ? () => {
            const idx = parsed.artigos.findIndex((a) => a.numero === openArtigo.numero);
            if (idx > 0) setOpenArtigo(parsed.artigos[idx - 1]);
          } : undefined}
        />
      )}
    </div>
  );
};

export default LeiOrdinariaDetail;

function ExplicacaoTab({ lei }: { lei: LeiOrdinaria }) {
  const [explicacao, setExplicacao] = useState<string | null>(lei.explicacao ?? null);
  const [loading, setLoading] = useState(false);

  const gerar = async () => {
    if (loading) return;
    setLoading(true);
    try {
      // 1. Obtém o texto mais completo possível da lei/publicação
      let textoBase = (lei.texto_completo || '').trim();
      let ementaBase = (lei.ementa || '').trim();

      if (!textoBase) {
        const { data: row } = await (supabase.from as any)('resenha_diaria')
          .select('texto_completo, ementa')
          .eq('id', lei.id)
          .maybeSingle();
        if (row?.texto_completo) textoBase = row.texto_completo.trim();
        if (row?.ementa && !ementaBase) ementaBase = row.ementa.trim();
      }

      const conteudo = textoBase || ementaBase || lei.numero_lei;

      const prompt = `Você é um jurista e professor de Direito especialista em legislação brasileira.
Analise a seguinte publicação oficial da República Federativa do Brasil:

**Norma**: ${lei.numero_lei}
${ementaBase ? `**Ementa**: ${ementaBase}\n` : ''}
**Texto Oficial**:
${conteudo.slice(0, 20000)}

Por favor, elabore uma explicação didática, clara e completa, estruturada com os seguintes tópicos em markdown:
1. **O que é e Contexto**: Visão geral acessível explicando o objetivo da norma.
2. **Principais Mudanças e Dispositivos**: Pontos mais importantes do texto oficial em tópicos objetivos.
3. **A quem se aplica**: Quem é diretamente afetado (cidadãos, empresas, servidores, Judiciário, etc.).
4. **Impacto Prático**: O que muda na prática jurídica e na sociedade a partir de agora.

Escreva em linguagem fluida, precisa e acessível, com formatação rica em markdown (títulos, negritos e listas).`;

      const response = await generateOmniText({
        prompt,
        systemPrompt: 'Você é um assistente jurídico sênior especializado em Direito Constitucional e Legislação Federal Brasileira.',
        temperature: 0.3,
        complexity: 'medium',
      });

      if (response && response.trim()) {
        const novaExplicacao = response.trim();
        setExplicacao(novaExplicacao);
        toast.success('Explicação gerada com sucesso via OmniRoute!');

        // Persiste no banco de dados na tabela resenha_diaria para ficar salvo para sempre
        try {
          await (supabase.from as any)('resenha_diaria')
            .update({ explicacao: novaExplicacao })
            .eq('id', lei.id);
        } catch (dbErr) {
          console.warn('Erro ao salvar explicação no banco:', dbErr);
        }
      } else {
        toast.error('Não foi possível gerar a explicação agora.');
      }
    } catch (e: unknown) {
      console.error('Erro ao gerar explicação via OmniRoute:', e);
      const msg = e instanceof Error ? e.message : 'Falha ao gerar explicação';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  if (explicacao) {
    return (
      <div className="prose prose-sm dark:prose-invert max-w-none font-body text-sm [&_p]:my-2 [&_ul]:my-2 [&_ol]:my-2 [&_li]:my-1 [&_h2]:text-primary-light [&_h3]:text-primary-light [&_h2]:font-display [&_h3]:font-display [&_strong]:text-foreground">
        <ReactMarkdown>{explicacao}</ReactMarkdown>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-16 gap-4">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-primary/20 blur-2xl animate-pulse" />
          <div className="relative w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center shadow-lg shadow-primary/30">
            <Sparkles className="w-8 h-8 text-primary-foreground animate-pulse" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-primary">
          <Loader2 className="w-4 h-4 animate-spin" />
          <span className="font-display text-sm font-semibold">Gerando explicação com IA…</span>
        </div>
        <p className="text-xs text-muted-foreground max-w-xs text-center">
          Estamos analisando o texto oficial e escrevendo uma explicação didática. Isso pode levar alguns segundos.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center py-12 gap-4 text-center">
      <div className="w-14 h-14 rounded-2xl bg-primary/15 flex items-center justify-center">
        <Sparkles className="w-7 h-7 text-primary" />
      </div>
      <div className="space-y-1">
        <h3 className="font-display text-base font-semibold text-foreground">Explicação didática com IA</h3>
        <p className="text-sm text-muted-foreground max-w-sm">
          Gere uma explicação clara e acessível deste ato, escrita por IA a partir do texto oficial.
        </p>
      </div>
      <button
        onClick={gerar}
        className="mt-2 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary text-primary-foreground font-display text-sm font-semibold shadow-lg shadow-primary/20 hover:opacity-90 active:scale-[0.98] transition-[transform,opacity]"
      >
        <Sparkles className="w-4 h-4" />
        Gerar explicação
      </button>
    </div>
  );
}
