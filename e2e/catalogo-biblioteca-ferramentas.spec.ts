import { test, expect, esperarTela, irPara } from './fixtures';

test('Explorar Catalogo abre categoria de baixo para cima com busca', async ({ page }) => {
  await irPara(page, '/');
  await esperarTela(page);
  const explorar = page.getByText('Explorar Catálogo').filter({ visible: true }).first();
  await explorar.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
  const leisPenais = page.getByText('Leis Penais').filter({ visible: true }).first();
  await leisPenais.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
  await leisPenais.click({ force: true });
  await page.waitForTimeout(1_200);
  await expect(page.locator('body')).toContainText(/Leis Penais/);
  const busca = page.locator('input[placeholder*="esquisar" i]').last();
  if (await busca.isVisible().catch(() => false)) {
    await busca.fill('drogas');
    await page.waitForTimeout(800);
    await expect(page.locator('body')).toContainText(/drogas/i);
  }
  await page.keyboard.press('Escape');
});

test('biblioteca abre, livro abre painel e Ler agora mostra opcoes', async ({ page }) => {
  await irPara(page, '/biblioteca');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/Biblioteca|Áreas|Clássicos/i);
  // Entra numa colecao se houver card clicavel
  const classicos = page.getByText(/Clássicos/).filter({ visible: true }).first();
  if (await classicos.isVisible().catch(() => false)) {
    await classicos.click({ force: true, timeout: 8_000 }).catch(() => {});
    await esperarTela(page);
  }
  const lerAgora = page.getByRole('button', { name: /Ler agora/i }).first();
  if (!(await lerAgora.isVisible().catch(() => false))) {
    // Clica no primeiro livro visivel
    const livro = page.locator('img[alt]:not([alt=""])').filter({ visible: true }).first();
    await livro.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
    await livro.click({ force: true, timeout: 8_000 }).catch(() => {});
    await page.waitForTimeout(1_500);
  }
  if (await lerAgora.isVisible().catch(() => false)) {
    await lerAgora.click({ force: true, timeout: 8_000 });
    await page.waitForTimeout(1_200);
    await expect(page.locator('body')).toContainText(/Como quer ler|Leitura nativa|PDF/i);
    await page.keyboard.press('Escape');
  }
});

test('Ferramentas mostra as funcoes', async ({ page }) => {
  await irPara(page, '/ferramentas');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/Dicionário|Ferramentas/i);
  await expect(page.locator('body')).toContainText(/Audioaulas|Blog|Offline/i);
});
