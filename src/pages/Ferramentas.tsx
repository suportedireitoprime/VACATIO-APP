import { useNavigate } from 'react-router-dom';
import { ChevronRight, ScrollText } from 'lucide-react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/vademecum/PageHeader';
import { DESKTOP_TOOLS_FLAT, type DesktopTool } from '@/config/desktopTools';
import TematicaCarrossel from '@/components/ferramentas/TematicaCarrossel';
import ShapeGrid from '@/components/ui/ShapeGrid';

// Tela única de Ferramentas, mesmo estilo e mesmas funções no mobile e no
// desktop. No desktop a grade só ganha colunas e largura confortável.
// Lista única: destaques do mobile mais as ferramentas que só o desktop
// tinha, nenhuma função some na unificação.
const itemBlog: DesktopTool = {
  id: 'blog',
  label: 'Blog Jurídico',
  desc: 'Artigos e análises completas sobre o Direito',
  route: '/blog',
  color: '#E11D48',
  icon: ScrollText,
};

const TODAS_FERRAMENTAS: DesktopTool[] = [...DESKTOP_TOOLS_FLAT, itemBlog];

const DESTAQUE_IDS = ['dicionario', 'boletins', 'offline', 'audioaulas', 'blog'];

const destaques = DESTAQUE_IDS
  .map((id) => TODAS_FERRAMENTAS.find((t) => t.id === id))
  .filter((t): t is DesktopTool => Boolean(t));

const maisFerramentas = TODAS_FERRAMENTAS.filter((t) => !DESTAQUE_IDS.includes(t.id));

const Ferramentas = () => {
  const navigate = useNavigate();

  const renderGrade = (tools: DesktopTool[]) => (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4 lg:gap-4">
      {tools.map((tool, i) => {
        const Icon = tool.icon;
        return (
          <motion.button
            key={tool.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.04 }}
            onClick={() => navigate(tool.route)}
            data-track="ferramenta_abrir"
            data-ferramenta-id={tool.id}
            data-ferramenta-nome={tool.label}
            className="flex flex-col items-start justify-between p-4 rounded-2xl bg-card border border-border/60 shadow-sm hover:border-primary/40 active:scale-[0.99] transition-[transform,opacity] group text-left gap-3 relative cursor-pointer"
          >
            <div className="flex justify-between items-start w-full">
              <Icon
                className="w-8 h-8"
                style={{
                  color: tool.color,
                  filter: 'saturate(1.35) brightness(1.15) drop-shadow(0 2px 6px rgba(0,0,0,0.45))',
                }}
                strokeWidth={1.15}
              />
              <ChevronRight className="w-5 h-5 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0" />
            </div>
            <div className="flex flex-col items-start w-full mt-auto gap-0.5">
              <span className="font-display text-[14px] font-bold leading-tight text-foreground line-clamp-1 w-full">
                {tool.label}
              </span>
              <span className="text-[11px] font-medium text-muted-foreground line-clamp-1 w-full text-left">
                {tool.desc}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );

  const renderSecao = (titulo: string, tools: DesktopTool[]) => (
    <section className="space-y-3">
      <div className="flex items-baseline gap-2 pb-1 border-b border-border/40 px-1">
        <h2 className="font-display text-lg font-bold text-foreground">{titulo}</h2>
      </div>
      {renderGrade(tools)}
    </section>
  );

  return (
    <div className="min-h-dvh bg-background">
      {/* Fundo dinâmico com quadrados mágicos ShapeGrid idêntico ao início do app */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <ShapeGrid
          speed={0.5}
          squareSize={40}
          direction="diagonal"
          borderColor="rgba(255, 255, 255, 0.05)"
          hoverFillColor="rgba(255, 255, 255, 0.1)"
          shape="square"
          hoverTrailAmount={5}
        />
      </div>

      <div className="relative z-10 mx-auto w-full max-w-6xl">
        <PageHeader
          title="Ferramentas"
          subtitle="Recursos para potencializar seus estudos"
          onBack={() => navigate('/')}
        />

        <div className="space-y-6 px-4 sm:px-6 pt-4 pb-[calc(7.5rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))] lg:pb-10">
          {renderSecao('Destaques', destaques)}

          {renderSecao('Mais ferramentas', maisFerramentas)}

          {/* Carrossel Temática Jurídica, igual ao mobile */}
          <section className="mt-2 -mx-2">
            <TematicaCarrossel />
          </section>
        </div>
      </div>
    </div>
  );
};

export default Ferramentas;
