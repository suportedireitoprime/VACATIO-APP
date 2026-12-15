import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import {
  getLeisLidas,
  resolverLeiIdCanonico,
  syncLeisLidasFromSupabase,
  LEIS_LIDAS_EVENT,
  LEIS_RECENTES_EVENT,
} from '@/lib/leisRecentes';

/** Conjunto de leis já abertas pela pessoa, atualizado ao abrir uma lei. */
export function useLeisLidas(): Set<string> {
  const [lidas, setLidas] = useState<Set<string>>(() => getLeisLidas());

  useEffect(() => {
    const atualizar = () => setLidas(getLeisLidas());
    atualizar();
    void syncLeisLidasFromSupabase().then(atualizar);
    window.addEventListener(LEIS_LIDAS_EVENT, atualizar);
    window.addEventListener(LEIS_RECENTES_EVENT, atualizar);
    window.addEventListener('storage', atualizar);
    return () => {
      window.removeEventListener(LEIS_LIDAS_EVENT, atualizar);
      window.removeEventListener(LEIS_RECENTES_EVENT, atualizar);
      window.removeEventListener('storage', atualizar);
    };
  }, []);

  return lidas;
}

interface LeiLidaTagProps {
  leiId?: string | null;
  /** Conjunto já carregado pelo pai, evita um hook por cartão em listas grandes. */
  lidas?: Set<string>;
  compact?: boolean;
  className?: string;
}

/** Tag Lido ou Não lido da lei, igual no desktop e no mobile. */
function LeiLidaTagComHook(props: LeiLidaTagProps) {
  const lidas = useLeisLidas();
  return <LeiLidaTagView {...props} lidas={lidas} />;
}

export function LeiLidaTag(props: LeiLidaTagProps) {
  if (!props.lidas) return <LeiLidaTagComHook {...props} />;
  return <LeiLidaTagView {...props} lidas={props.lidas} />;
}

function LeiLidaTagView({ leiId, lidas, compact = false, className = '' }: LeiLidaTagProps & { lidas: Set<string> }) {
  const id = resolverLeiIdCanonico(leiId);
  if (!id) return null;
  const lida = lidas.has(id);

  return (
    <span
      aria-label={lida ? 'Lei já aberta' : 'Lei ainda não aberta'}
      className={`inline-flex items-center gap-1 rounded-full border font-bold uppercase tracking-wider shrink-0 ${
        compact ? 'px-1.5 py-px text-[8.5px]' : 'px-2 py-0.5 text-[9.5px]'
      } ${
        lida
          ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
          : 'bg-black/35 border-white/25 text-white/75'
      } ${className}`}
    >
      {lida ? (
        <Check className={compact ? 'w-2.5 h-2.5' : 'w-3 h-3'} strokeWidth={3} />
      ) : (
        <span className="w-1.5 h-1.5 rounded-full bg-white/60" aria-hidden="true" />
      )}
      {lida ? 'Lido' : 'Não lido'}
    </span>
  );
}

export default LeiLidaTag;
