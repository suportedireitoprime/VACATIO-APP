import { test, expect, irPara } from './fixtures';

// Varredura completa pedida por Mason em 2026-12-15.
// Todas as rotas estaticas do App, exemplos dinamicos representativos,
// desktop e mobile. Mede tempo, tela vazia, erro visual, undefined e
// falhas graves de rede. Rotas de download e push ficam fora por efeito
// colateral, nao por falta de cobertura de tela.
const ROTAS = [
  "/",
  "/admin",
  "/admin-apple-csr",
  "/admin-aprender",
  "/admin-aprender-aulas",
  "/admin-aprender-leis",
  "/admin-aprender-leis/criar",
  "/admin-aprender-leis/laboratorio",
  "/admin-aprender-livros",
  "/admin-assinantes",
  "/admin-audio-aulas",
  "/admin-biblioteca-editar",
  "/admin-biblioteca-leis",
  "/admin-biblioteca-leis/estadual",
  "/admin-biblioteca-leis/geral",
  "/admin-blog-edicao",
  "/admin-boletins",
  "/admin-buscador-leis",
  "/admin-cadastros",
  "/admin-design-imagens",
  "/admin-feedbacks",
  "/admin-fontes-legislacao",
  "/admin-funcoes",
  "/admin-funcoes-assinantes",
  "/admin-hero-home",
  "/admin-home-curiosidades",
  "/admin-horus",
  "/admin-jurisprudencia",
  "/admin-legislacao-editar",
  "/admin-leitura-nativa",
  "/admin-lembretes",
  "/admin-lembretes/biblioteca",
  "/admin-monitor",
  "/admin-monitor-apis",
  "/admin-monitor-usuarios",
  "/admin-monitoramento",
  "/admin-narracao",
  "/admin-narracao-artigos",
  "/admin-narracao/apresentacao",
  "/admin-narracao/biblioteca",
  "/admin-narracao/blog",
  "/admin-omniroute",
  "/admin-overlay-frases",
  "/admin-popular-conteudo",
  "/admin-push",
  "/admin-radares-leis",
  "/admin-robo-resumos",
  "/admin-rotas",
  "/admin-secrets",
  "/admin-triagem",
  "/admin-triagem-entrada",
  "/admin-triagem-hub",
  "/admin/fontes-legislacao",
  "/admin/omniroute",
  "/admin/pesquisas-prontas",
  "/ajustes/excluir-conta",
  "/ajustes/horus",
  "/ajustes/lembretes",
  "/ajustes/seguranca",
  "/anotacoes",
  "/anotacoes-audio",
  "/anotacoes/audio",
  "/aprender",
  "/aprender/area/direito-civil",
  "/aprender/desempenho",
  "/aprender/flashcards",
  "/aprender/questoes",
  "/aprender/teoria",
  "/aprender/trilhas",
  "/assinatura",
  "/assistente",
  "/assistente-horus",
  "/audio-aulas",
  "/audio-leis",
  "/audioaulas",
  "/audioleis",
  "/auth",
  "/biblioteca",
  "/biblioteca-offline",
  "/biblioteca/areas",
  "/biblioteca/classicos",
  "/bibliotecas",
  "/blog",
  "/boletins",
  "/boletins-noticias",
  "/chat-juridico",
  "/compartilhado",
  "/compressao-imagens",
  "/configuracoes",
  "/desktop",
  "/estudos",
  "/excluir-conta",
  "/explicacao-lei",
  "/favoritos",
  "/feed",
  "/feed/posts",
  "/ferramentas",
  "/ferramentas/dicionario",
  "/gerador-post",
  "/grafo-artigos",
  "/jurisprudencia",
  "/jurisprudencia/codigo-civil/23",
  "/jurisprudencia/informativos-stf",
  "/jurisprudencia/informativos-stj",
  "/jurisprudencia/sumulas-stf",
  "/jurisprudencia/sumulas-stj",
  "/jurisprudencia/sumulas-vinculantes",
  "/jurisprudencia/teses-stf",
  "/jurisprudencia/teses-stj",
  "/landing",
  "/legislacao-estadual",
  "/legislacao/codigos",
  "/legislacao/codigos/codigo-civil",
  "/legislacao/codigos/codigo-civil/23",
  "/legislacao/constituicao",
  "/legislacao/estatutos",
  "/legislacao/leis-especiais/lei-de-drogas",
  "/lembretes/local",
  "/lembretes/preferencias",
  "/me-explique",
  "/meus-lembretes",
  "/modo-offline",
  "/modo-offline/leis",
  "/modo-offline/livros",
  "/narracao",
  "/newsletter",
  "/noticias",
  "/novidades",
  "/omni-route",
  "/omniroute",
  "/onboarding",
  "/perfil",
  "/pessoal/anotacoes",
  "/pessoal/artigos",
  "/pessoal/avisos",
  "/pessoal/favoritos",
  "/pessoal/filmes",
  "/pessoal/grifos",
  "/pessoal/jurisprudencias",
  "/pessoal/leis",
  "/pessoal/livros",
  "/pessoal/tematicas",
  "/planos",
  "/planos/ativos",
  "/politica-privacidade",
  "/praticar",
  "/preferencias-lembretes",
  "/premium",
  "/privacidade",
  "/radar",
  "/radar-360",
  "/radar-legislativo",
  "/radar/deputados",
  "/radar/proposicoes",
  "/radar/rankings",
  "/radar/votacoes",
  "/radares",
  "/reset-password",
  "/resumos",
  "/resumos-juridicos",
  "/resumos-juridicos/direito-civil",
  "/sobre",
  "/suporte",
  "/suporte-publico",
  "/tematica-juridica",
  "/termos",
];

