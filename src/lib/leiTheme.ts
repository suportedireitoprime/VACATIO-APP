// Central theme (accent color + hero cover) per legislation.
// Reused by CategoriaLegislacao header and ArtigoCard badge.
// Regra das capas desktop: a cor do painel, os traços de luz da imagem e o
// ícone da lei no Dia a Dia usam a mesma cor. Ao criar capa nova, gerar a
// cena já com reflexos nessa cor, nunca reaproveitar tonalidade de outra lei.

import { COVERS, getR2CoverUrl, getDesktopCoverAsset, getCoverAsset800 } from './coverLoader';
import areaPenalDesktop from '@/assets/lei-area-penal-desktop.webp';
import areaAdministrativoDesktop from '@/assets/lei-area-administrativo-desktop.webp';
import areaDigitalDesktop from '@/assets/lei-area-digital-desktop.webp';
import areaPrevidenciarioDesktop from '@/assets/lei-area-previdenciario-desktop.webp';
import cpDesktop from '@/assets/lei-cover-cp-desktop.webp';
import cpDesktop1200 from '@/assets/lei-cover-cp-desktop-1200.webp';
import cpDesktop800 from '@/assets/lei-cover-cp-desktop-800.webp';
import cf88Desktop from '@/assets/lei-cover-cf88-desktop.webp';
import cf88Desktop1200 from '@/assets/lei-cover-cf88-desktop-1200.webp';
import cf88Desktop800 from '@/assets/lei-cover-cf88-desktop-800.webp';
import cpcDesktop from '@/assets/lei-cover-cpc-desktop.webp';
import cpcDesktop1200 from '@/assets/lei-cover-cpc-desktop-1200.webp';
import cpcDesktop800 from '@/assets/lei-cover-cpc-desktop-800.webp';
import ccDesktop from '@/assets/lei-cover-cc-desktop.webp';
import ccDesktop1200 from '@/assets/lei-cover-cc-desktop-1200.webp';
import ccDesktop800 from '@/assets/lei-cover-cc-desktop-800.webp';
import cltDesktop from '@/assets/lei-cover-clt-desktop.webp';
import cltDesktop1200 from '@/assets/lei-cover-clt-desktop-1200.webp';
import cltDesktop800 from '@/assets/lei-cover-clt-desktop-800.webp';
import cppDesktop from '@/assets/lei-cover-cpp-desktop.webp';
import cppDesktop1200 from '@/assets/lei-cover-cpp-desktop-1200.webp';
import cppDesktop800 from '@/assets/lei-cover-cpp-desktop-800.webp';
import ctnDesktop from '@/assets/lei-cover-ctn-desktop.webp';
import ctnDesktop1200 from '@/assets/lei-cover-ctn-desktop-1200.webp';
import ctnDesktop800 from '@/assets/lei-cover-ctn-desktop-800.webp';
import cdcDesktop from '@/assets/lei-cover-cdc-desktop.webp';
import cdcDesktop1200 from '@/assets/lei-cover-cdc-desktop-1200.webp';
import cdcDesktop800 from '@/assets/lei-cover-cdc-desktop-800.webp';

