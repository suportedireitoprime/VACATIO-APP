import { useLocation } from 'react-router-dom';
import { useIsDesktop } from '@/hooks/use-desktop';
import DesktopTopHeader from '@/components/vademecum/DesktopTopHeader';
import DesktopBreadcrumb from '@/components/vademecum/DesktopBreadcrumb';

// Rotas onde NÃO queremos o cabeçalho amarelo global:
// - Index (`/`) já renderiza o próprio DesktopTopHeader
// - Rotas públicas/onboarding/auth: o cabeçalho não faz sentido
const EXCLUDED_EXACT = new Set<string>([
  '/',
  '/biblioteca',
  '/bibliotecas',
  '/blog',
  '/pilulas',
  '/ferramentas/dicionario',
  '/boletins',
  '/boletins-noticias',
  '/audioaulas',
  '/aulas',
  '/feed',
  '/auth',
  '/landing',
  '/privacidade',
  '/termos',
  '/excluir-conta',
  '/reset-password',
  '/onboarding',
  '/chat-juridico',
  // Radar tem busca própria dentro da página, sem barra global nem rota no topo
  '/radar-360',
]);

const EXCLUDED_PREFIXES = ['/desktop-link/', '/legislacao', '/boletins/', '/boletins-noticias/', '/audioaulas/'];

export const rotaSemCabecalhoGlobal = (pathnameBruto: string) => {
  const pathname = pathnameBruto.length > 1 ? pathnameBruto.replace(/\/+$/, '') : pathnameBruto;
  return EXCLUDED_EXACT.has(pathname) || EXCLUDED_PREFIXES.some((p) => pathname.startsWith(p));
};

const GlobalDesktopHeader = () => {
  const isDesktop = useIsDesktop();
  const location = useLocation();

  if (!isDesktop) return null;
  if (rotaSemCabecalhoGlobal(location.pathname)) return null;

  return (
    <>
      <DesktopTopHeader />
      <DesktopBreadcrumb />
    </>
  );
};

export default GlobalDesktopHeader;
