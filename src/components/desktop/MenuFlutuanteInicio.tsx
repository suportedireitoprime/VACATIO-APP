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
    'group relative flex w-[92px] flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80';
  const rotulo = 'text-[11px] font-semibold leading-none tracking-wide';

  return (
    <nav
      aria-label="Atalhos do início"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-6 transition-[left] duration-300 lg:flex lg:left-[var(--desktop-sidebar-w,0px)] lg:right-0"
    >
      <div className="pointer-events-auto flex items-end gap-1 rounded-[28px] border border-red-300/30 bg-gradient-to-br from-red-700 via-red-800 to-[#4a0613] px-3 pb-2.5 pt-2 shadow-[0_24px_60px_rgba(153,27,27,0.55)] backdrop-blur-xl">
        <button type="button" className={item} onClick={() => navigate('/pessoal/favoritos')}>
          <Heart className="h-6 w-6 text-amber-200" strokeWidth={1.9} />
          <span className={rotulo}>Favoritos</span>
        </button>

        <button type="button" className={item} onClick={onNotificacoes}>
          <span className="relative">
            <Bell className="h-6 w-6 text-amber-200" strokeWidth={1.9} />
            {unreadCount > 0 && (
              <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] text-red-900 font-bold shadow">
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
          <span className="-mt-9 flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-amber-100 via-white to-amber-200 shadow-[0_16px_36px_rgba(0,0,0,0.5)] ring-4 ring-red-950/70 transition group-hover:scale-105">
            <Mic className="h-8 w-8 text-red-700" strokeWidth={2} />
          </span>
          <span className="text-[12px] font-bold leading-none tracking-wide">Professor</span>
        </button>

        <button type="button" className={item} onClick={() => navigate('/radar-360')}>
          <Radar className="h-6 w-6 text-amber-200" strokeWidth={1.9} />
          <span className={rotulo}>Radar</span>
        </button>

        <button type="button" className={item} onClick={() => navigate('/boletins')}>
          <Newspaper className="h-6 w-6 text-amber-200" strokeWidth={1.9} />
          <span className={rotulo}>Boletins</span>
        </button>
      </div>
    </nav>
  );
}
