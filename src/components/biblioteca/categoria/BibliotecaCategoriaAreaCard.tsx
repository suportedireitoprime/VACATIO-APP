import React, { memo } from 'react';
import { ChevronRight, PiggyBank, Building2, ShieldCheck, Landmark, Receipt, Gavel, type LucideIcon } from 'lucide-react';
import { capaForArea, styleForArea } from '@/lib/bibliotecaIcons';

export interface AreaItem {
  name: string;
  capa?: string;
  count: number;
  /** Coleção de destino quando diferente da atual, exemplo área da coleção OAB. */
  colecaoId?: string;
  /** Rota de destino quando diferente da área, exemplo categoria de concurso. */
  destino?: string;
  /** Símbolo representativo da categoria de concurso. */
  simbolo?: string;
  cor?: string;
}

export interface ObjetivoSecao {
  titulo: string;
  subtitulo: string;
  itens: AreaItem[];
}

/**
 * Separa as áreas em Em alta (mais livros no acervo, dados reais) e o
 * restante em ordem alfabética, para a pessoa se achar rápido.
 */
export function dividirAreas(areas: AreaItem[], limiteEmAlta = 8) {
  const ordenadas = [...areas].sort(
    (a, b) => b.count - a.count || a.name.localeCompare(b.name),
  );
  const emAlta = areas.length > limiteEmAlta ? ordenadas.slice(0, limiteEmAlta) : [];
  const nomesEmAlta = new Set(emAlta.map((a) => a.name));
  const restantes = areas
    .filter((a) => !nomesEmAlta.has(a.name))
    .sort((a, b) => a.name.localeCompare(b.name));
  return { emAlta, restantes };
}

const SIMBOLOS: Record<string, LucideIcon> = {
  caixa: PiggyBank,
  inss: Building2,
  delegado: ShieldCheck,
  tjsp: Landmark,
  fiscal: Receipt,
  magistratura: Gavel,
};

interface BibliotecaCategoriaAreaCardProps {
  area: AreaItem;
  index?: number;
  onClick: () => void;
  variant?: 'desktop' | 'mobile';
  destaque?: boolean;
  /** Cartão em formato de capa de livro, para o carrossel do desktop. */
  formatoCapa?: boolean;
}

