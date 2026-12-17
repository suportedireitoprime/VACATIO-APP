import { Bell, Heart, Mic, Newspaper, Radar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Props = {
  unreadCount: number;
  onNotificacoes: () => void;
  onProfessor: () => void;
};

/**
 * Menu flutuante de rodapé do início desktop, mapa aprovado por Mason:
 * Favoritos de Leis, Notificações, Professor vermelho elevado no centro,
 * Radar e Boletins. Só desktop largo, mobile intacto.
 */
export default function MenuFlutuanteInicio({ unreadCount, onNotificacoes, onProfessor }: Props) {
  const navigate = useNavigate();

  const item =
    'group relative flex w-[92px] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-white/70 transition hover:bg-white/[0.06] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80';
  const rotulo = 'text-[11px] font-semibold leading-none tracking-wide';

  return (
    <nav
      aria-label="Atalhos do início"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-6 lg:flex"
    >
      <div className="pointer-events-auto flex items-end gap-1 rounded-[28px] border border-white/10 bg-[#121014]/90 px-3 pb-2.5 pt-2 shadow-[0_24px_60px_rgba(0,0,0,0.65)] backdrop-blur-xl">
        <button type="button" className={item} onClick={() => navigate('/pessoal/favoritos')}>
          <Heart className="h-6 w-6 text-rose-300" strokeWidth={1.9} />
          <span className={rotulo}>Favoritos</span>
        </button>

        <button type="button" className={item} onClick={onNotificacoes}>
          <span className="relative">
            <Bell className="h-6 w-6 text-amber-200" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-red-600 px-1 text-[10px] font-bold text-white shadow">
                {unreadCount > 99 ? '99+' : unreadCount}
              </span>
            )}
          </span>
          <span className={rotulo}>Notificações</span>
        </button>

        <button
          type="button"
          onClick={onProfessor}
          aria-label="Professor, conversar por voz em tempo real"
          className="group mx-1 flex w-[104px] flex-col items-center gap-1.5 rounded-2xl px-2 pb-2.5 pt-0 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
        >
          <span className="-mt-9 flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-red-500 via-red-600 to-red-800 shadow-[0_16px_36px_rgba(220,38,38,0.5)] ring-4 ring-[#121014] transition group-hover:scale-105">
            <Mic className="h-8 w-8 text-white" strokeWidth={2} />
          </span>
          <span className="text-[12px] font-bold leading-none tracking-wide">Professor</span>
        </button>

        <button type="button" className={item} onClick={() => navigate('/radar-360')}>
          <Radar className="h-6 w-6 text-red-300" strokeWidth={1.9} />
          <span className={rotulo}>Radar</span>
        </button>

        <button type="button" className={item} onClick={() => navigate('/boletins')}>
          <Newspaper className="h-6 w-6 text-orange-200" strokeWidth={1.9} />
          <span className={rotulo}>Boletins</span>
        </button>
      </div>
    </nav>
  );
}