const COLOR_MAP: Record<string, string> = {
  'cf88': '#10B981',
  'cf1969': '#D97706',
  'cf1967': '#D97706',
  'cf1946': '#B45309',
  'cf1937': '#B45309',
  'cf1934': '#92400E',
  'cf1891': '#92400E',
  'cf1824': '#78350F',
  'cp': '#DC2626',
  'cc': '#3B82F6',
  'cpc': '#2563EB',
  'cpp': '#E11D48',
  'ctn': '#D97706',
  'cdc': '#0284C7',
  'clt': '#0D9488',
  'ctb': '#0EA5E9',
  'ce': '#16A34A',
  'cpm': '#DC2626',
  'cppm': '#B91C1C',
  'cflor': '#16A34A',
  'ccom': '#A16207',
  'cba': '#0284C7',
  'cagua': '#0891B2',
  'cmin': '#78716C',
  'ctel': '#7C3AED',
  'eca': '#4F46E5',
  'ei': '#8B5CF6',
  'epd': '#06B6D4',
  'eir': '#F59E0B',
  'ec': '#10B981',
  'ed': '#EF4444',
  'eoab': '#1D4ED8',
  'et': '#16A34A',
  'ej': '#D946EF',
  'em': '#475569',
  'eind': '#B45309',
  'eterra': '#65A30D',
  'emig': '#0891B2',
  'eref': '#7C3AED',
  'emet': '#64748B',
  'emus': '#A855F7',
  'eme': '#EA580C',
  'epc': '#E11D48',
  'lep': '#DC2626',
  'lmp': '#E11D48',
  'ld': '#B91C1C',
  'loc': '#991B1B',
  'laa': '#9F1239',
  'lit': '#7C3AED',
  'l8112': '#2563EB',
  'lia': '#1D4ED8',
  'nll': '#0369A1',
  'lms': '#4338CA',
  'lacp': '#6D28D9',
  'lje': '#059669',
  'lgpd': '#0891B2',
  'mci': '#0E7490',
  'lf': '#A16207',
  'la': '#CA8A04',
  'li': '#EA580C',
  'lrp': '#78716C',
  'loman': '#475569',
  'lat': '#BE123C',
  'lindb': '#6366F1',
  'lch': '#991B1B',
  'ltort': '#7F1D1D',
  'lca': '#166534',
  'lrac': '#92400E',
  'llav': '#4C1D95',
  'lpaf': '#1E40AF',
  'lrf': '#065F46',
  'lai': '#0E7490',
  'lap': '#7C3AED',
  'lcp': '#B91C1C',
  'ldb': '#0369A1',
  'lomp': '#4338CA',
  'lsa': '#A16207',
  'lpi': '#CA8A04',
  'lda': '#D97706',
  'lace': '#DC2626',
  'lcon': '#0284C7',
  'lppp': '#0369A1',
  'lhd': '#6D28D9',
  'lmi': '#7C3AED',
  'lpp': '#6366F1',
  'lele': '#4F46E5',
  'lfl': '#059669',
  'lcsf': '#B45309',
  'lpt': '#475569',
  'lpsu': '#65A30D',
  'lalp': '#E11D48',
  'lalim': '#F43F5E',
  'lcade': '#1D4ED8',
  'lsus': '#0D9488',
  'lbio': '#15803D',
  'lci': '#0E7490',
  'line': '#7C3AED',
  'lotcu': '#1E3A8A',
  'lle': '#CA8A04',
  'ces': '#475569',
  'lmls': '#EA580C',
  'lrt': '#065F46',
  'lei-desapropriacao': '#D97706',
  'lei-identificacao-criminal': '#4F46E5',
  'lei-adpf': '#2563EB',
  'lei-adi-adc': '#1D4ED8',
  'lei-juizados-fazenda': '#059669',
  'lei-juizados-federais': '#0D9488',
  'lei-crimes-responsabilidade': '#B91C1C',
  'lei-crimes-tributario': '#B45309',
  'lei-defensoria': '#0369A1',
  'lei-governo-digital': '#0891B2',
  'lei-residuos-solidos': '#16A34A',
  'lei-superendividamento': '#F97316',
  'lei-greve': '#DC2626',
  'lei-prisao-temporaria': '#991B1B',
  'lei-pacote-anticrime': '#7F1D1D',
  'lei-meio-ambiente': '#15803D',
  'lei-recursos-hidricos': '#0284C7',
  'lei-mediacao': '#4338CA',
  'lei-execucao-fiscal': '#047857',
  'lei-henry-borel': '#E11D48',
  'lei-escuta-protegida': '#BE123C',
  'lei-sinase': '#8B5CF6',
  'lei-oscip': '#6366F1',
  'lbps': '#0D9488',
  'lcss': '#14B8A6',
  'lpc': '#2DD4BF',
  'loas': '#0D9488',
  'ced2015': '#EF4444',
  'ced1995': '#EF4444',
  'reg_oab': '#10B981',
  'prov205': '#F59E0B',
  'prov188': '#F59E0B',
  'prov112': '#F59E0B',
  'prov144': '#F59E0B',
  'res02': '#8B5CF6',
  'res01': '#8B5CF6',
};