export const BibliotecaCategoriaAreaCard = memo(function BibliotecaCategoriaAreaCard({
  area,
  onClick,
  variant = 'mobile',
  destaque = false,
  formatoCapa = false,
}: BibliotecaCategoriaAreaCardProps) {
  const s = styleForArea(area.name);
  const Icon = (area.simbolo && SIMBOLOS[area.simbolo]) || s.icon;
  const corIcone = area.cor ?? s.color;
  const desktop = variant === 'desktop';

  // Categoria de concurso: capa de concurso da biblioteca como imagem do
  // cartão, selo e cena visíveis no topo, nome e contagem sobre véu na base.
  if ((formatoCapa || destaque) && area.simbolo && area.capa) {
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Abrir ${area.name}, ${area.count} ${area.count === 1 ? 'livro' : 'livros'}`}
        className={`group relative flex w-full flex-col justify-end overflow-hidden text-left transition-transform duration-200 hover:-translate-y-1 active:scale-[0.99] ${
          formatoCapa
            ? `h-full ${desktop ? 'min-h-[224px]' : 'min-h-[210px]'} rounded-2xl`
            : `rounded-3xl ${desktop ? 'min-h-[224px]' : 'min-h-[210px]'}`
        }`}
      >
        <img
          src={area.capa}
          alt=""
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-top"
        />
        <span
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-black/90 via-black/55 to-transparent"
        />
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[7px] bg-black/25" />
        <span className="relative block p-4 pl-5">
          <span className="block text-[16px] font-bold leading-snug tracking-tight text-white line-clamp-2">
            {area.name}
          </span>
          <span className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/85">
            <span className="rounded-full bg-white/20 px-1.5 py-px text-[11px] font-bold leading-tight text-white">
              {area.count}
            </span>
            {area.count === 1 ? 'livro no acervo' : 'livros no acervo'}
          </span>
        </span>
      </button>
    );
  }

  // Formato de capa: cartão alto de carrossel, lombada à esquerda, ícone e
  // sigla no topo, nome inteiro e contagem na base.
  if (formatoCapa) {
    const capa = capaForArea(area.name);
    return (
      <button
        type="button"
        onClick={onClick}
        aria-label={`Abrir ${area.name}, ${area.count} ${area.count === 1 ? 'livro' : 'livros'}`}
        className={`group relative flex h-full ${desktop ? 'min-h-[224px]' : 'min-h-[210px]'} w-full flex-col justify-between overflow-hidden rounded-2xl p-4 pl-5 text-left transition-transform duration-200 hover:-translate-y-1 active:scale-[0.99] ${
          destaque ? '' : 'bg-zinc-800/70 hover:bg-zinc-800'
        }`}
        style={
          destaque
            ? { background: `linear-gradient(160deg, ${capa.cor} 0%, ${capa.corEscura} 100%)` }
            : undefined
        }
      >
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[7px] bg-black/25" />
        <span aria-hidden="true" className="absolute inset-y-0 left-[7px] w-px bg-white/15" />
        <span className="flex w-full items-start justify-between gap-2">
          <Icon
            className={`h-9 w-9 ${destaque ? 'text-white' : ''}`}
            style={destaque ? undefined : { color: corIcone }}
            strokeWidth={1.3}
          />
          <span
            className={`rounded-full px-2 py-0.5 text-[11px] font-extrabold tracking-wide ${
              destaque ? 'bg-white/15 text-white' : 'bg-white/[0.07] text-zinc-300'
            }`}
          >
            {capa.sigla}
          </span>
        </span>
        <span className="mt-6 block">
          <span
            className={`block text-[16px] font-bold leading-snug tracking-tight line-clamp-3 ${
              destaque ? 'text-white' : 'text-zinc-50'
            }`}
          >
            {area.name}
          </span>
          <span
            className={`mt-2 flex items-center gap-1.5 text-[12px] font-medium ${
              destaque ? 'text-white/85' : 'text-zinc-400'
            }`}
          >
            <span
              className={`rounded-full px-1.5 py-px text-[11px] font-bold leading-tight ${
                destaque ? 'bg-white/20 text-white' : 'bg-white/[0.07] text-zinc-200'
              }`}
            >
              {area.count}
            </span>
            {area.count === 1 ? 'livro no acervo' : 'livros no acervo'}
          </span>
        </span>
      </button>
    );
  }

  // Em alta: capa colorida grande, nas cores das principais do Dia a Dia,
  // ícone grande direto na capa, sem caixinha atrás.
  if (destaque) {
    const capa = capaForArea(area.name);
    return (
      <button
        type="button"
        onClick={onClick}
        className={`group flex w-full flex-col justify-between rounded-3xl text-left transition-transform active:scale-[0.99] ${
          desktop ? 'min-h-[172px] p-5' : 'min-h-[156px] p-4'
        }`}
        style={{
          background: `linear-gradient(145deg, ${capa.cor} 0%, ${capa.corEscura} 100%)`,
        }}
      >
        <span className="flex w-full items-start justify-between gap-2">
          <Icon className="h-11 w-11 text-white" strokeWidth={1.4} />
          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-extrabold tracking-wide text-white">
            {capa.sigla}
          </span>
        </span>
        <span className="mt-6 block">
          <span className="block text-[17px] font-bold leading-snug tracking-tight text-white line-clamp-2">
            {area.name}
          </span>
          <span className="mt-1.5 flex items-center gap-1.5 text-[12px] font-medium text-white/85">
            <span className="rounded-full bg-white/20 px-1.5 py-px text-[11px] font-bold leading-tight text-white">
              {area.count}
            </span>
            {area.count === 1 ? 'livro no acervo' : 'livros no acervo'}
          </span>
        </span>
      </button>
    );
  }

  // Demais áreas: fundo cinza neutro, sem contorno vermelho e sem brilho,
  // ícone grande colorido direto, sem fundo atrás dele.
  return (
    <button
      type="button"
      onClick={onClick}
      className={`group flex w-full items-center gap-3.5 rounded-2xl bg-zinc-800/70 text-left transition-colors hover:bg-zinc-800 active:scale-[0.99] ${
        desktop ? 'px-4 py-4' : 'px-4 py-3.5'
      }`}
    >
      <Icon
        className="h-8 w-8 shrink-0"
        style={{ color: corIcone }}
        strokeWidth={1.5}
      />

      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-semibold leading-snug tracking-tight text-zinc-50 line-clamp-2">
          {area.name}
        </span>
        <span className="mt-1 flex items-center gap-1.5 text-[12px] font-medium text-zinc-400">
          <span className="rounded-full bg-white/[0.07] px-1.5 py-px text-[11px] font-bold leading-tight text-zinc-200">
            {area.count}
          </span>
          {area.count === 1 ? 'livro no acervo' : 'livros no acervo'}
        </span>
      </span>

      <ChevronRight className="h-4 w-4 shrink-0 text-zinc-500 transition-[transform,opacity] group-hover:translate-x-0.5 group-hover:text-zinc-300" strokeWidth={1.8} />
    </button>
  );
});
