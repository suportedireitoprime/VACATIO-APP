import { useEffect, useState } from 'react';
import { Bell, ChevronLeft, ChevronRight, Heart, Mic, Newspaper, Radar } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

type Props = {
  unreadCount: number;
  onNotificacoes: () => void;
  onProfessor: () => void;
};

const CHAVE_RECOLHIDO = 'vacatio-menu-flutuante-recolhido';

/**
 * Menu flutuante de rodapé do início desktop, mapa aprovado por Mason:
 * Favoritos de Leis, Notificações, Professor vermelho elevado no centro,
 * Radar e Boletins. Só desktop largo, mobile intacto.
 *
 * Fundo com o mesmo degradê da capa do painel: a arte dos pilares do
 * cabeçalho desktop, o véu em degradê horizontal por cima e a base
 * bg-hero-panel-yellow. Setinha no lado direito recolhe o menu para um
 * botão pequeno e a setinha contrária traz de volta, com a escolha salva.
 */
export default function MenuFlutuanteInicio({ unreadCount, onNotificacoes, onProfessor }: Props) {
  const navigate = useNavigate();
  const [recolhido, setRecolhido] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(CHAVE_RECOLHIDO) === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAVE_RECOLHIDO, recolhido ? '1' : '0');
    } catch {
      /* armazenamento indisponível, o menu segue funcionando na sessão */
    }
  }, [recolhido]);

  const item =
    'group relative flex w-[92px] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 py-2.5 text-white/90 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80';
  const rotulo = 'text-[11px] font-semibold leading-none tracking-wide';
  const foco = recolhido ? -1 : undefined;

  return (
    <nav
      aria-label="Atalhos do início"
      className="pointer-events-none fixed inset-x-0 bottom-5 z-40 hidden justify-center px-6 transition-[left] duration-300 lg:flex lg:left-[var(--desktop-sidebar-w,0px)] lg:right-0"
    >
      <div className="pointer-events-auto relative flex items-end rounded-[28px] border border-red-300/30 bg-hero-panel-yellow shadow-[0_24px_60px_rgba(153,27,27,0.55)] backdrop-blur-xl">
        {/* Mesmo degradê da capa: arte dos pilares recortada no rodapé e
            véu horizontal idêntico ao do cabeçalho desktop por cima. */}
        <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-[28px]">
          <img
            src={`${import.meta.env.BASE_URL}images/hero-pillars-desktop.webp`}
            alt=""
            width={1440}
            height={240}
            loading="lazy"
            decoding="async"
            className="h-full w-full select-none object-cover object-top opacity-95"
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(90deg, rgba(64,6,18,0.72) 0%, rgba(92,9,26,0.58) 38%, rgba(74,5,18,0.28) 72%, rgba(28,4,10,0.42) 100%)',
            }}
          />
          {/* Vermelho do painel mais forte embaixo, mesmas cores oficiais */}
          <div
            className="absolute inset-0"
            style={{
              background:
                'linear-gradient(180deg, hsl(352 58% 44% / 0.10) 0%, hsl(348 80% 50% / 0.42) 58%, hsl(348 84% 52% / 0.88) 100%)',
            }}
          />
          {/* Brilhinho discreto passando pelo menu */}
          <div aria-hidden="true" className="menu-rodape-brilho absolute inset-y-0 left-0 w-1/3" />
          <div className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-red-200/70 to-transparent" />
        </div>

        <div
          aria-hidden={recolhido}
          className={`relative z-10 -mt-9 flex items-end gap-1 overflow-hidden pb-2.5 pl-3 pt-11 transition-[max-width,opacity,transform,padding] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none ${
            recolhido
              ? 'pointer-events-none max-w-0 -translate-x-3 pl-0 opacity-0'
              : 'max-w-[560px] translate-x-0 opacity-100'
          }`}
        >
          <button type="button" className={item} tabIndex={foco} onClick={() => navigate('/pessoal/favoritos')}>
            <Heart className="menu-rodape-svg h-6 w-6 text-amber-200" strokeWidth={1.9} />
            <span className={rotulo}>Favoritos</span>
          </button>

          <button type="button" className={item} tabIndex={foco} onClick={onNotificacoes}>
            <span className="relative">
              <Bell className="menu-rodape-svg h-6 w-6 text-amber-200 [animation-delay:0.45s]" strokeWidth={1.9} />
              {unreadCount > 0 && (
                <span className="absolute -right-2.5 -top-2 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-amber-300 px-1 text-[10px] font-bold text-red-900 shadow">
                  {unreadCount > 99 ? '99+' : unreadCount}
                </span>
              )}
            </span>
            <span className={rotulo}>Notificações</span>
          </button>

          <button
            type="button"
            onClick={onProfessor}
            tabIndex={foco}
            aria-label="Professor, conversar por voz em tempo real"
            className="group mx-1 flex w-[104px] shrink-0 flex-col items-center gap-1.5 rounded-2xl px-2 pb-2.5 pt-0 text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80"
          >
            <span className="-mt-9 flex h-[68px] w-[68px] items-center justify-center rounded-full bg-gradient-to-br from-amber-100 via-white to-amber-200 shadow-[0_16px_36px_rgba(0,0,0,0.5)] ring-4 ring-red-950/70 transition group-hover:scale-105">
              <Mic className="menu-rodape-svg h-8 w-8 text-red-700 [animation-delay:0.9s]" strokeWidth={2} />
            </span>
            <span className="text-[12px] font-bold leading-none tracking-wide">Professor</span>
          </button>

          <button type="button" className={item} tabIndex={foco} onClick={() => navigate('/radar-360')}>
            <Radar className="menu-rodape-svg h-6 w-6 text-amber-200 [animation-delay:1.35s]" strokeWidth={1.9} />
            <span className={rotulo}>Radar</span>
          </button>

          <button type="button" className={item} tabIndex={foco} onClick={() => navigate('/boletins')}>
            <Newspaper className="menu-rodape-svg h-6 w-6 text-amber-200 [animation-delay:1.8s]" strokeWidth={1.9} />
            <span className={rotulo}>Boletins</span>
          </button>
        </div>

        {/* Setinha do lado direito: recolhe o menu e traz de volta */}
        <button
          type="button"
          onClick={() => setRecolhido((v) => !v)}
          aria-expanded={!recolhido}
          aria-label={recolhido ? 'Expandir menu do rodapé' : 'Recolher menu do rodapé'}
          title={recolhido ? 'Expandir menu' : 'Recolher menu'}
          className={`relative z-10 mb-2.5 mr-2 flex shrink-0 items-center justify-center self-end rounded-full border border-white/25 bg-black/35 text-white shadow transition-all duration-500 hover:bg-black/55 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/80 motion-reduce:transition-none ${
            recolhido ? 'ml-2 mt-2 h-11 w-11' : 'ml-1 h-9 w-7'
          }`}
        >
          {recolhido ? (
            <ChevronLeft className="h-5 w-5" strokeWidth={2.4} />
          ) : (
            <ChevronRight className="h-5 w-5" strokeWidth={2.4} />
          )}
        </button>
      </div>
    </nav>
  );
}
