import { ReactNode, useEffect, useLayoutEffect, useState } from "react";
import { useLocation, useNavigationType } from "react-router-dom";
import { resetGlobalScroll } from "@/lib/scrollUtils";

interface PageTransitionProps {
  children: ReactNode;
}

/**
 * Page transition — CSS-only. Substituiu o framer-motion.
 * Em navegações POP (voltar do browser/gesto/back button), pulamos a animação
 * de entrada para dar sensação instantânea — comportamento nativo esperado.
 * Em PUSH/REPLACE mantemos o fade sutil de 240ms.
 *
 * A classe `animate-page-in` (index.css) carrega `will-change: transform,
 * opacity` e o keyframe anima `transform`. Enquanto ela estiver aplicada, o
 * invólucro vira bloco de contenção e todo `position: fixed` da página
 * (barras inferiores de Aprender/Anotações/Lembretes etc.) se ancora na
 * página inteira em vez da janela. Por isso a classe sai ao fim da animação
 * (animationend, com timeout de segurança) e o invólucro não impõe
 * `min-h-dvh` próprio: altura mínima e safe area são da página/raiz, uma
 * fonte só, sem rolagem fantasma em página curta.
 */
const PageTransition = ({ children }: PageTransitionProps) => {
  const navType = useNavigationType();
  const { pathname } = useLocation();
  const [animando, setAnimando] = useState(navType !== "POP");

  // A instância pode ser reusada entre rotas: cada troca de rota reinicia
  // a animação (ou pula, no POP) e volta a removê-la ao fim.
  useEffect(() => {
    setAnimando(navType !== "POP");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  useLayoutEffect(() => {
    resetGlobalScroll();
    const rafId = requestAnimationFrame(resetGlobalScroll);
    const t = setTimeout(resetGlobalScroll, 60);
    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(t);
    };
  }, []);

  // Segurança: se o animationend não disparar (aba oculta, reduced-motion
  // com animation:none), remove a classe mesmo assim.
  useEffect(() => {
    if (!animando) return;
    const t = setTimeout(() => setAnimando(false), 320);
    return () => clearTimeout(t);
  }, [animando]);

  return (
    <div
      className={animando ? "animate-page-in" : undefined}
      onAnimationEnd={(e) => {
        if (e.target === e.currentTarget) setAnimando(false);
      }}
    >
      {children}
    </div>
  );
};

export default PageTransition;
