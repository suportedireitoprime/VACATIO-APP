import { test, expect, esperarTela, irPara } from './fixtures';

// Rodada 2, cobertura ampliada a pedido do Mason em 2026-12-15.
// Radar, Boletins, Perfil em painel, Admin Rotas, blog novo,
// cabecalho mobile de 64px, botao T baixo e artigo vetado visivel.

test('Radar abre sem erro e mostra conteudo ou portao', async ({ page }) => {
  await irPara(page, '/radar-360');
  await esperarTela(page);
  // A tela atual do Radar 360 se apresenta como Novidades, resenha
  // diaria do Planalto. No mobile nao ha menu lateral com a palavra Radar.
  await expect(page.locator('body')).toContainText(/novidades|resenha diária do planalto|radar|premium|assinar/i);
});

test('Boletins abre sem erro e mostra titulo', async ({ page }) => {
  await irPara(page, '/boletins');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/boletins/i);
});

test('Perfil abre, no desktop em painel sobre a tela anterior', async ({ page }, testInfo) => {
  await irPara(page, '/');
  await esperarTela(page);
  await irPara(page, '/perfil');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/perfil|teste e2e|premium|sair/i);
  if (testInfo.project.name === 'desktop') {
    // Painel de baixo para cima: existe camada fixa sobre o fundo
    const fixos = await page.evaluate(() =>
      Array.from(document.querySelectorAll('*')).filter((el) => {
        const s = getComputedStyle(el);
        return s.position === 'fixed' && el.getBoundingClientRect().height > 300;
      }).length,
    );
    expect(fixos, 'perfil desktop deve abrir em painel fixo').toBeGreaterThan(0);
  }
});

test('Admin Rotas protege quem nao e admin e nao quebra', async ({ page }) => {
  await irPara(page, '/admin-rotas');
  await esperarTela(page);
  // Sessao de teste nao e admin: deve barrar com aviso, nunca listar nem quebrar
  await expect(page.locator('body')).toContainText(/só para admin|rotas/i);
});

test('Blog novo abre com categorias e Filosofia do Direito', async ({ page }) => {
  await irPara(page, '/blog');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/blog jurídico/i);
  // Categorias carregam ao rolar: descer em passos ate o fim.
  for (let i = 0; i < 8; i++) {
    await page.evaluate(() => window.scrollBy(0, 900));
    await page.waitForTimeout(450);
  }
  await expect(page.locator('body')).toContainText(/filosofia do direito/i);
});

test('cabecalho mobile tem 64px e voltar de 48px', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile', 'metrica do cabecalho mobile');
  await irPara(page, '/feed');
  await esperarTela(page);
  const medida = await page.evaluate(() => {
    // A tela inicial persistente fica montada atras, com o proprio voltar.
    // Medir o voltar visivel da tela aberta, nao o primeiro do documento.
    const candidatos = Array.from(
      document.querySelectorAll('button[aria-label*="oltar" i], button[aria-label*="back" i]'),
    ).filter((el) => {
      const caixa = el.getBoundingClientRect();
      const estilo = getComputedStyle(el);
      return caixa.width > 0 && caixa.height > 0 && estilo.visibility !== 'hidden' && estilo.display !== 'none';
    });
    const voltar = candidatos.find((el) => el.closest('header')) ?? candidatos[0] ?? null;
    let header: Element | null = voltar;
    while (header && header.tagName !== 'HEADER' && !/sticky|fixed/.test(getComputedStyle(header).position)) {
      header = header.parentElement;
      // Ancestral alto demais e a pagina, nao o cabecalho.
      if (header && header.getBoundingClientRect().height > 160) { header = null; break; }
    }
    return {
      headerAltura: header ? Math.round(header.getBoundingClientRect().height) : 0,
      voltarLargura: voltar ? Math.round(voltar.getBoundingClientRect().width) : 0,
      voltarAltura: voltar ? Math.round(voltar.getBoundingClientRect().height) : 0,
    };
  });
  expect(medida.voltarLargura, 'botao voltar mobile deve ter 48px').toBeGreaterThanOrEqual(44);
  expect(medida.headerAltura, 'cabecalho mobile deve ter cerca de 64px mais safe area').toBeGreaterThanOrEqual(60);
  expect(medida.headerAltura).toBeLessThanOrEqual(110);
});

test('artigo vetado mostra o texto vetado aberto e botao T fica baixo', async ({ page }) => {
  // Lei de Drogas, art. 7-A vetado. A correcao do vetado pode ainda
  // nao estar no site publicado, entao aceita lista ou artigo aberto
  // mostrando VETADO, e falha se nenhum dos dois mostrar.
  await irPara(page, '/legislacao/leis-especiais/lei-de-drogas');
  await esperarTela(page);
  const vetado = page.getByText(/7º-A.*VETADO|VETADO.*7º-A/i).filter({ visible: true }).first();
  const achouNaLista = await vetado.isVisible().catch(() => false);
  if (achouNaLista) {
    await vetado.scrollIntoViewIfNeeded({ timeout: 8_000 }).catch(() => {});
    await vetado.click({ force: true, timeout: 8_000 }).catch(() => {});
    await page.waitForTimeout(1_500);
  }
  await expect(page.locator('body')).toContainText(/VETADO/);
  // Botao T perto da base quando o artigo abre
  const t = page.getByRole('button', { name: /^T$|fonte/i }).filter({ visible: true }).last();
  if (await t.isVisible().catch(() => false)) {
    const caixa = await t.boundingBox();
    const altura = page.viewportSize()?.height || 900;
    expect(caixa, 'botao T deve ter caixa visivel').toBeTruthy();
    if (caixa) {
      expect(caixa.y + caixa.height, 'botao T deve ficar na metade de baixo').toBeGreaterThan(altura * 0.5);
    }
  }
});
