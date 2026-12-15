import { test, expect, esperarTela, irPara } from './fixtures';

// Cliques e pesquisas seguros nas telas principais, desktop e mobile.
// Nao clica em sair, excluir, pagar, assinar, enviar, publicar, salvar,
// baixar, compartilhar ou ativar notificacao. O objetivo e achar erro,
// travamento, tela vazia e demora, sem mexer em dado de pessoa.
const TELAS = [
  '/',
  '/legislacao/codigos',
  '/legislacao/estatutos',
  '/biblioteca',
  '/blog',
  '/feed',
  '/radar-360',
  '/boletins',
  '/ferramentas',
  '/jurisprudencia',
  '/aprender',
  '/praticar',
  '/audioaulas',
  '/audio-leis',
  '/resumos-juridicos',
  '/tematica-juridica',
  '/anotacoes',
  '/perfil',
  '/configuracoes',
  '/planos',
  '/chat-juridico',
  '/noticias',
  '/novidades',
  '/estudos',
  '/modo-offline',
];

const PROIBIDO = /sair|excluir|apagar|remover|pagar|comprar|assinar|assinatura|enviar|publicar|salvar|baixar|download|compartilhar|ativar|notifica|google|login|entrar|cadastrar|concluir|favorit|grifar|copiar|narrar|ouvir|play|reproduzir|microfone|gravar|camera|foto/i;

for (const tela of TELAS) {
  test(`interacoes seguras e pesquisa em ${tela}`, async ({ page }, testInfo) => {
    test.setTimeout(150_000);
    const comeco = Date.now();
    await irPara(page, tela);
    await esperarTela(page);
    const aberturaMs = Date.now() - comeco;
    expect(aberturaMs, `${tela} demorou ${aberturaMs}ms para abrir`).toBeLessThan(25_000);
    await expect(page.locator('body')).not.toContainText(/ALGO DEU ERRADO/i);

    // Pesquisa em todo campo de busca visivel, sem enviar formulario.
    const buscas = page.locator('input[type="search"], input[placeholder*="Pesquis" i], input[placeholder*="Buscar" i], input[placeholder*="Digite" i]').filter({ visible: true });
    const totalBuscas = Math.min(await buscas.count(), 3);
    for (let i = 0; i < totalBuscas; i++) {
      const campo = buscas.nth(i);
      await campo.click({ timeout: 3_000 }).catch(() => {});
      await campo.fill('direito', { timeout: 3_000 }).catch(() => {});
      await page.waitForTimeout(650);
      await expect(page.locator('body')).not.toContainText(/ALGO DEU ERRADO/i);
      await campo.fill('', { timeout: 3_000 }).catch(() => {});
      await page.keyboard.press('Escape').catch(() => {});
      await page.waitForTimeout(250);
    }

    // Rola a tela inteira em passos, como pessoa procurando conteudo.
    await page.evaluate(async () => {
      const altura = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight);
      for (let y = 0; y < Math.min(altura, 9000); y += 700) {
        window.scrollTo(0, y);
        await new Promise((r) => setTimeout(r, 90));
      }
      window.scrollTo(0, 0);
    });
    await page.waitForTimeout(500);

    // Clica em abas, filtros, categorias e links internos seguros.
    // Depois de cada clique volta para a tela original.
    const candidatos = await page.evaluate((proibidoFonte) => {
      const proibido = new RegExp(proibidoFonte, 'i');
      const vistos = new Set<string>();
      const lista: Array<{ texto: string; href: string }> = [];
      for (const el of Array.from(document.querySelectorAll('button, a, [role="tab"]'))) {
        const caixa = el.getBoundingClientRect();
        const estilo = getComputedStyle(el);
        const texto = (el.textContent || el.getAttribute('aria-label') || '').trim().replace(/\s+/g, ' ').slice(0, 80);
        const href = el instanceof HTMLAnchorElement ? el.href : '';
        if (!texto || proibido.test(texto) || vistos.has(texto)) continue;
        if (caixa.width < 24 || caixa.height < 20 || estilo.visibility === 'hidden' || estilo.display === 'none') continue;
        if (href && !href.startsWith(location.origin)) continue;
        vistos.add(texto);
        lista.push({ texto, href });
        if (lista.length >= 14) break;
      }
      return lista;
    }, PROIBIDO.source);

    const clicados: string[] = [];
    for (const candidato of candidatos) {
      const alvo = page.getByText(candidato.texto, { exact: false }).filter({ visible: true }).first();
      if (!(await alvo.isVisible().catch(() => false))) continue;
      // getByText pode casar outro elemento com texto parecido:
      // conferir o texto real do alvo antes de clicar.
      const textoReal = ((await alvo.innerText().catch(() => '')) || '').trim();
      if (!textoReal || PROIBIDO.test(textoReal)) continue;
      await alvo.scrollIntoViewIfNeeded({ timeout: 2_500 }).catch(() => {});
      const antes = page.url();
      const cliqueComeco = Date.now();
      const clicou = await alvo.click({ timeout: 3_500 }).then(() => true).catch(() => false);
      if (!clicou) continue;
      clicados.push(candidato.texto);
      await page.waitForTimeout(750);
      expect(Date.now() - cliqueComeco, `clique ${candidato.texto} em ${tela} travou`).toBeLessThan(12_000);
      await expect(page.locator('body')).not.toContainText(/ALGO DEU ERRADO/i);
      expect(page.url()).not.toContain('undefined');
      await page.keyboard.press('Escape').catch(() => {});
      if (page.url() !== antes) {
        await irPara(page, tela);
        await page.waitForTimeout(900);
      }
    }

    await testInfo.attach('interacoes.json', {
      body: JSON.stringify({ tela, projeto: testInfo.project.name, aberturaMs, buscas: totalBuscas, clicados }, null, 2),
      contentType: 'application/json',
    });
  });
}
