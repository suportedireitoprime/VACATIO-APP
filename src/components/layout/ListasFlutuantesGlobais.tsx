import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { ArrowUp, Search } from 'lucide-react';

/**
 * Padrao global das listas longas: ao rolar, aparece a barra de pesquisa
 * flutuante no topo e o botao de voltar ao topo, igual ao que a tela da
 * lei ja tinha. A tela da lei fica fora daqui para nao duplicar.
 *
 * A pesquisa flutuante abre a pesquisa certa da tela: na biblioteca abre
 * a pesquisa da biblioteca, nas telas com campo proprio rola ate ele e
 * foca, e nas demais abre a pesquisa global do aplicativo.
 */

const ROTAS_LISTA: RegExp[] = [
  /^\/bibliotecas?(\/.*)?$/,
  /^\/biblioteca-offline$/,
  /^\/legislacao\/(codigos|estatutos)$/,
  /^\/legislacao-estadual(\/.*)?$/,
  /^\/feed(\/posts)?$/,
  /^\/noticias$/,
  /^\/novidades$/,
  /^\/blog$/,
  /^\/jurisprudencia(\/.*)?$/,
  /^\/ferramentas(\/.*)?$/,
  /^\/anotacoes$/,
  /^\/pessoal\/.*$/,
  /^\/audio-?aulas(\/.*)?$/,
  /^\/audio-?leis$/,
  /^\/boletins(-noticias)?(\/.*)?$/,
  /^\/radar.*$/,
  /^\/radares$/,
  /^\/normas\/.*$/,
  /^\/resumos-juridicos(\/.*)?$/,
  /^\/aprender(\/(categoria|area)\/.*|\/(teoria|trilhas|questoes|flashcards))?$/,
  /^\/tematica-juridica$/,
  /^\/modo-offline(\/.*)?$/,
  /^\/praticar(\/area\/.*)?$/,
  /^\/estudos$/,
];

function ehRotaDeLista(pathname: string) {
  return ROTAS_LISTA.some((re) => re.test(pathname));
}

function campoDePesquisaDaTela(): HTMLInputElement | null {
  const campos = document.querySelectorAll<HTMLInputElement>(
    'input[type="search"], input[placeholder*="uscar" i], input[placeholder*="esquisar" i]',
  );
  for (const campo of campos) {
    if (campo.disabled || campo.readOnly) continue;
    // Fora campos escondidos, como os da Home persistente oculta.
    if (campo.closest('[inert], [hidden], [aria-hidden="true"]')) continue;
    const estilo = window.getComputedStyle(campo);
    if (estilo.display === 'none' || estilo.visibility === 'hidden') continue;
    if (campo.offsetParent === null && estilo.position !== 'fixed') continue;
    return campo;
  }
  return null;
}

