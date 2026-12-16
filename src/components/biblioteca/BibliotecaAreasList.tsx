import { memo, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Target } from 'lucide-react';
import { CONCURSOS } from '@/lib/bibliotecaConcursos';
import { BibliotecaCategoriaAreaCard, dividirAreas } from './categoria/BibliotecaCategoriaAreaCard';
import { haptic } from '@/lib/nativeHaptics';

export interface BibliotecaAreaResumo {
  name: string;
  capa?: string;
  count: number;
}

interface BibliotecaAreasListProps {
  materias: BibliotecaAreaResumo[];
  onSelectArea: (areaName: string) => void;
}

function Cabecalho({ titulo, subtitulo }: { titulo: string; subtitulo?: string }) {
  return (
    <div className="flex items-baseline gap-2.5 mb-3">
      <span className="w-[3px] h-5 rounded-full bg-primary shrink-0 translate-y-0.5" aria-hidden="true" />
      <h2 className="font-display text-lg sm:text-xl font-black uppercase tracking-wide text-white leading-none">
        {titulo}
      </h2>
      {subtitulo && <span className="text-xs text-white/50">{subtitulo}</span>}
    </div>
  );
}

/**
 * Áreas do Direito no mobile em formato de livro, igual ao carrossel de
 * capas do desktop, com a seção de concursos (cursos) com capa própria
 * antes das áreas. Contagem de cada concurso é a soma real dos livros
 * das disciplinas da prova que existem no acervo.
 */
const BibliotecaAreasList = ({ materias, onSelectArea }: BibliotecaAreasListProps) => {
  const navigate = useNavigate();

  const concursos = useMemo(
    () =>
      CONCURSOS.map((c) => ({
        name: c.nome,
        count: materias
          .filter((m) => c.areas.includes(m.name))
          .reduce((total, m) => total + m.count, 0),
        destino: `/bibliotecas/areas/concurso-${c.id}`,
        simbolo: c.simbolo,
        cor: c.cor,
        capa: c.capa,
      })).filter((item) => item.count > 0),
    [materias],
  );

  const { emAlta, restantes } = useMemo(() => dividirAreas(materias, 6), [materias]);
  const nomesEmAlta = useMemo(() => new Set(emAlta.map((a) => a.name)), [emAlta]);

  if (!materias || materias.length === 0) return null;

  const grade = (itens: typeof materias, destaque = false) => (
    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
      {itens.map((m) => (
        <BibliotecaCategoriaAreaCard
          key={m.name}
          area={m}
          variant="mobile"
          formatoCapa
          destaque={destaque || nomesEmAlta.has(m.name)}
          onClick={() => {
            haptic.selection();
            onSelectArea(m.name);
          }}
        />
      ))}
    </div>
  );

  return (
    <section className="px-6 sm:px-8 lg:px-14 pt-2 pb-4">
      {concursos.length > 0 && (
        <div className="mb-7">
          <Cabecalho titulo="Concursos" subtitulo="livros de cada prova" />
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {concursos.map((c) => (
              <BibliotecaCategoriaAreaCard
                key={c.destino}
                area={c}
                variant="mobile"
                formatoCapa
                destaque
                onClick={() => {
                  haptic.selection();
                  navigate(c.destino);
                }}
              />
            ))}
          </div>
          <p className="mt-2.5 flex items-center gap-1.5 text-xs text-white/45">
            <Target className="h-3.5 w-3.5 text-primary" strokeWidth={1.8} />
            Toque em um concurso para ver as áreas da prova.
          </p>
        </div>
      )}

      <Cabecalho titulo="Áreas do Direito" subtitulo={`${materias.length} áreas`} />
      {emAlta.length > 0 ? (
        <>
          {grade(emAlta, true)}
          {restantes.length > 0 && <div className="mt-2.5">{grade(restantes)}</div>}
        </>
      ) : (
        grade(materias)
      )}
    </section>
  );
};

export default memo(BibliotecaAreasList);