const TIPO_COLOR: Record<string, string> = {
  constituicao:   '#059669',
  codigo:         '#2563EB',
  estatuto:       '#E11D48',
  'lei-especial': '#D97706',
  sumula:         '#EA580C',
  jurisprudencia: '#EA580C',
};

const FALLBACK = ['#059669','#2563EB','#D97706','#EA580C','#E11D48','#0D9488','#4F46E5','#EC4899','#DC2626','#0284C7'];
function hash(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return FALLBACK[h % FALLBACK.length];
}

export function getLeiColor(id?: string | null, tipo?: string | null): string {
  if (id && COLOR_MAP[id]) return COLOR_MAP[id];
  if (tipo && TIPO_COLOR[tipo]) return TIPO_COLOR[tipo];
  return hash(id || tipo || 'default');
}

const COVER_MAP: Record<string, string> = {
  // Códigos Oficiais
  cp:                            COVERS.cp,
  'codigo-penal':                COVERS.cp,
  'codigo_penal':                COVERS.cp,
  CP_CODIGO_PENAL:               COVERS.cp,

  cpc:                           COVERS.cpc,
  'codigo-processo-civil':       COVERS.cpc,
  'codigo_processo_civil':       COVERS.cpc,
  CPC_CODIGO_PROCESSO_CIVIL:     COVERS.cpc,

  cc:                            COVERS.cc,
  'codigo-civil':                COVERS.cc,
  'codigo_civil':                COVERS.cc,
  CC_CODIGO_CIVIL:               COVERS.cc,

  clt:                           COVERS.clt,
  'consolidacao-leis-trabalho':  COVERS.clt,
  CLT_CONSOLIDACAO_LEIS_TRABALHO: COVERS.clt,

  cdc:                           COVERS.cdc,
  'codigo-defesa-consumidor':    COVERS.cdc,
  'codigo-consumidor':           COVERS.cdc,
  CDC_CODIGO_DEFESA_CONSUMIDOR:  COVERS.cdc,

  ctn:                           COVERS.ctn,
  'codigo-tributario-nacional':  COVERS.ctn,
  'codigo-tributario':           COVERS.ctn,
  CTN_CODIGO_TRIBUTARIO_NACIONAL: COVERS.ctn,

  ctb:                           COVERS.ctb,
  'codigo-transito-brasileiro':  COVERS.ctb,
  'codigo-transito':             COVERS.ctb,
  CTB_CODIGO_TRANSITO_BRASILEIRO: COVERS.ctb,

  ce:                            COVERS.ce,
  'codigo-eleitoral':            COVERS.ce,
  CE_CODIGO_ELEITORAL:           COVERS.ce,

  cpm:                           COVERS.cpm,
  'codigo-penal-militar':        COVERS.cpm,
  CPM_CODIGO_PENAL_MILITAR:      COVERS.cpm,

  cpp:                           COVERS.cpp,
  'codigo-processo-penal':       COVERS.cpp,
  CPP_CODIGO_PROCESSO_PENAL:     COVERS.cpp,

  cppm:                          COVERS.cppm,
  'codigo-processo-penal-militar': COVERS.cppm,
  CPPM_CODIGO_PROCESSO_PENAL_MILITAR: COVERS.cppm,

  cflor:                         COVERS.cflor,
  'codigo-florestal':            COVERS.cflor,
  CFLOR_CODIGO_FLORESTAL:        COVERS.cflor,

  ccom:                          COVERS.ccom,
  'codigo-comercial':            COVERS.ccom,
  CCOM_CODIGO_COMERCIAL:         COVERS.ccom,

  cba:                           COVERS.cba,
  'codigo-brasileiro-aeronautica': COVERS.cba,
  'codigo-aeronautica':          COVERS.cba,
  CBA_CODIGO_BRASILEIRO_AERONAUTICA: COVERS.cba,

  cagua:                         COVERS.cagua,
  'codigo-aguas':                COVERS.cagua,
  CAGUA_CODIGO_AGUAS:            COVERS.cagua,

  cmin:                          COVERS.cmin,
  'codigo-minas':                COVERS.cmin,
  'codigo-mineracao':            COVERS.cmin,
  CMIN_CODIGO_MINAS:             COVERS.cmin,

  ctel:                          COVERS.ctel,
  'codigo-telecomunicacoes':     COVERS.ctel,
  'codigo-brasileiro-telecomunicacoes': COVERS.ctel,
  CTEL_CODIGO_TELECOMUNICACOES:  COVERS.ctel,

  // Constituições do Brasil
  cf88:                          COVERS.cf88,
  cf:                            COVERS.cf88,
  constituicao:                  COVERS.cf88,
  'constituicao-federal':        COVERS.cf88,
  'constituicao-1988':           COVERS.cf88,
  CF_CONSTITUICAO_FEDERAL:       COVERS.cf88,

  cf1824:                        COVERS.cf1824,
  'constituicao-1824':           COVERS.cf1824,
  cf1891:                        COVERS.cf1891,
  'constituicao-1891':           COVERS.cf1891,
  cf1934:                        COVERS.cf1934,
  'constituicao-1934':           COVERS.cf1934,
  cf1937:                        COVERS.cf1937,
  'constituicao-1937':           COVERS.cf1937,
  cf1946:                        COVERS.cf1946,
  'constituicao-1946':           COVERS.cf1946,
  cf1967:                        COVERS.cf1967,
  'constituicao-1967':           COVERS.cf1967,
  cf1969:                        COVERS.cf1969,
  'constituicao-1969':           COVERS.cf1969,
  'ec-01-69':                    COVERS.cf1969,

  // Estatutos Temáticos
  eca:                           COVERS.eca,
  'estatuto-eca':                COVERS.eca,
  'estatuto-crianca-adolescente': COVERS.eca,
  ECA_ESTATUTO_CRIANCA_ADOLESCENTE: COVERS.eca,

  ei:                            COVERS.ei,
  'estatuto-idoso':              COVERS.ei,
  'estatuto-pessoa-idosa':       COVERS.ei,
  EI_ESTATUTO_IDOSO:             COVERS.ei,

  epd:                           COVERS.epd,
  'estatuto-pessoa-deficiencia': COVERS.epd,
  'estatuto-pcd':                COVERS.epd,
  EPD_ESTATUTO_PESSOA_DEFICIENCIA: COVERS.epd,

  eir:                           COVERS.eir,
  'estatuto-igualdade-racial':   COVERS.eir,
  EIR_ESTATUTO_IGUALDADE_RACIAL: COVERS.eir,

  ec:                            COVERS.ec,
  'estatuto-cidade':             COVERS.ec,
  EC_ESTATUTO_CIDADE:            COVERS.ec,

  ed:                            COVERS.ed,
  'estatuto-desarmamento':       COVERS.ed,
  ED_ESTATUTO_DESARMAMENTO:      COVERS.ed,

  eoab:                          COVERS.eoab,
  'estatuto-oab':                COVERS.eoab,
  EOAB_ESTATUTO_OAB:             COVERS.eoab,

  ej:                            COVERS.ej,
  'estatuto-juventude':          COVERS.ej,
  EJ_ESTATUTO_JUVENTUDE:         COVERS.ej,

  em:                            COVERS.em,
  'estatuto-militares':          COVERS.em,
  EM_ESTATUTO_MILITARES:         COVERS.em,

  eme:                           COVERS.eme,
  'estatuto-mpe':                COVERS.eme,
  'estatuto-microempresa':       COVERS.eme,
  'estatuto-micro-empresa':      COVERS.eme,

  emet:                          COVERS.emet,
  'estatuto-metropole':          COVERS.emet,
  EMET_ESTATUTO_METROPOLE:       COVERS.emet,

  emig:                          COVERS.emig,
  'estatuto-migrante':           COVERS.emig,
  'lei-migracao':                COVERS.emig,
  EMIG_ESTATUTO_MIGRANTE:        COVERS.emig,

  emus:                          COVERS.emus,
  'estatuto-museus':             COVERS.emus,
  EMUS_ESTATUTO_MUSEUS:          COVERS.emus,

  epc:                           COVERS.epc,
  'estatuto-cancer':             COVERS.epc,
  'estatuto-pessoa-cancer':      COVERS.epc,
  EPC_ESTATUTO_CANCER:           COVERS.epc,

  eref:                          COVERS.eref,
  'estatuto-refugiado':          COVERS.eref,
  'estatuto-refugiados':         COVERS.eref,
  EREF_ESTATUTO_REFUGIADO:       COVERS.eref,

  et:                            COVERS.et,
  'estatuto-torcedor':           COVERS.et,
  ET_ESTATUTO_TORCEDOR:          COVERS.et,

  eterra:                        COVERS.eterra,
  'estatuto-terra':              COVERS.eterra,
  ETERRA_ESTATUTO_TERRA:         COVERS.eterra,

  eind:                          COVERS.eind,
  'estatuto-indio':              COVERS.eind,
  'estatuto-indigena':           COVERS.eind,
  EIND_ESTATUTO_INDIO:           COVERS.eind,

  // Legislação Específica e Ética
  ced1995:                       COVERS.ced1995,
  'codigo-etica-oab-1995':       COVERS.ced1995,
  'codigo-etica-1995':           COVERS.ced1995,

  ced2015:                       COVERS.ced2015,
  ced:                           COVERS.ced2015,
  'codigo-etica-oab-2015':       COVERS.ced2015,
  'codigo-etica-oab':            COVERS.ced2015,
  'codigo-etica':                COVERS.ced2015,

  ces:                           COVERS.ces,
  'codigo-etica-servidor':       COVERS.ces,
  CES_CODIGO_ETICA_SERVIDOR:     COVERS.ces,

  l8112:                         COVERS.l8112,
  'lei-8112':                    COVERS.l8112,
  'lei-servidor':                COVERS.l8112,
  'estatuto-servidor-uniao':     COVERS.l8112,
  L8112_SERVIDOR_PUBLICO:        COVERS.l8112,

  la:                            COVERS.la,
  'lei-arbitragem':              COVERS.la,
  LA_ARBITRAGEM:                 COVERS.la,

  laa:                           COVERS.laa,
  'lei-abuso-autoridade':        COVERS.laa,
  LAA_ABUSO_AUTORIDADE:          COVERS.laa,

  lace:                          COVERS.lace,
  'lei-anticorrupcao':           COVERS.lace,
  'lei-anticorrupcao-empresarial': COVERS.lace,
  LACE_ANTICORRUPCAO:            COVERS.lace,

  // Fallbacks de estatutos com capa compartilhada aproximada
  'estatuto-seguranca-privada':  COVERS.ed,
  'estatuto-policial':           COVERS.cp,
  eggm:                          COVERS.ed,
  emot:                          COVERS.default,
};

