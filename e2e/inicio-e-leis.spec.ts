import { test, expect, esperarTela, irPara } from './fixtures';

test('inicio abre logado, sem undefined e sem tela de erro', async ({ page }) => {
  await irPara(page, '/');
  await esperarTela(page);
  await expect(page).not.toHaveURL(/undefined|\/auth|\/landing/);
  await expect(page.locator('body')).toContainText(/Vade Mecum|Leis|Explorar/i);
});

test('leis Em alta abrem na rota certa, sem undefined', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'carrossel Em alta conferido no desktop');
  await irPara(page, '/');
  await esperarTela(page);
  const cf = page.getByText('CF/88', { exact: true }).filter({ visible: true }).first();
  await cf.scrollIntoViewIfNeeded({ timeout: 5_000 }).catch(() => {});
  await cf.click({ force: true });
  await page.waitForURL(/\/legislacao\//, { timeout: 20_000 });
  expect(page.url()).not.toContain('undefined');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/Art\.?\s*1/i);
});

test('lei abre com capitulos, faixa de artigos e busca flutuante ao rolar, e repete em outra lei', async ({ page }, testInfo) => {
  // Duas leis grandes em sequencia, do servidor real.
  test.setTimeout(240_000);
  const leis = [
    '/legislacao/codigos/codigo-civil',
    '/legislacao/constituicao',
  ];
  for (const rota of leis) {
    await irPara(page, rota);
    await esperarTela(page);
    await expect(page.locator('body')).toContainText(/Art\.?\s*1/i);
    if (testInfo.project.name === 'desktop') {
      // Capitulos com faixa de artigos em vermelho, ex. Art. 1 a 10
      await expect(page.locator('body')).toContainText(/Art\.\s*\d+\s*a\s*\d+/);
    }
    // Rola bastante e a busca flutuante e o voltar ao topo aparecem
    await page.evaluate(() => window.scrollTo(0, 1600));
    await page.waitForTimeout(800);
    await expect(page.getByLabel('Voltar ao topo')).toBeVisible();
    const busca = page.getByLabel(/Pesquisar artigo/i).last();
    await expect(busca).toBeVisible();
    // Voltar ao topo funciona
    await page.getByLabel('Voltar ao topo').click();
    await page.waitForTimeout(900);
    const y = await page.evaluate(() => window.scrollY);
    expect(y).toBeLessThan(400);
  }
});

test('pesquisa por numero mostra artigos encontrados', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'resultados a direita e layout desktop');
  await irPara(page, '/legislacao/codigos/codigo-civil');
  await esperarTela(page);
  await page.evaluate(() => window.scrollTo(0, 1200));
  await page.waitForTimeout(700);
  const busca = page.getByLabel(/Pesquisar artigo/i).last();
  await busca.click({ force: true });
  await page.waitForTimeout(600);
  // Teclado numerico do painel de pesquisa
  for (const digito of ['2', '3']) {
    const tecla = page.getByRole('button', { name: digito, exact: true }).last();
    if (await tecla.isVisible().catch(() => false)) {
      await tecla.click();
    } else {
      await page.keyboard.type(digito);
    }
    await page.waitForTimeout(400);
  }
  await expect(page.locator('body')).toContainText(/Art\.?\s*23/);
});
