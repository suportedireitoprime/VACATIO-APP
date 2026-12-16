import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

export type ConteudoTipo =
  | 'videoaula'
  | 'livro'
  | 'blog'
  | 'resumo'
  | 'noticia'
  | 'obra';

export interface ConteudoResultado {
  entity_type: ConteudoTipo;
  entity_id: string;
  entity_table: string;
  title: string;
  subtitle: string | null;
  snippet: string | null;
  thumb_url: string | null;
  route: string;
  score: number;
}

export function useBuscaConteudo(termo: string, tipo: ConteudoTipo | 'tudo' = 'tudo') {
  const [resultados, setResultados] = useState<ConteudoResultado[]>([]);
  const [loading, setLoading] = useState(false);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);
  // Sequência da requisição: resposta de termo antigo nunca sobrescreve a
  // do termo atual ao digitar rápido (fora de ordem é descartada).
  const seqRef = useRef(0);

  const tentarNovamente = useCallback(() => setTentativa((v) => v + 1), []);

  useEffect(() => {
    const q = termo.trim();
    const seq = ++seqRef.current;
    if (q.length < 2) {
      setResultados([]);
      setErro(false);
      setLoading(false);
      return;
    }
    const t = setTimeout(async () => {
      if (seq !== seqRef.current) return;
      setLoading(true);
      setErro(false);
      try {
        const { data, error } = await supabase.rpc('buscar_conteudo', {
          _termo: q,
          _tipo: tipo === 'tudo' ? null : tipo,
          _limit: 60,
        });
        if (seq !== seqRef.current) return; // resposta fora de ordem
        if (error || !Array.isArray(data)) {
          // Erro separado de vazio: quem chama mostra "tentar de novo",
          // não "nada encontrado".
          setResultados([]);
          setErro(true);
          return;
        }
        setResultados(data as ConteudoResultado[]);
        // fire-and-forget log de hit
        supabase.from('search_hits').insert({
          termo: q,
          termo_norm: q.toLowerCase(),
          tipo: tipo === 'tudo' ? null : tipo,
        }).then(() => {});
        // GA4 `search` + Meta `Search`
        import('@/lib/appEvents')
          .then(({ appEvents }) => appEvents.search(q, (data as unknown[]).length))
          .catch(() => {});
      } catch {
        if (seq !== seqRef.current) return;
        setResultados([]);
        setErro(true);
      } finally {
        if (seq === seqRef.current) setLoading(false);
      }
    }, 280);
    return () => clearTimeout(t);
  }, [termo, tipo, tentativa]);

  return { resultados, loading, erro, tentarNovamente };
}
