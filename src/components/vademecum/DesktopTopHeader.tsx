import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, Bird, Heart, Search } from 'lucide-react';
import NotificationsSheet, { useUnreadNotifCount } from './NotificationsSheet';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { getFavoritos, type Favorito } from '@/lib/leisFavoritos';

interface Props {
  onSearchClick?: () => void;
  onAssistenteClick?: () => void;
}

const DesktopTopHeader = ({ onSearchClick, onAssistenteClick }: Props) => {
  const navigate = useNavigate();
  const [notifOpen, setNotifOpen] = useState(false);
  const unreadCount = useUnreadNotifCount();
  const [favoritos, setFavoritos] = useState<Favorito[]>([]);

  useEffect(() => {
    const carregarFavoritos = () => {
      setFavoritos(getFavoritos().slice(0, 5));
    };
    carregarFavoritos();
    window.addEventListener('LEIS_FAVORITOS_UPDATED', carregarFavoritos);
    return () => window.removeEventListener('LEIS_FAVORITOS_UPDATED', carregarFavoritos);
  }, []);

  const handleOpenSearch = () => {
    if (onSearchClick) {
      onSearchClick();
      return;
    }
    navigate('/');
    window.setTimeout(() => {
      window.dispatchEvent(new CustomEvent('vacatio:open-search'));
    }, 120);
  };

  return (
    <div className="sticky top-0 z-40 w-full bg-[#0D0D10]/95 backdrop-blur-md border-b border-white/[0.08] h-[64px]">
      {/* Linha sutil de acento no topo */}
      <div className="absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-primary/50 to-transparent pointer-events-none" />

      <div className="relative z-10 h-full max-w-[1360px] mx-auto px-8 flex items-center justify-between gap-4">
        {/* Busca rápida compacta nas páginas internas */}
        <button
          type="button"
          onClick={handleOpenSearch}
          className="flex items-center gap-3 h-10 px-3.5 rounded-xl bg-[#161618] border border-white/10 hover:border-white/20 text-white/55 hover:text-white/80 transition-colors w-full max-w-[360px] cursor-pointer"
        >
          <Search className="w-4 h-4 text-white/45 shrink-0" />
          <span className="text-[13px] truncate flex-1 text-left">
            Pesquisar lei, artigo ou tema...
          </span>
          <span className="text-[10px] font-mono text-white/40 bg-white/[0.06] border border-white/10 px-1.5 py-0.5 rounded">
            Ctrl+K
          </span>
        </button>

        {/* Ações rápidas à direita */}
        <div className="flex items-center gap-2.5">
          {/* Favoritos Rápidos */}
          <Popover>
            <Tooltip delayDuration={250}>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    className="relative shrink-0 w-9 h-9 rounded-full bg-[#161618] border border-white/10 hover:border-white/25 hover:bg-[#1E1E22] flex items-center justify-center transition-colors cursor-pointer"
                    aria-label="Favoritos"
                  >
                    <Heart className="w-4 h-4 text-rose-400" />
                  </button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom">Favoritos Rápidos</TooltipContent>
            </Tooltip>
            <PopoverContent align="end" className="w-80 p-0 border-white/10 shadow-2xl overflow-hidden bg-[#121214]">
              <div className="p-3 bg-[#161618] border-b border-white/10 flex items-center justify-between">
                <h4 className="font-display font-bold text-sm flex items-center gap-2 text-white">
                  <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                  Últimos Favoritos
                </h4>
              </div>
              <div className="max-h-[300px] overflow-y-auto p-2 flex flex-col gap-1">
                {favoritos.length === 0 ? (
                  <p className="text-sm text-white/50 p-4 text-center">Nenhum artigo favoritado ainda.</p>
                ) : (
                  favoritos.map((fav) => (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => navigate(`/lei/${fav.lei_id}?artigo=${fav.artigo_id}`)}
                      className="flex flex-col text-left p-3 rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer"
                    >
                      <span className="font-display font-bold text-sm text-white mb-0.5 line-clamp-1">
                        {fav.artigo_label || fav.artigo_id}
                      </span>
                      <span className="font-body text-xs text-white/50 line-clamp-2">{fav.lei_nome}</span>
                    </button>
                  ))
                )}
              </div>
              <div className="p-2 bg-[#161618] border-t border-white/10">
                <button
                  type="button"
                  onClick={() => navigate('/pessoal/favoritos')}
                  className="w-full py-2 text-xs font-bold text-rose-400 hover:bg-rose-500/10 rounded-lg transition-colors cursor-pointer"
                >
                  Ver todos os favoritos
                </button>
              </div>
            </PopoverContent>
          </Popover>

          {/* Assistente Horus */}
          <Tooltip delayDuration={250}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => (onAssistenteClick ? onAssistenteClick() : navigate('/chat-juridico'))}
                className="relative shrink-0 w-9 h-9 rounded-full bg-[#161618] border border-white/10 hover:border-white/25 hover:bg-[#1E1E22] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Chat Jurídico IA"
              >
                <Bird className="w-4 h-4 text-purple-400" />
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Assistente Jurídico IA</TooltipContent>
          </Tooltip>

          {/* Notificações */}
          <Tooltip delayDuration={250}>
            <TooltipTrigger asChild>
              <button
                type="button"
                onClick={() => setNotifOpen(true)}
                className="relative shrink-0 w-9 h-9 rounded-full bg-[#161618] border border-white/10 hover:border-white/25 hover:bg-[#1E1E22] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Notificações"
              >
                <Bell className="w-4 h-4 text-amber-400" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-primary text-white text-[9.5px] font-bold flex items-center justify-center border border-[#0D0D10]">
                    {unreadCount > 99 ? '99+' : unreadCount}
                  </span>
                )}
              </button>
            </TooltipTrigger>
            <TooltipContent side="bottom">Notificações</TooltipContent>
          </Tooltip>
        </div>
      </div>

      <NotificationsSheet open={notifOpen} onClose={() => setNotifOpen(false)} />
    </div>
  );
};

export default DesktopTopHeader;
