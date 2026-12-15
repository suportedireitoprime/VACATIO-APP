/**
 * Aulas guiadas por artigo. As cinco primeiras nasceram no protótipo
 * aprovado por Mason em 2026-12-15; o motor, os dados e as mídias vivem em
 * public/aulas-artigo/ e só carregam ao abrir a aula. Para publicar uma
 * aula nova: gerar data/<id>.json e media/<id>/ no mesmo formato e
 * acrescentar a entrada aqui com disponivel: true.
 */
export interface AulaArtigo {
  id: string;
  /** Área de PILULAS_AREAS a que a aula pertence. */
  areaId: string;
  /** Lei do catálogo (LEIS_CATALOG). */
  leiId: string;
  codigo: string;
  artigo: string;
  nome: string;
  exemplo: string;
  descricao: string;
  caputResumo: string;
  duracaoSeg: number;
  /** Capa relativa a aulas-artigo/. */
  capa: string;
  capaAlt: string;
  cor: string;
  disponivel: boolean;
  /** Data de entrada no catálogo, usada em Novidades e no selo Novo. */
  publicadoEm: string;
  /** Ordem curada da vitrine Em alta, sem inventar métrica de audiência. */
  altaOrdem: number;
}

export const AULAS: AulaArtigo[] = [
  {
    id: 'cp17', areaId: 'penal', leiId: 'cp', codigo: 'CP · ART. 17', artigo: 'Art. 17',
    nome: 'Crime impossível',
    exemplo: 'Caio aponta uma arma de brinquedo para um manequim achando que é uma pessoa.',
    descricao: 'Quando a tentativa não é punida porque o crime era impossível desde o começo, por ineficácia absoluta do meio ou absoluta impropriedade do objeto.',
    caputResumo: 'Art. 17. Não se pune a tentativa quando, por ineficácia absoluta do meio ou por absoluta impropriedade do objeto, é impossível consumar-se o crime. E tem mais na aula.',
    duracaoSeg: 402.742, capa: 'media/cp17/poster-04.webp',
    capaAlt: 'Caio apontando arma de brinquedo para o manequim da vitrine',
    cor: '#E11D48', disponivel: true,
    publicadoEm: '2026-12-15T12:23:00-03:00', altaOrdem: 4,
  },
  {
    id: 'cc2', areaId: 'civil', leiId: 'cc', codigo: 'CC · ART. 2º', artigo: 'Art. 2º',
    nome: 'Personalidade e nascituro',
    exemplo: 'Theo ainda está na barriga, e a doação do avô já fica guardada para ele.',
    descricao: 'Quando começa a personalidade civil e quais direitos o bebê ainda na barriga já tem guardados desde a concepção, com o exemplo da doação do avô Jorge para Theo.',
    caputResumo: 'Art. 2º A personalidade civil da pessoa começa do nascimento com vida; mas a lei põe a salvo, desde a concepção, os direitos do nascituro... e tem mais na aula.',
    duracaoSeg: 410.605, capa: 'media/cc2/poster-04.webp',
    capaAlt: 'Ana grávida assinando a doação do avô Jorge para o bebê Theo',
    cor: '#3B82F6', disponivel: true,
    publicadoEm: '2026-12-15T10:43:00-03:00', altaOrdem: 6,
  },
  {
    id: 'cc3', areaId: 'civil', leiId: 'cc', codigo: 'CC · ART. 3º', artigo: 'Art. 3º',
    nome: 'Incapacidade absoluta',
    exemplo: 'Miguel tem catorze anos e quer assinar sozinho o contrato do celular.',
    descricao: 'Quem não pode exercer sozinho os atos da vida civil e por que menor de dezesseis anos precisa de representante, com o exemplo de Miguel querendo assinar o contrato do celular.',
    caputResumo: 'Art. 3º São absolutamente incapazes de exercer pessoalmente os atos da vida civil os menores de 16 anos... e tem mais na aula.',
    duracaoSeg: 379.343, capa: 'media/cc3/poster-04.webp',
    capaAlt: 'Miguel com a mãe na loja de celulares, contrato no balcão',
    cor: '#3B82F6', disponivel: true,
    publicadoEm: '2026-12-15T10:43:00-03:00', altaOrdem: 5,
  },
  {
    id: 'cc186', areaId: 'civil', leiId: 'cc', codigo: 'CC · ART. 186', artigo: 'Art. 186',
    nome: 'Ato ilícito',
    exemplo: 'Marina pedala mexendo no celular e arranha o carro de Paulo.',
    descricao: 'O que transforma um descuido em ato ilícito: conduta, culpa, violação de direito, dano e nexo, com o exemplo de Marina pedalando distraída e arranhando o carro de Paulo.',
    caputResumo: 'Art. 186. Aquele que, por ação ou omissão voluntária, negligência ou imprudência, violar direito e causar dano a outrem... comete ato ilícito. E tem mais na aula.',
    duracaoSeg: 418.212, capa: 'media/cc186/poster-04.webp',
    capaAlt: 'Marina de bicicleta olhando o celular perto do carro azul arranhado de Paulo',
    cor: '#3B82F6', disponivel: true,
    publicadoEm: '2026-12-15T10:43:00-03:00', altaOrdem: 3,
  },
  {
    id: 'cp5', areaId: 'penal', leiId: 'cp', codigo: 'CP · ART. 5º', artigo: 'Art. 5º',
    nome: 'Territorialidade',
    exemplo: 'Lucas furta o celular de uma passageira num navio brasileiro em alto-mar.',
    descricao: 'Onde vale a lei penal brasileira: território, navio e aeronave públicos ou a serviço do governo e mercantes em alto-mar, com o exemplo de Lucas furtando no navio brasileiro.',
    caputResumo: 'Art. 5º Aplica-se a lei brasileira, sem prejuízo de convenções, tratados e regras de direito internacional, ao crime cometido no território nacional... e tem mais na aula.',
    duracaoSeg: 463.946, capa: 'media/cp5/poster-04.webp',
    capaAlt: 'Passageira no convés de navio mercante brasileiro em alto-mar, bandeira do Brasil',
    cor: '#FF2E55', disponivel: true,
    publicadoEm: '2026-12-15T10:43:00-03:00', altaOrdem: 2,
  },
  {
    id: 'cp7', areaId: 'penal', leiId: 'cp', codigo: 'CP · ART. 7º', artigo: 'Art. 7º',
    nome: 'Extraterritorialidade',
    exemplo: 'Rafael, brasileiro, furta uma bolsa em Lisboa e depois volta ao Brasil.',
    descricao: 'Quando o Brasil pune crime cometido fora do país, casos incondicionados e condicionados e as condições para punir, com o exemplo de Rafael furtando em Lisboa e voltando ao Brasil.',
    caputResumo: 'Art. 7º Ficam sujeitos à lei brasileira, embora cometidos no estrangeiro, os crimes... e tem mais na aula, inciso por inciso.',
    duracaoSeg: 486.759, capa: 'media/cp7/poster-04.webp',
    capaAlt: 'Rafael furtando a bolsa de uma mulher numa rua de Lisboa',
    cor: '#FF2E55', disponivel: true,
    publicadoEm: '2026-12-15T10:43:00-03:00', altaOrdem: 1,
  },
];

export const AULAS_DISPONIVEIS: AulaArtigo[] = AULAS.filter((a) => a.disponivel);

export const AULAS_RECENTES: AulaArtigo[] = [...AULAS_DISPONIVEIS]
  .sort((a, b) => Date.parse(b.publicadoEm) - Date.parse(a.publicadoEm));

export const AULAS_EM_ALTA: AulaArtigo[] = [...AULAS_DISPONIVEIS]
  .sort((a, b) => a.altaOrdem - b.altaOrdem);

export const aulaEhNova = (aula: AulaArtigo, agora = Date.now()): boolean =>
  agora - Date.parse(aula.publicadoEm) <= 30 * 24 * 60 * 60 * 1000;

export const aulasDaArea = (areaId: string): AulaArtigo[] =>
  AULAS.filter((a) => a.areaId === areaId && a.disponivel);
