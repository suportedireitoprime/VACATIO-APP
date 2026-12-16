import { ShieldCheck, Bell, Info, Trash2, ChevronRight, MessageCircle, Settings } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/vademecum/PageHeader';

const Configuracoes = () => {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh bg-background text-foreground pb-[calc(6rem+var(--sai-bottom,0px)+var(--active-mini-player-offset,0px))]">
      <PageHeader
        title="Configurações"
        subtitle="Conta, segurança e lembretes do seu jeito."
        onBack={() => navigate(-1)}
        painel={{ cor: '#334155', Icone: Settings, compacto: true }}
      />


      <div className="px-4 py-6 max-w-lg mx-auto lg:max-w-4xl lg:px-6 lg:py-8">
        {/* Seções adicionais */}
        <div className="space-y-2 lg:grid lg:grid-cols-2 lg:gap-3 lg:space-y-0">
          <h2 className="font-display text-base text-foreground mb-2 lg:col-span-2">Conta e app</h2>

          {[
            { to: '/ajustes/horus', icon: MessageCircle, label: 'Horus no WhatsApp', desc: 'Receber alertas e tirar dúvidas' },
            { to: '/ajustes/seguranca', icon: ShieldCheck, label: 'Segurança', desc: 'Sessões ativas' },
            { to: '/ajustes/lembretes', icon: Bell, label: 'Lembretes de estudo', desc: 'Notificações agendadas' },
            { to: '/sobre', icon: Info, label: 'Sobre o Vacatio', desc: 'Versão, contato e feedback' },
            { to: '/ajustes/excluir-conta', icon: Trash2, label: 'Excluir minha conta', desc: 'Ação permanente', danger: true },
          ].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`flex items-center gap-3 p-4 rounded-xl border transition-colors ${
                item.danger
                  ? 'bg-destructive/5 border-destructive/30 hover:bg-destructive/10'
                  : 'bg-card border-border hover:border-primary/40'
              }`}
            >
              <div className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                item.danger ? 'bg-destructive/15 text-destructive' : 'bg-primary/15 text-primary'
              }`}>
                <item.icon className="w-4 h-4" />
              </div>
              <div className="flex-1 min-w-0">
                <p className={`font-body font-semibold text-sm ${item.danger ? 'text-destructive' : 'text-foreground'}`}>
                  {item.label}
                </p>
                <p className="font-body text-xs text-muted-foreground">{item.desc}</p>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Configuracoes;