// Leis com capa panoramica propria de desktop. Comecou como teste no CPP,
// escalar adicionando a chave aqui e o arquivo lei-cover-{chave}-desktop.webp.
const DESKTOP_COVER_KEYS: Record<string, string> = {
  cpp: 'cpp',
  'codigo-processo-penal': 'cpp',
  cpp_codigo_processo_penal: 'cpp',
};

export function getLeiCoverDesktop(id?: string | null, tipo?: string | null): string | null {
  const key = (id || tipo || '').toLowerCase().trim();
  const coverKey = DESKTOP_COVER_KEYS[key];
  if (!coverKey) return null;
  return getDesktopCoverAsset(coverKey);
}


// Imagem do painel desktop da lei: capa propria tematica quando existe,
// senao imagem da area da lei. Nenhuma lei cai em imagem generica errada.
const AREA_PENAL = new Set(['lep','lmp','ld','loc','lat','lch','ltort','lca','lrac','llav','lcsf','lcp','lei-identificacao-criminal','lei-crimes-responsabilidade','lei-prisao-temporaria','lei-pacote-anticrime','lei-henry-borel','lei-escuta-protegida','lpt','ed']);
const AREA_ADMINISTRATIVO = new Set(['l8112','lia','nll','lms','lacp','loman','lpaf','lrf','lai','lap','lomp','lcon','lppp','lotcu','ces','lei-adpf','lei-adi-adc','lei-defensoria','lei-governo-digital','lei-desapropriacao','lhd','lmi','lfl','line','lpp','lele']);
const AREA_DIGITAL = new Set(['lgpd','mci','lit','lci','ctel']);
const AREA_PREVIDENCIARIO = new Set(['lbps','lcss','lpc','loas']);
const AREA_COVER: Record<string, string> = {
  // eleitoral e politico
  ce: COVERS.ce,
  // tributario e fiscal
  ctn: COVERS.ctn, 'lei-crimes-tributario': COVERS.ctn, 'lei-execucao-fiscal': COVERS.ctn, lrt: COVERS.ctn,
  // ambiental
  cflor: COVERS.cflor, 'lei-residuos-solidos': COVERS.cflor, 'lei-meio-ambiente': COVERS.cflor, 'lei-recursos-hidricos': COVERS.cagua,
  // empresarial e economico
  lf: COVERS.ccom, lsa: COVERS.ccom, lpi: COVERS.ccom, lda: COVERS.ccom, lcade: COVERS.ccom, lle: COVERS.eme, lmls: COVERS.eme, 'lei-superendividamento': COVERS.cdc,
  // civil, familia e processo
  li: COVERS.cc, lrp: COVERS.cc, lalp: COVERS.eca, lalim: COVERS.eca, lje: COVERS.cpc, 'lei-juizados-fazenda': COVERS.cpc, 'lei-juizados-federais': COVERS.cpc, 'lei-mediacao': COVERS.cc, la: COVERS.la, lindb: COVERS.cc,
  // saude e social
  lsus: COVERS.epc, lbio: COVERS.epc, ldb: COVERS.ej,
  // trabalho
  'lei-greve': COVERS.clt,
  // urbano
  lpsu: COVERS.ec,
  // oab
  reg_oab: COVERS.eoab, prov205: COVERS.eoab, prov188: COVERS.eoab, prov112: COVERS.eoab, prov144: COVERS.eoab, res02: COVERS.eoab, res01: COVERS.eoab,
  // terceiro setor
  'lei-oscip': COVERS.cc, 'lei-sinase': COVERS.eca,
};