export default function ListasFlutuantesGlobais() {
  const { pathname } = useLocation();
  const ativa = ehRotaDeLista(pathname);
  // Blog e a unica lista sem pesquisa flutuante ao rolar, pedido de Mason
  // em 2026-12-15. O botao de voltar ao topo continua valendo nele.
  const semBuscaFlutuante = pathname === '/blog';
  const [mostrarTopo, setMostrarTopo] = useState(false);
  const [mostrarBusca, setMostrarBusca] = useState(false);
  const roladorRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMostrarTopo(false);
    setMostrarBusca(false);
    roladorRef.current = null;
    if (!ativa) return;

    let raf = 0;
    const medir = (alvo?: EventTarget | null) => {
      raf = 0;
      let y = Math.max(
        window.scrollY || 0,
        document.documentElement?.scrollTop || 0,
        document.body?.scrollTop || 0,
      );
      // Lista com rolagem propria: quem rolou manda no botao.
      if (alvo instanceof HTMLElement && alvo !== document.body && alvo.scrollTop > y) {
        y = alvo.scrollTop;
        roladorRef.current = alvo;
      } else if (y > 0) {
        roladorRef.current = null;
      }
      setMostrarTopo(y > 240);
      setMostrarBusca(!semBuscaFlutuante && y > 260);
    };
    const aoRolar = (e: Event) => {
      const alvo = e.target;
      if (!raf) raf = requestAnimationFrame(() => medir(alvo));
    };
    window.addEventListener('scroll', aoRolar, { passive: true });
    document.addEventListener('scroll', aoRolar, { passive: true, capture: true });
    medir();
    const t = setTimeout(() => medir(), 80);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      clearTimeout(t);
      window.removeEventListener('scroll', aoRolar);
      document.removeEventListener('scroll', aoRolar, { capture: true });
    };
  }, [ativa, pathname, semBuscaFlutuante]);

  if (!ativa) return null;

  const voltarAoTopo = () => {
    roladorRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    document.documentElement?.scrollTo?.({ top: 0, behavior: 'smooth' });
  };

  const abrirPesquisa = () => {
    // Na entrada da biblioteca quem escuta e a pesquisa da biblioteca.
    // Dentro de colecao e area nao ha esse ouvinte, vale o campo da tela.
    if (/^\/bibliotecas?$/.test(pathname)) {
      window.dispatchEvent(new CustomEvent('biblioteca-abrir-pesquisa'));
      return;
    }
    const campo = campoDePesquisaDaTela();
    if (campo) {
      campo.scrollIntoView({ behavior: 'smooth', block: 'center' });
      window.setTimeout(() => campo.focus({ preventScroll: true }), 350);
      return;
    }
    window.dispatchEvent(new CustomEvent('vacatio:open-search'));
  };

  const rotuloBusca = /^\/bibliotecas?(\/|$)/.test(pathname)
    ? 'Buscar livro...'
    : 'Pesquisar...';

  return (
    <>
      {!semBuscaFlutuante && (
      <div
        aria-hidden={!mostrarBusca}
        className={`fixed inset-x-0 top-[calc(var(--sai-top,0px)+10px)] lg:top-[62px] z-40 px-4 pointer-events-none lg:left-[var(--desktop-sidebar-w,0px)] lg:right-0 transition-[opacity,transform] duration-150 ease-out ${
          mostrarBusca ? 'translate-y-0 opacity-100' : '-translate-y-2.5 opacity-0'
        }`}
      >
        <button
          type="button"
          onClick={abrirPesquisa}
          tabIndex={mostrarBusca ? 0 : -1}
          aria-label="Abrir pesquisa"
          className={`${
            mostrarBusca ? 'pointer-events-auto' : 'pointer-events-none'
          } mx-auto flex w-full max-w-xl items-center gap-3 rounded-full border border-white/30 bg-black px-4 py-3 text-left shadow-[0_18px_44px_rgba(0,0,0,0.85)] ring-1 ring-white/10 transition-transform duration-150 hover:scale-[1.01] active:scale-[0.98] cursor-pointer`}
        >
          <Search className="h-5 w-5 shrink-0 text-white/70" />
          <span className="text-sm text-white/60">{rotuloBusca}</span>
        </button>
      </div>
      )}

      <button
        type="button"
        onClick={voltarAoTopo}
        aria-hidden={!mostrarTopo}
        aria-label="Voltar ao topo"
        tabIndex={mostrarTopo ? 0 : -1}
        className={`fixed bottom-[calc(6rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:bottom-[calc(1.5rem+var(--active-mini-player-offset,0px))] right-[calc(1rem+var(--sai-right,0px))] lg:right-6 z-40 grid h-12 w-12 place-items-center rounded-full border border-white/25 bg-primary text-primary-foreground shadow-[0_12px_32px_rgba(0,0,0,0.55)] transition-[opacity,transform] duration-300 ease-out hover:scale-105 active:scale-95 ${
          mostrarTopo
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : 'translate-y-3 opacity-0 pointer-events-none'
        }`}
      >
        <ArrowUp className="h-5 w-5" />
      </button>
    </>
  );
}
