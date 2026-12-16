import { useState } from 'react';
import { pickAsset } from '@/lib/assetUrl';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/vademecum/PageHeader';
import {
  Monitor,
  Globe,
  LogIn,
  Copy,
  Check,
  ExternalLink,
} from 'lucide-react';
import { toast } from 'sonner';
import desktopImgAsset from '@/assets/desktop-promo-laptop.webp';
const desktopImg = desktopImgAsset;
import vacatioLogoAsset from '@/assets/logo-vacatio-v2.png.asset.json';
import vacatioLogoBundled from '@/assets/bundled/logo-vacatio-v2.webp';
const vacatioLogo = pickAsset(vacatioLogoBundled, vacatioLogoAsset.url);

const SITE_URL = 'www.vacatio.com.br';

const DesktopPromo = () => {
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const copySite = async () => {
    try {
      await navigator.clipboard.writeText(`https://${SITE_URL}`);
      setCopied(true);
      toast.success('Endereço copiado');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('Não consegui copiar');
    }
  };

  return (
    <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom))] lg:pb-0">
      <div className="sticky top-0 z-30">
        <PageHeader
          title="Versão Desktop"
          onBack={() => navigate(-1)}
          leading={
            <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
              <Monitor className="w-5 h-5 text-primary" />
            </div>
          }
        />
      </div>

      <div className="p-4 space-y-4 max-w-lg mx-auto pb-24">
        {/* Hero compacto */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#141416] shadow-xl">
          <img
            src={desktopImg}
            alt="Vacatio no Desktop"
            className="w-full h-40 object-cover opacity-80"
           loading="lazy" decoding="async" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/50 to-transparent" />
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-3">
            <img
              src={vacatioLogo}
              alt="Vacatio"
              className="w-10 h-10 rounded-xl shadow-md border border-white/20"
             loading="lazy" decoding="async" />
            <div>
              <h2 className="font-display font-bold text-base text-white leading-tight">
                Vacatio no Computador
              </h2>
              <p className="text-xs text-white/65">
                Seus estudos sincronizados na tela grande
              </p>
            </div>
          </div>
        </div>

        {/* Destaque principal do site para acessar */}
        <div className="rounded-3xl p-5 bg-gradient-to-br from-primary/20 via-primary/10 to-[#141416] border border-primary/40 shadow-[0_12px_32px_rgba(230,25,66,0.16)] space-y-3 text-center">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/20 border border-primary/35 text-primary text-[11px] font-bold uppercase tracking-wider">
            <Globe className="w-3.5 h-3.5" />
            Acesse pelo navegador do computador
          </div>

          <div className="py-2 px-4 rounded-2xl bg-[#09090B]/90 border border-white/15 flex items-center justify-between gap-3">
            <span className="font-mono text-base sm:text-lg font-bold text-white tracking-tight truncate">
              {SITE_URL}
            </span>
            <button
              type="button"
              onClick={copySite}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-primary text-primary-foreground text-xs font-bold shrink-0 hover:brightness-110 active:scale-95 transition-[transform,opacity] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copiado' : 'Copiar'}
            </button>
          </div>

          <a
            href={`https://${SITE_URL}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-white/75 hover:text-white transition-colors"
          >
            <span>Abrir {SITE_URL}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Passo a passo enxuto (sem QR code) */}
        <div className="rounded-2xl bg-[#141416] border border-white/10 divide-y divide-white/[0.07] overflow-hidden">
          <div className="p-3.5 flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 text-primary font-display font-bold text-sm">
              1
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-card font-semibold text-[13.5px] text-white leading-tight">
                Abra o site no computador
              </p>
              <p className="font-body text-[12px] text-white/60 mt-0.5 leading-snug">
                Digite <span className="text-white font-semibold">{SITE_URL}</span> no navegador do seu PC ou notebook.
              </p>
            </div>
            <Globe className="w-4 h-4 text-white/30 shrink-0" />
          </div>

          <div className="p-3.5 flex items-center gap-3.5">
            <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 text-primary font-display font-bold text-sm">
              2
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-card font-semibold text-[13.5px] text-white leading-tight">
                Entre com a mesma conta
              </p>
              <p className="font-body text-[12px] text-white/60 mt-0.5 leading-snug">
                Faça login com sua conta Google ou e-mail — tudo fica sincronizado automaticamente.
              </p>
            </div>
            <LogIn className="w-4 h-4 text-white/30 shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default DesktopPromo;