const DESKTOP_DIA_A_DIA: Record<string, { image: string; srcSet: string }> = {
  cp: { image: cpDesktop, srcSet: `${cpDesktop800} 800w, ${cpDesktop1200} 1200w, ${cpDesktop} 1920w` },
  'codigo-penal': { image: cpDesktop, srcSet: `${cpDesktop800} 800w, ${cpDesktop1200} 1200w, ${cpDesktop} 1920w` },
  codigo_penal: { image: cpDesktop, srcSet: `${cpDesktop800} 800w, ${cpDesktop1200} 1200w, ${cpDesktop} 1920w` },
  cp_codigo_penal: { image: cpDesktop, srcSet: `${cpDesktop800} 800w, ${cpDesktop1200} 1200w, ${cpDesktop} 1920w` },
  cf88: { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  cf: { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  constituicao: { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  'constituicao-federal': { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  'constituicao-1988': { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  cf_constituicao_federal: { image: cf88Desktop, srcSet: `${cf88Desktop800} 800w, ${cf88Desktop1200} 1200w, ${cf88Desktop} 1920w` },
  cpc: { image: cpcDesktop, srcSet: `${cpcDesktop800} 800w, ${cpcDesktop1200} 1200w, ${cpcDesktop} 1920w` },
  'codigo-processo-civil': { image: cpcDesktop, srcSet: `${cpcDesktop800} 800w, ${cpcDesktop1200} 1200w, ${cpcDesktop} 1920w` },
  codigo_processo_civil: { image: cpcDesktop, srcSet: `${cpcDesktop800} 800w, ${cpcDesktop1200} 1200w, ${cpcDesktop} 1920w` },
  cpc_codigo_processo_civil: { image: cpcDesktop, srcSet: `${cpcDesktop800} 800w, ${cpcDesktop1200} 1200w, ${cpcDesktop} 1920w` },
  cc: { image: ccDesktop, srcSet: `${ccDesktop800} 800w, ${ccDesktop1200} 1200w, ${ccDesktop} 1920w` },
  'codigo-civil': { image: ccDesktop, srcSet: `${ccDesktop800} 800w, ${ccDesktop1200} 1200w, ${ccDesktop} 1920w` },
  codigo_civil: { image: ccDesktop, srcSet: `${ccDesktop800} 800w, ${ccDesktop1200} 1200w, ${ccDesktop} 1920w` },
  cc_codigo_civil: { image: ccDesktop, srcSet: `${ccDesktop800} 800w, ${ccDesktop1200} 1200w, ${ccDesktop} 1920w` },
  clt: { image: cltDesktop, srcSet: `${cltDesktop800} 800w, ${cltDesktop1200} 1200w, ${cltDesktop} 1920w` },
  'consolidacao-leis-trabalho': { image: cltDesktop, srcSet: `${cltDesktop800} 800w, ${cltDesktop1200} 1200w, ${cltDesktop} 1920w` },
  clt_consolidacao_leis_trabalho: { image: cltDesktop, srcSet: `${cltDesktop800} 800w, ${cltDesktop1200} 1200w, ${cltDesktop} 1920w` },
  cpp: { image: cppDesktop, srcSet: `${cppDesktop800} 800w, ${cppDesktop1200} 1200w, ${cppDesktop} 1920w` },
  'codigo-processo-penal': { image: cppDesktop, srcSet: `${cppDesktop800} 800w, ${cppDesktop1200} 1200w, ${cppDesktop} 1920w` },
  cpp_codigo_processo_penal: { image: cppDesktop, srcSet: `${cppDesktop800} 800w, ${cppDesktop1200} 1200w, ${cppDesktop} 1920w` },
  ctn: { image: ctnDesktop, srcSet: `${ctnDesktop800} 800w, ${ctnDesktop1200} 1200w, ${ctnDesktop} 1920w` },
  'codigo-tributario-nacional': { image: ctnDesktop, srcSet: `${ctnDesktop800} 800w, ${ctnDesktop1200} 1200w, ${ctnDesktop} 1920w` },
  'codigo-tributario': { image: ctnDesktop, srcSet: `${ctnDesktop800} 800w, ${ctnDesktop1200} 1200w, ${ctnDesktop} 1920w` },
  ctn_codigo_tributario_nacional: { image: ctnDesktop, srcSet: `${ctnDesktop800} 800w, ${ctnDesktop1200} 1200w, ${ctnDesktop} 1920w` },
  cdc: { image: cdcDesktop, srcSet: `${cdcDesktop800} 800w, ${cdcDesktop1200} 1200w, ${cdcDesktop} 1920w` },
  'codigo-defesa-consumidor': { image: cdcDesktop, srcSet: `${cdcDesktop800} 800w, ${cdcDesktop1200} 1200w, ${cdcDesktop} 1920w` },
  'codigo-consumidor': { image: cdcDesktop, srcSet: `${cdcDesktop800} 800w, ${cdcDesktop1200} 1200w, ${cdcDesktop} 1920w` },
  cdc_codigo_defesa_consumidor: { image: cdcDesktop, srcSet: `${cdcDesktop800} 800w, ${cdcDesktop1200} 1200w, ${cdcDesktop} 1920w` },
};

export function isLeiDesktopPilot(id?: string | null): boolean {
  return Boolean(DESKTOP_DIA_A_DIA[(id || '').toLowerCase().trim()]);
}

export function getLeiDesktopImage(id?: string | null, tipo?: string | null): string {
  const key = (id || '').toLowerCase().trim();
  if (DESKTOP_DIA_A_DIA[key]) return DESKTOP_DIA_A_DIA[key].image;
  const own = COVER_MAP[key];
  if (own && own !== COVERS.default) return own;
  if (AREA_COVER[key]) return AREA_COVER[key];
  if (AREA_PENAL.has(key)) return areaPenalDesktop;
  if (AREA_DIGITAL.has(key)) return areaDigitalDesktop;
  if (AREA_PREVIDENCIARIO.has(key) || tipo === 'previdenciario') return areaPrevidenciarioDesktop;
  if (AREA_ADMINISTRATIVO.has(key)) return areaAdministrativoDesktop;
  if (tipo === 'oab') return COVERS.eoab;
  if (tipo === 'constituicao') return COVERS.cf88;
  if (tipo === 'estatuto') return COVERS.default;
  return areaAdministrativoDesktop;
}

const COVER_KEY_BY_URL: Record<string, string> = Object.fromEntries(
  Object.entries(COVERS).map(([k, v]) => [v, k]),
);

/**
 * srcSet responsivo da capa da lei: variante de 800px para tela pequena
 * e a original de 1600px para tela grande ou retina. Sem variante,
 * devolve undefined e o navegador usa o src normal.
 */
export function getLeiCoverSrcSet(id?: string | null, tipo?: string | null): string | undefined {
  const cover = getLeiCover(id, tipo);
  const key = COVER_KEY_BY_URL[cover];
  if (!key) return undefined;
  const small = getCoverAsset800(key);
  if (!small) return undefined;
  return `${small} 800w, ${cover} 1600w`;
}

/** srcSet da imagem do painel desktop, so quando ela e a capa propria da lei. */
export function getLeiDesktopImageSrcSet(id?: string | null, tipo?: string | null): string | undefined {
  const diaADia = DESKTOP_DIA_A_DIA[(id || '').toLowerCase().trim()];
  if (diaADia) return diaADia.srcSet;
  const img = getLeiDesktopImage(id, tipo);
  const key = COVER_KEY_BY_URL[img];
  if (!key) return undefined;
  const small = getCoverAsset800(key);
  if (!small) return undefined;
  return `${small} 800w, ${img} 1600w`;
}

export function getLeiCover(id?: string | null, tipo?: string | null): string {
  if (!id && !tipo) return COVERS.default;
  const key = (id || tipo || '').toLowerCase().trim();
  if (COVER_MAP[key]) return COVER_MAP[key];

  // Tenta remover prefixos comuns como 'lei-', 'codigo-', 'estatuto-'
  const cleanKey = key.replace(/^(lei|codigo|estatuto)-/, '');
  if (COVER_MAP[cleanKey]) return COVER_MAP[cleanKey];

  return COVERS.default;
}

/**
 * Retorna diretamente a URL pública no Cloudflare R2 para qualquer lei
 */
export function getLeiCoverR2Url(id?: string | null, tipo?: string | null): string {
  if (!id && !tipo) return getR2CoverUrl('default');
  const key = (id || tipo || '').toLowerCase().trim();
  const cleanKey = key.replace(/^(lei|codigo|estatuto)-/, '');
  return getR2CoverUrl(cleanKey);
}

// Utility: darken/lighten a hex color by amount (-1..1). Used for gradient endpoints.
export function shade(hex: string, amt: number): string {
  const h = hex.replace('#', '');
  const num = parseInt(h.length === 3 ? h.split('').map(c => c + c).join('') : h, 16);
  let r = (num >> 16) & 0xff;
  let g = (num >> 8) & 0xff;
  let b = num & 0xff;
  const t = amt < 0 ? 0 : 255;
  const p = Math.abs(amt);
  r = Math.round((t - r) * p + r);
  g = Math.round((t - g) * p + g);
  b = Math.round((t - b) * p + b);
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`;
}
