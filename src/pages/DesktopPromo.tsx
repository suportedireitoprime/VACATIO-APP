import { useState } from 'react';
import { pickAsset } from '@/lib/assetUrl';
import { useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/vademecum/PageHeader';
import {
  Monitor,
  QrCode,
  Globe,
  ScanLine,
  Camera,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  Copy,
  Check,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { Capacitor } from '@capacitor/core';
import { toast } from 'sonner';
import { scanOnce } from '@/lib/qrScanner';
import desktopImgAsset from '@/assets/desktop-promo-laptop.webp';
const desktopImg = desktopImgAsset;
import vacatioLogoAsset from '@/assets/logo-vacatio-v2.png.asset.json';
import vacatioLogoBundled from '@/assets/bundled/logo-vacatio-v2.webp';
const vacatioLogo = pickAsset(vacatioLogoBundled, vacatioLogoAsset.url);

const SITE_URL = 'www.vacatio.com.br';

const steps = [
  {
    icon: Globe,
    title: 'Acesse pelo computador',
    text: (
      <>
        No navegador do computador, abra{' '}
        <span className="text-primary font-semibold">{SITE_URL}</span>.
      </>
    ),
  },
  {
    icon: QrCode,
    title: 'Um QR-code vai aparecer na tela',
    text: 'A tela de login do desktop jÃ¡ mostra um QR-code grande, pronto pra ser lido.',
  },
  {
    icon: ScanLine,
    title: 'Escaneie com o botÃ£o abaixo',
    text: 'Aponte a cÃ¢mera do celular pro QR na tela do computador. VocÃª entra na hora, sem digitar senha.',
  },
];

const benefits = [
  'Estude de forma mais confortÃ¡vel na tela grande',
  'Visualize artigos e anotaÃ§Ãµes lado a lado',
  'Mapas mentais e resumos em tela expandida',
  'NavegaÃ§Ã£o rÃ¡pida com atalhos de teclado',
  'Radar legislativo com dashboard completo',
  'Biblioteca de livros com leitura imersiva',
];

const DesktopPromo = () => {
  const navigate = useNavigate();
  const [scanning, setScanning] = useState(false);
  const [copied, setCopied] = useState(false);

  const copySite = async () => {
    try {
      await navigator.clipboard.writeText(`https://${SITE_URL}`);
      setCopied(true);
      toast.success('EndereÃ§o copiado');
      setTimeout(() => setCopied(false), 1800);
    } catch {
      toast.error('NÃ£o consegui copiar');
    }
  };

  const handleScan = async () => {
    if (!Capacitor.isNativePlatform()) {
      toast.info('A leitura do QR sÃ³ funciona no app do celular.');
      return;
    }
    setScanning(true);
    try {
      const raw = await scanOnce();
      if (!raw) {
        toast.error('Nenhum QR-code detectado');
        return;
      }
      // Aceita URL absoluta contendo /desktop-link/<uuid> ou o prÃ³prio uuid.
      const match =
        raw.match(/\/desktop-link\/([0-9a-f-]{36})/i) ||
        raw.match(/^([0-9a-f-]{36})$/i);
      if (!match) {
        toast.error('QR-code invÃ¡lido. Escaneie o cÃ³digo exibido no computador.');
        return;
      }
      navigate(`/desktop-link/${match[1]}`);
    } catch (e) {
      toast.error((e as Error)?.message || 'NÃ£o foi possÃ­vel escanear');
    } finally {
      setScanning(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background pb-[calc(5.5rem+var(--sai-bottom))] lg:pb-0">
      <div className="sticky top-0 z-30">
        <PageHeader
          title="VersÃ£o Desktop"
          onBack={() => navigate(-1)}
          leading={
            <div className="w-10 h-10 rounded-full bg-primary/15 flex items-center justify-center">
              <Monitor className="w-5 h-5 text-primary" />
            </div>
          }
        />
      </div>

      <div className="p-4 space-y-4 max-w-lg mx-auto pb-24">
        {/* Hero compacto e direto */}
        <div className="relative rounded-3xl overflow-hidden border border-white/10 bg-[#141416] shadow-xl">
          <img
            src={desktopImg}
            alt="Vacatio no Desktop"
            className="w-full h-40 object-cover opacity-80"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0D0D10] via-[#0D0D10]/50 to-transparent" />
          <div className="absolute bottom-3.5 left-4 right-4 flex items-center gap-3">
            <img src={vacatioLogo} alt="Vacatio" className="w-10 h-10 rounded-xl shadow-md border border-white/20" />
            <div>
              <h2 className="font-display font-bold text-base text-white leading-tight">
                Vacatio no Computador
              </h2>
              <p className="text-xs text-white/65">Entre em 3 passos sem digitar senha</p>
            </div>
          </div>
        </div>

        {/* Passo a passo enxuto para bater o olho */}
        <div className="rounded-2xl bg-[#141416] border border-white/10 divide-y divide-white/[0.07] overflow-hidden">
          {steps.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={s.title} className="p-3.5 flex items-center gap-3.5">
                <div className="w-9 h-9 rounded-xl bg-primary/15 border border-primary/30 flex items-center justify-center shrink-0 text-primary font-display font-bold text-sm">
                  {idx + 1}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-card font-semibold text-[13.5px] text-white leading-tight">
                    {s.title}
                  </p>
                  <p className="font-body text-[12px] text-white/60 mt-0.5 leading-snug">
                    {s.text}
                  </p>
                </div>
                <Icon className="w-4 h-4 text-white/30 shrink-0" />
              </div>
            );
          })}
        </div>

        {/* AÃ§Ãµes rÃ¡pidas: Copiar endereÃ§o + Escanear QR */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={copySite}
            className="w-full px-4 py-3 rounded-2xl bg-[#161618] border border-white/10 hover:border-white/25 flex items-center justify-between gap-3 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-3 min-w-0">
              <Globe className="w-4 h-4 text-primary shrink-0" />
              <span className="font-mono text-sm font-semibold text-white truncate">
                {SITE_URL}
              </span>
            </div>
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary shrink-0">
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? 'Copiado' : 'Copiar'}
            </span>
          </button>

          <button
            type="button"
            onClick={handleScan}
            disabled={scanning}
            className="w-full py-3.5 px-5 rounded-2xl bg-primary hover:brightness-110 text-primary-foreground font-display font-bold text-sm tracking-wide shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer disabled:opacity-70"
          >
            <Camera className="w-4 h-4" />
            <span>{scanning ? 'Abrindo cÃ¢mera...' : 'Escanear QR-Code do Desktop'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DesktopPromo;
