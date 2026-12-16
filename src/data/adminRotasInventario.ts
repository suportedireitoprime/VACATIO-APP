// Inventário gerado a partir das rotas reais de src/App.tsx em 2026-12-15,
// cruzado com a auditoria de rotas antigas do desktop. Nenhuma rota foi
// removida por esta tela, ela só lista para conferência do admin.
export type RotaTag = 'desktop' | 'mobile' | 'antiga' | 'duplicada' | 'interna' | 'quebrada';
export interface RotaInventario {
  rota: string;
  tela: string;
  plataforma: 'desktop' | 'mobile' | 'ambos';
  tags: RotaTag[];
  origem: string;
  substituta: string;
  risco: string;
  recomendacao: string;
}
export const ROTAS_INVENTARIO: RotaInventario[] = [
  {
    "rota": "*",
    "tela": "NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Qualquer endereço errado",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, é a tela de endereço não encontrado"
  },
  {
    "rota": "/",
    "tela": "HomeGate",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/admin",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "AdminRoboResumos, botão voltar",
    "substituta": "/admin-funcoes",
    "risco": "Baixo",
    "recomendacao": "Trocar o clique para /admin-funcoes"
  },
  {
    "rota": "/admin-apple-csr",
    "tela": "AdminAppleCsr",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender",
    "tela": "AdminAprender",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender-aulas",
    "tela": "AdminAprenderAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender-leis",
    "tela": "AdminAprenderLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender-leis/criar",
    "tela": "AdminAprenderLeisCriar",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender-leis/laboratorio",
    "tela": "AdminAprenderLeisLaboratorio",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-aprender-livros",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "/admin-aprender",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /admin-aprender ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/admin-aprender/:area",
    "tela": "AdminAprenderArea",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-assinantes",
    "tela": "AdminAssinantes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-audio-aulas",
    "tela": "AdminAudioAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-biblioteca-editar",
    "tela": "BibliotecaEditar",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-biblioteca-leis",
    "tela": "AdminBibliotecaLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-biblioteca-leis/estadual",
    "tela": "AdminBibliotecaLeisEstaduais",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-biblioteca-leis/estadual/:uf",
    "tela": "AdminBibliotecaLeisEstaduais",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-biblioteca-leis/geral",
    "tela": "AdminBibliotecaLeisGeral",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-blog-edicao",
    "tela": "AdminBlogEdicao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-boletins",
    "tela": "AdminBoletins",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-buscador-leis",
    "tela": "AdminBuscadorLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-cadastros",
    "tela": "AdminCadastros",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-design-imagens",
    "tela": "AdminDesignImagens",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-feedbacks",
    "tela": "AdminFeedbacks",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-fontes-legislacao",
    "tela": "AdminFontesLegislacao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-funcoes",
    "tela": "AdminFuncoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-funcoes-assinantes",
    "tela": "AdminFuncoesAssinantes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-hero-home",
    "tela": "AdminHeroHome",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-home-curiosidades",
    "tela": "AdminHomeCuriosidades",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-horus",
    "tela": "AdminHorus",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-jurisprudencia",
    "tela": "AdminJurisprudencia",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-legislacao-editar",
    "tela": "AdminLegislacaoEditar",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-leitura-nativa",
    "tela": "AdminLeituraNativa",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-lembretes",
    "tela": "AdminLembretes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-lembretes/biblioteca",
    "tela": "AdminLembretesBiblioteca",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-monitor",
    "tela": "AdminMonitor",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-monitor-apis",
    "tela": "AdminMonitorApis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-monitor-usuarios",
    "tela": "AdminMonitorUsuarios",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-monitoramento",
    "tela": "AdminMonitoramento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-narracao",
    "tela": "AdminNarracaoConteudo",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-narracao-artigos",
    "tela": "AdminNarracaoArtigos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-narracao/apresentacao",
    "tela": "AdminNarracaoApresentacao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-narracao/biblioteca",
    "tela": "AdminNarracaoBiblioteca",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-narracao/blog",
    "tela": "AdminNarracaoBlog",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-native-assets",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "AdminGithubTabs, aba Ícones e Splash",
    "substituta": "",
    "risco": "Médio",
    "recomendacao": "Criar a tela ou tirar a aba"
  },
  {
    "rota": "/admin-omniroute",
    "tela": "AdminOmniRoute",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-overlay-frases",
    "tela": "AdminOverlayFrases",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-popular-conteudo",
    "tela": "AdminPopularConteudo",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-push",
    "tela": "AdminPush",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-push/:section",
    "tela": "AdminPushSection",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-radares-leis",
    "tela": "AdminRadaresLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-robo-resumos",
    "tela": "AdminRoboResumos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-rotas",
    "tela": "AdminRotas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin, categoria Rotas",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, é esta tela de conferência"
  },
  {
    "rota": "/admin-secrets",
    "tela": "AdminSecretsDownload",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-secrets-download",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "AdminBoletins, botão de segredos",
    "substituta": "/admin-secrets",
    "risco": "Baixo",
    "recomendacao": "Trocar o clique para /admin-secrets"
  },
  {
    "rota": "/admin-triagem",
    "tela": "AdminTriagem",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-triagem-entrada",
    "tela": "AdminTriagemEntrada",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin-triagem-hub",
    "tela": "AdminTriagemHub",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/admin/fontes-legislacao",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "/admin-fontes-legislacao",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /admin-fontes-legislacao ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/admin/omniroute",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "/admin-omniroute",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /admin-omniroute ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/admin/pesquisas-prontas",
    "tela": "AdminPesquisasProntas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Funções Admin",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter no admin"
  },
  {
    "rota": "/ajustes/excluir-conta",
    "tela": "ExcluirConta",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/ajustes/horus",
    "tela": "HorusWhatsApp",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/ajustes/lembretes",
    "tela": "Lembretes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/ajustes/seguranca",
    "tela": "Seguranca",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/anotacoes",
    "tela": "Anotacoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Menu e Meu Espaço",
    "substituta": "/pessoal/anotacoes",
    "risco": "Alto, duas telas com dados diferentes",
    "recomendacao": "Unificar dados antes de tirar uma das duas"
  },
  {
    "rota": "/anotacoes-audio",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "DesktopFileDropOverlay, arrastar arquivo no desktop",
    "substituta": "",
    "risco": "Médio",
    "recomendacao": "Criar a rota ou apontar para a tela certa"
  },
  {
    "rota": "/anotacoes/audio",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "BottomNav, GravacaoFlutuante, atalho nativo e deep link",
    "substituta": "",
    "risco": "Alto, vários cliques caem no NotFound",
    "recomendacao": "Criar a rota ou apontar para a tela certa de anotações em áudio"
  },
  {
    "rota": "/aprender",
    "tela": "Aprender",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopPageLayout.tsx, src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/:slug",
    "tela": "ArtigoEducacional",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/area/:slug",
    "tela": "AprenderArea",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/aula/:aulaId",
    "tela": "AprenderAula",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/categoria/:categoriaId",
    "tela": "CategoriaAprender",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/desempenho",
    "tela": "AprenderDesempenho",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/flashcards",
    "tela": "AprenderFlashcards",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/questoes",
    "tela": "AprenderQuestoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/teoria",
    "tela": "AprenderTeoria",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/aprender/trilhas",
    "tela": "AprenderTrilhas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/apresentacao/:id",
    "tela": "ApresentacaoPlayer",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/assinatura",
    "tela": "Assinatura",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/PremiumGate.tsx, src/components/perfil/PlanoCard.tsx, src/components/vademecum/SideMenu.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/assistente",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "/chat-juridico",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /chat-juridico ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/assistente-horus",
    "tela": "AssistenteHorus",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/chat-juridico",
    "risco": "Médio, Horus separado do Chat Jurídico",
    "recomendacao": "Decidir se Horus fica ou sai"
  },
  {
    "rota": "/audio-aulas",
    "tela": "AudioAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Admin e URL direta",
    "substituta": "/audioaulas",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para /audioaulas"
  },
  {
    "rota": "/audio-aulas/:area",
    "tela": "AudioAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/audioaulas/:area",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para /audioaulas/:area"
  },
  {
    "rota": "/audio-leis",
    "tela": "AudioLeisPage",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/audio/AudioNavigationSwitcher.tsx, src/components/audioaulas/home/AudioaulasLegislacaoDrawerDetalhes.tsx, src/components/vademecum/BottomNav.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/audioaulas",
    "tela": "AudioAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/audio/AudioNavigationSwitcher.tsx, src/components/audioaulas/GlobalAudioaulasMiniPlayer.tsx, src/components/audioaulas/home/AudioaulasCarrosselAreas.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/audioaulas/:area",
    "tela": "AudioAulas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/audioleis",
    "tela": "AudioLeisPage",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/audio-leis",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para /audio-leis"
  },
  {
    "rota": "/auth",
    "tela": "Auth",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/PremiumGate.tsx, src/components/perfil/ExcluirContaButton.tsx, src/components/vademecum/DesktopSidebar.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/biblioteca",
    "tela": "Bibliotecas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/biblioteca/BibliotecaExplorarAreas.tsx, src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/biblioteca-offline",
    "tela": "BibliotecaOffline",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/biblioteca/BibliotecaAtalhosBar.tsx, src/pages/ModoOfflineLivros.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/biblioteca/:colecaoId",
    "tela": "BibliotecaCategoria",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/biblioteca/:colecaoId/:areaSlug",
    "tela": "BibliotecaCategoria",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/bibliotecas",
    "tela": "Bibliotecas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/biblioteca",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para /biblioteca"
  },
  {
    "rota": "/bibliotecas/:colecaoId",
    "tela": "BibliotecaCategoria",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/biblioteca/:colecaoId",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para /biblioteca/:colecaoId"
  },
  {
    "rota": "/bibliotecas/:colecaoId/:areaSlug",
    "tela": "BibliotecaCategoria",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/biblioteca/:colecaoId/:areaSlug",
    "risco": "Baixo, mesma tela",
    "recomendacao": "Redirecionar para a rota singular"
  },
  {
    "rota": "/blog",
    "tela": "Blog",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/AprendaSobreLeis.tsx, src/components/vademecum/BlogPostSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/boletins",
    "tela": "BoletinsJuridicos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx, src/components/vademecum/DesktopNewsSidebar.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/boletins-noticias",
    "tela": "BoletinsJuridicos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/boletins",
    "risco": "Médio, mesma tela com tipo notícias",
    "recomendacao": "Conferir se o tipo notícias ainda é usado"
  },
  {
    "rota": "/boletins-noticias/:id",
    "tela": "BoletinsJuridicos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/boletins/:id",
    "risco": "Médio, mesma tela com tipo notícias",
    "recomendacao": "Conferir se o tipo notícias ainda é usado"
  },
  {
    "rota": "/boletins/:id",
    "tela": "BoletinsJuridicos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/buscar",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "Compartilhado e deep link de busca",
    "substituta": "",
    "risco": "Alto",
    "recomendacao": "Apontar para a busca global ou criar a rota"
  },
  {
    "rota": "/chat-juridico",
    "tela": "ChatJuridico",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/DesktopTopHeader.tsx, src/pages/Compartilhado.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/compartilhado",
    "tela": "Compartilhado",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Compartilhamento do sistema",
    "substituta": "",
    "risco": "Médio, recebe compartilhamento externo",
    "recomendacao": "Não tirar sem trocar o destino do compartilhamento"
  },
  {
    "rota": "/compressao-imagens",
    "tela": "CompressaoImagens",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "",
    "risco": "Alto, ferramenta interna aberta a qualquer logado",
    "recomendacao": "Proteger com guarda de admin antes de qualquer remoção"
  },
  {
    "rota": "/configuracoes",
    "tela": "Configuracoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/pages/AdminFuncoes.tsx, src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/desktop",
    "tela": "DesktopPromo",
    "plataforma": "desktop",
    "tags": [
      "antiga",
      "desktop"
    ],
    "origem": "URL direta",
    "substituta": "",
    "risco": "Baixo, página promocional desktop",
    "recomendacao": "Conferir campanha antes de tirar"
  },
  {
    "rota": "/desktop-link/:token",
    "tela": "DesktopLinkConfirm",
    "plataforma": "desktop",
    "tags": [
      "desktop",
      "interna"
    ],
    "origem": "Link de login",
    "substituta": "",
    "risco": "Alto, confirmação de login desktop",
    "recomendacao": "Manter"
  },
  {
    "rota": "/estudos",
    "tela": "EstudosRouter",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/aprender",
    "risco": "Médio, roteador antigo de estudos",
    "recomendacao": "Conferir destino atual antes de tirar"
  },
  {
    "rota": "/excluir-conta",
    "tela": "ExcluirContaPublico",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/SuportePublico.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/explicacao-lei",
    "tela": "ExplicacaoLei",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Admin Funções e URL direta",
    "substituta": "",
    "risco": "Alto, ferramenta interna aberta a qualquer logado",
    "recomendacao": "Proteger com guarda de admin antes de qualquer remoção"
  },
  {
    "rota": "/favoritos",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "HomeHeaderHero, coração do início",
    "substituta": "/pessoal/favoritos",
    "risco": "Médio",
    "recomendacao": "Trocar o clique para /pessoal/favoritos ou unificar favoritos"
  },
  {
    "rota": "/feed",
    "tela": "Feed",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/feed/post/:id",
    "tela": "FeedPost",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/feed/posts",
    "tela": "FeedPosts",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "/feed",
    "risco": "Baixo, órfã só por URL",
    "recomendacao": "Tirar ou redirecionar para /feed"
  },
  {
    "rota": "/ferramentas",
    "tela": "Ferramentas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopPageLayout.tsx, src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/ferramentas/dicionario",
    "tela": "DicionarioJuridicoPage",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/BottomNav.tsx, src/config/desktopTools.ts",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/ferramentas/locais",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "BottomNav, ação Locais Jurídicos",
    "substituta": "",
    "risco": "Médio",
    "recomendacao": "Criar a tela ou tirar a ação"
  },
  {
    "rota": "/gerador-post",
    "tela": "GeradorPost",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "",
    "risco": "Alto, ferramenta interna aberta a qualquer logado",
    "recomendacao": "Proteger com guarda de admin antes de qualquer remoção"
  },
  {
    "rota": "/grafo-artigos",
    "tela": "GrafoArtigos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "",
    "risco": "Baixo, ferramenta escondida",
    "recomendacao": "Guardar no admin ou tirar"
  },
  {
    "rota": "/ir/*",
    "tela": "SmartLink",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Links de campanha",
    "substituta": "",
    "risco": "Alto, link inteligente de campanhas",
    "recomendacao": "Manter, só tirar com fim das campanhas"
  },
  {
    "rota": "/jurisprudencia",
    "tela": "Jurisprudencia",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/ArtigoBottomSheet.tsx, src/components/vademecum/AtalhosCarousel.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/:slugLei/:numeroArtigo",
    "tela": "JurisprudenciaArtigo",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/informativos-stf",
    "tela": "InformativosSTF",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Jurisprudencia.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/informativos-stj",
    "tela": "InformativosSTJ",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Jurisprudencia.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/prontas/:tribunal",
    "tela": "PesquisasProntasLista",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/prontas/:tribunal/:slug",
    "tela": "PesquisasProntasTema",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/sumulas-stf",
    "tela": "SumulasSTF",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Jurisprudencia.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/sumulas-stj",
    "tela": "SumulasSTJ",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/sumulas-vinculantes",
    "tela": "SumulasVinculantes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/teses-stf",
    "tela": "TesesSTF",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Jurisprudencia.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/jurisprudencia/teses-stj",
    "tela": "TesesSTJ",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Jurisprudencia.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/landing",
    "tela": "Landing",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx, src/pages/Auth.tsx, src/pages/Landing.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/legislacao-estadual",
    "tela": "LegislacaoEstadual",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "",
    "risco": "Médio, órfã na navegação principal",
    "recomendacao": "Decidir se volta ao menu ou sai"
  },
  {
    "rota": "/legislacao-estadual/:uf",
    "tela": "EstadoDetalhe",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/legislacao-estadual/:uf/lei/:slug",
    "tela": "LeiEstadualView",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/legislacao/:tipo",
    "tela": "CategoriaLegislacao",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "URL direta e links antigos",
    "substituta": "/legislacao/:tipo/:leiSlug",
    "risco": "Alto, pode receber link antigo de categoria",
    "recomendacao": "Verificar uso real antes de tirar"
  },
  {
    "rota": "/legislacao/:tipo/:leiSlug",
    "tela": "CategoriaLegislacao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/legislacao/:tipo/:leiSlug/:artigoNumero",
    "tela": "CategoriaLegislacao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/legislacao/codigos",
    "tela": "PaginaLegislacaoHub",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Trilha e abas da tela da lei",
    "substituta": "/ (Explorar Catálogo)",
    "risco": "Médio, breadcrumb e abas ainda apontam para cá",
    "recomendacao": "Redirecionar para a home depois de trocar breadcrumb e abas"
  },
  {
    "rota": "/legislacao/estatutos",
    "tela": "PaginaLegislacaoHub",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Trilha e abas da tela da lei",
    "substituta": "/ (Explorar Catálogo)",
    "risco": "Médio, breadcrumb e abas ainda apontam para cá",
    "recomendacao": "Redirecionar para a home depois de trocar breadcrumb e abas"
  },
  {
    "rota": "/lembretes/local",
    "tela": "LembretesLocal",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/MeusLembretes.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/lembretes/preferencias",
    "tela": "PreferenciasLembretes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/me-explique",
    "tela": "MeExplique",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "/chat-juridico",
    "risco": "Médio, pode ter uso escondido",
    "recomendacao": "Conferir uso antes de tirar"
  },
  {
    "rota": "/meus-lembretes",
    "tela": "MeusLembretes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/modo-offline",
    "tela": "ModoOffline",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/BottomNav.tsx, src/config/desktopTools.ts, src/pages/ModoOfflineLeis.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/modo-offline/leis",
    "tela": "ModoOfflineLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/modo-offline/livros",
    "tela": "ModoOfflineLivros",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/narracao",
    "tela": "NarracaoLei",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Admin Funções e URL direta",
    "substituta": "",
    "risco": "Alto, ferramenta interna aberta a qualquer logado",
    "recomendacao": "Proteger com guarda de admin antes de qualquer remoção"
  },
  {
    "rota": "/newsletter",
    "tela": "Newsletter",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Admin Funções e URL direta",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Conferir uso antes de tirar"
  },
  {
    "rota": "/normas/:slug",
    "tela": "OutrasNormasLista",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta",
    "substituta": "",
    "risco": "Médio, órfã só por URL",
    "recomendacao": "Conferir se alguma lei ainda cai aqui antes de tirar"
  },
  {
    "rota": "/noticias",
    "tela": "Noticias",
    "plataforma": "mobile",
    "tags": [
      "antiga",
      "duplicada",
      "mobile"
    ],
    "origem": "Notificações e URL direta",
    "substituta": "/feed",
    "risco": "Médio, notificações antigas podem apontar para cá",
    "recomendacao": "No desktop redirecionar para /feed, manter ou tirar no mobile depois de conferir"
  },
  {
    "rota": "/novidades",
    "tela": "Novidades",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta e menus antigos",
    "substituta": "/radar-360",
    "risco": "Baixo a médio",
    "recomendacao": "Redirecionar para /radar-360"
  },
  {
    "rota": "/omni-route",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "/admin-omniroute",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /admin-omniroute ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/omniroute",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "/admin-omniroute",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /admin-omniroute ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/onboarding",
    "tela": "Onboarding",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/Auth.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/perfil",
    "tela": "Perfil",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/DesktopSidebar.tsx, src/components/vademecum/SideMenu.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/anotacoes",
    "tela": "PessoalAnotacoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Meu Espaço",
    "substituta": "/anotacoes",
    "risco": "Alto, duas telas com dados diferentes",
    "recomendacao": "Unificar dados antes de tirar uma das duas"
  },
  {
    "rota": "/pessoal/artigos",
    "tela": "PessoalArtigos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/DesktopSidebar.tsx, src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/avisos",
    "tela": "PessoalAvisos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/GeofencePresenceBanner.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/favoritos",
    "tela": "PessoalFavoritos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Meu Espaço",
    "substituta": "",
    "risco": "Alto, favoritos sem tela única clara",
    "recomendacao": "Unificar favoritos antes de tirar"
  },
  {
    "rota": "/pessoal/filmes",
    "tela": "PessoalFilmes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/grifos",
    "tela": "PessoalGrifos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/jurisprudencias",
    "tela": "PessoalJurisprudencias",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/leis",
    "tela": "PessoalLeis",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/livros",
    "tela": "PessoalLivros",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/pessoal/tematicas",
    "tela": "PessoalTematicas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/planos",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "/assinatura",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /assinatura ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/planos/ativos",
    "tela": "PlanosAtivos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/perfil/PlanoCard.tsx, src/components/vademecum/SideMenu.tsx, src/pages/Assinatura.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/politica-privacidade",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "SuportePublico, link da política",
    "substituta": "/privacidade",
    "risco": "Baixo",
    "recomendacao": "Trocar o link para /privacidade"
  },
  {
    "rota": "/praticar",
    "tela": "Praticar",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta e links internos",
    "substituta": "/aprender",
    "risco": "Médio, subrotas de prática ligadas",
    "recomendacao": "Conferir se Aprender cobre tudo antes de tirar"
  },
  {
    "rota": "/praticar/:leiSlug",
    "tela": "PraticarLei",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/praticar/:leiSlug/sessao",
    "tela": "PraticarSessao",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/praticar/area/:areaSlug",
    "tela": "PraticarArea",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/preferencias-lembretes",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "AprenderLembretesSheet",
    "substituta": "/lembretes/preferencias",
    "risco": "Baixo",
    "recomendacao": "Trocar o clique para /lembretes/preferencias"
  },
  {
    "rota": "/premium",
    "tela": "Sem rota, cai no NotFound",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile",
      "quebrada"
    ],
    "origem": "qrScanner, cupom por QR Code",
    "substituta": "/assinatura",
    "risco": "Médio, cupom pode se perder",
    "recomendacao": "Trocar para /assinatura mantendo o cupom"
  },
  {
    "rota": "/privacidade",
    "tela": "Privacidade",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/GlobalDesktopFooter.tsx, src/pages/AdminPushSection.tsx, src/pages/ExcluirContaPublico.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar",
    "tela": "RadarLegislativo",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/radar-360",
    "risco": "Médio, subrotas /radar/* continuam vivas",
    "recomendacao": "Redirecionar a raiz para /radar-360 sem tocar nas subrotas"
  },
  {
    "rota": "/radar-360",
    "tela": "Radar360",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/NovidadesRadarOverlay.tsx, src/components/layout/DesktopSidebar.tsx, src/components/vademecum/HomeRadarCarousel.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar-legislativo",
    "tela": "RadarLegislativo",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "/radar-360",
    "risco": "Baixo",
    "recomendacao": "Redirecionar para /radar-360"
  },
  {
    "rota": "/radar/deputado/:id",
    "tela": "RadarDeputadoDetalhe",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar/deputados",
    "tela": "RadarDeputados",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar/pl/:id",
    "tela": "RadarPLDetalhe",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar/proposicoes",
    "tela": "RadarProposicoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar/rankings",
    "tela": "RadarRankings",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radar/votacoes",
    "tela": "RadarVotacoes",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/radares",
    "tela": "Radares",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "Ferramentas e URL direta",
    "substituta": "/radar-360",
    "risco": "Médio, hub antigo de radares",
    "recomendacao": "Conferir conteúdo único antes de redirecionar"
  },
  {
    "rota": "/reset-password",
    "tela": "ResetPassword",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/resumos",
    "tela": "Redirecionamento",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "duplicada",
      "mobile"
    ],
    "origem": "src/pages/AdminPushSection.tsx",
    "substituta": "/resumos-juridicos",
    "risco": "Baixo, só endereço antigo",
    "recomendacao": "Manter como redirecionamento para /resumos-juridicos ou tirar se ninguém usa o endereço antigo"
  },
  {
    "rota": "/resumos-juridicos",
    "tela": "ResumosJuridicosAreas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/DesktopSidebar.tsx, src/components/vademecum/BottomNav.tsx, src/config/desktopTools.ts",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/resumos-juridicos/:area",
    "tela": "ResumosJuridicosTemas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/resumos-juridicos/:area/:tema",
    "tela": "ResumosJuridicosSubtemas",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "Só URL direta ou navegação por modelo de endereço",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/sobre",
    "tela": "SobreApp",
    "plataforma": "ambos",
    "tags": [
      "antiga",
      "desktop",
      "mobile"
    ],
    "origem": "URL direta",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Conferir se ainda é ligada em algum menu"
  },
  {
    "rota": "/suporte",
    "tela": "Suporte",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/vademecum/SideMenu.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/suporte-publico",
    "tela": "SuportePublico",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/GlobalDesktopFooter.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/tematica-juridica",
    "tela": "TematicaJuridica",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/ferramentas/TematicaCarrossel.tsx, src/components/vademecum/BottomNav.tsx, src/components/vademecum/PessoalSheet.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/termos",
    "tela": "Termos",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "mobile"
    ],
    "origem": "src/components/layout/GlobalDesktopFooter.tsx, src/pages/AdminPushSection.tsx, src/pages/ExcluirContaPublico.tsx",
    "substituta": "",
    "risco": "Baixo",
    "recomendacao": "Manter, rota atual"
  },
  {
    "rota": "/teste-push",
    "tela": "TestePush",
    "plataforma": "ambos",
    "tags": [
      "desktop",
      "interna",
      "mobile"
    ],
    "origem": "Admin Funções e URL direta",
    "substituta": "",
    "risco": "Alto, teste interno aberto a qualquer logado",
    "recomendacao": "Proteger com guarda de admin antes de qualquer remoção"
  }
];