const TAMANHO_LOTE = 12;
for (let inicio = 0; inicio < ROTAS.length; inicio += TAMANHO_LOTE) {
  const lote = ROTAS.slice(inicio, inicio + TAMANHO_LOTE);
  test(`varredura de rotas ${inicio + 1} a ${inicio + lote.length} de ${ROTAS.length}`, async ({ page, registro }, testInfo) => {
    test.setTimeout(240_000);
    const resultados: Array<{ rota: string; ms: number; texto: number; url: string }> = [];
    const problemas: string[] = [];

    for (const rota of lote) {
      const falhasAntes = registro.falhasRede.length;
      const errosAntes = registro.errosPagina.length;
      const comeco = Date.now();
      try {
        await irPara(page, rota);
        // Splash dura 1,8s: esperar passar dela, senao mede a splash
        // e nao ve tela vazia nem ALGO DEU ERRADO da rota.
        await page.waitForTimeout(2_400);
        const estado = await page.evaluate(() => ({
          texto: (document.body?.innerText || '').trim(),
          interativos: document.querySelectorAll('button, a, input, select, textarea').length,
          altura: document.documentElement.scrollHeight,
        }));
        const ms = Date.now() - comeco;
        resultados.push({ rota, ms, texto: estado.texto.length, url: page.url() });
        if (page.url().includes('undefined')) problemas.push(`${rota}: URL com undefined ${page.url()}`);
        if (/ALGO DEU ERRADO/i.test(estado.texto)) problemas.push(`${rota}: tela ALGO DEU ERRADO`);
        if (estado.texto.length < 12 && estado.interativos === 0) problemas.push(`${rota}: tela vazia, texto=${estado.texto.length}, interativos=0`);
        if (ms > 20_000) problemas.push(`${rota}: demorou ${ms}ms`);
        const graves = registro.falhasRede.slice(falhasAntes).filter((f) =>
          /(^| )(5\d\d) /.test(f) || /\.js(\?| |$).*404|404 .*\.js/.test(f),
        );
        for (const grave of graves) problemas.push(`${rota}: rede grave ${grave}`);
        for (const erroJs of registro.errosPagina.slice(errosAntes)) {
          if (!/ResizeObserver loop/.test(erroJs)) problemas.push(`${rota}: erro JS ${erroJs.slice(0, 200)}`);
        }
      } catch (erro) {
        problemas.push(`${rota}: ${String((erro as Error)?.message || erro).slice(0, 300)}`);
      }
    }

    await testInfo.attach(`varredura-${inicio + 1}-${inicio + lote.length}.json`, {
      body: JSON.stringify({ projeto: testInfo.project.name, resultados, problemas }, null, 2),
      contentType: 'application/json',
    });
    const lentas = resultados.filter((r) => r.ms > 8_000);
    if (lentas.length) testInfo.annotations.push({ type: 'lentas', description: lentas.map((r) => `${r.rota} ${r.ms}ms`).join(', ') });
    expect(problemas, problemas.join('\n')).toEqual([]);
  });
}
