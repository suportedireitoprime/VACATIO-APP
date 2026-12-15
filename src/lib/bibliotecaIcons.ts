import {
  Landmark, Leaf, Users, Building2, Scale, Trophy, Briefcase, Vote, Globe,
  Gavel, Shield, HeartPulse, Receipt, Baby, Car, Home, ScrollText, Wallet,
  Handshake, BookOpen, Mic, Crown, Languages, FlaskConical, Compass,
  Newspaper, ClipboardCheck, Calculator, Fingerprint, Eye, Sprout, Cpu,
  GraduationCap, Stamp, Anchor, Plane, SearchCheck,
  type LucideIcon,
} from 'lucide-react';

// Ícones finos por área, cores suaves e elegantes sobre o fundo escuro.
// A ordem importa: termos mais específicos primeiro (processual antes de penal).
const AREA_STYLE: Array<[string, LucideIcon, string]> = [
  ['processual', ScrollText, '#a5b4fc'],
  ['processo', ScrollText, '#a5b4fc'],
  ['administra', Landmark, '#7dd3fc'],
  ['gestao', Landmark, '#7dd3fc'],
  ['publico', Landmark, '#7dd3fc'],
  ['constitucional', Scale, '#fda4af'],
  ['criminalistica', Fingerprint, '#c4b5fd'],
  ['criminologia', Eye, '#c4b5fd'],
  ['penal', Gavel, '#fca5a5'],
  ['civil', Users, '#93c5fd'],
  ['familia', Baby, '#f9a8d4'],
  ['consumidor', Wallet, '#f9a8d4'],
  ['trabalh', Briefcase, '#fda4af'],
  ['previdenciario', Shield, '#fda4af'],
  ['seguridade', Shield, '#fda4af'],
  ['tributario', Receipt, '#bef264'],
  ['fiscal', Receipt, '#bef264'],
  ['empresarial', Building2, '#f0abfc'],
  ['comercial', Building2, '#f0abfc'],
  ['societario', Building2, '#f0abfc'],
  ['concorrencial', Building2, '#67e8f9'],
  ['financeiro', Wallet, '#6ee7b7'],
  ['bancario', Wallet, '#6ee7b7'],
  ['ambiental', Leaf, '#6ee7b7'],
  ['agrario', Sprout, '#86efac'],
  ['eleitoral', Vote, '#c4b5fd'],
  ['internacional', Globe, '#5eead4'],
  ['humanos', Handshake, '#6ee7b7'],
  ['imobiliario', Home, '#fda4af'],
  ['transito', Car, '#fdba74'],
  ['saude', HeartPulse, '#fda4af'],
  ['atualidades', Newspaper, '#fcd34d'],
  ['auditoria', ClipboardCheck, '#67e8f9'],
  ['contabilidade', Calculator, '#6ee7b7'],
  ['digital', Cpu, '#7dd3fc'],
  ['tecnologia', Cpu, '#7dd3fc'],
  ['informatica', Cpu, '#7dd3fc'],
  ['educacao', GraduationCap, '#fcd34d'],
  ['etica', Compass, '#fcd34d'],
  ['filosofia', Compass, '#fcd34d'],
  ['registral', Stamp, '#d6d3d1'],
  ['notarial', Stamp, '#d6d3d1'],
  ['maritimo', Anchor, '#7dd3fc'],
  ['aeronautico', Plane, '#7dd3fc'],
  ['desportivo', Trophy, '#fdba74'],
  ['esportivo', Trophy, '#fdba74'],
  ['militar', Shield, '#a3a380'],
  ['investigacao', SearchCheck, '#c4b5fd'],
];

const PERFORMANCE_STYLE: Record<string, { icon: LucideIcon; color: string }> = {
  'fora-da-toga': { icon: Compass, color: '#f59e0b' },
  oratoria: { icon: Mic, color: '#60a5fa' },
  lideranca: { icon: Crown, color: '#fbbf24' },
  portugues: { icon: Languages, color: '#34d399' },
  pesquisa: { icon: FlaskConical, color: '#a78bfa' },
};

function normalize(s: string) {
  return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function styleForArea(area: string) {
  const n = normalize(area);
  for (const [key, icon, color] of AREA_STYLE) {
    if (n.includes(key)) return { icon, color };
  }
  // Reserva elegante, sem o amarelo forte de antes.
  return { icon: BookOpen, color: '#e7c3c3' };
}

export function styleForPerformance(id: string) {
  return PERFORMANCE_STYLE[id] ?? { icon: BookOpen, color: '#e7c3c3' };
}
