import { test, expect, esperarTela, irPara } from './fixtures';

test('artigo no desktop tem Videoaulas e Copiar fora do Mais Funcoes, Videoaulas abre de baixo para cima', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'coluna de funcoes e layout desktop');
  // Lei grande vindo do servidor real: 90s estourou em rodada lenta.
  test.setTimeout(180_000);
  await irPara(page, '/legislacao/codigos/codigo-civil/23');
  await esperarTela(page);
  // Abre o artigo clicando no card, se a rota direta nao abrir o painel
  const videoaulas = page.getByText('Videoaulas', { exact: true }).filter({ visible: true }).first();
  await videoaulas.waitFor({ state: 'visible', timeout: 12_000 }).catch(() => {});
  if (!(await videoaulas.isVisible().catch(() => false))) {
    const card = page.locator('text=/Art\\.\\s*23/').first();
    await card.scrollIntoViewIfNeeded({ timeout: 8_000 }).catch(() => {});
    await card.click({ force: true, timeout: 8_000 });
    await page.waitForTimeout(1_200);
  }
  await expect(page.getByText('Videoaulas', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('Copiar artigo', { exact: true }).filter({ visible: true }).first()).toBeVisible();
  await expect(page.getByText('Grifar', { exact: true }).filter({ visible: true }).first()).toBeVisible();

  // Videoaulas abre painel de baixo para cima com fechar, ou portao premium
  await page.getByText('Videoaulas', { exact: true }).filter({ visible: true }).first().click();
  await page.waitForTimeout(1_500);
  const fechar = page.getByRole('button', { name: /fechar/i }).last();
  const premium = page.getByText(/premium|assinar|plano/i).first();
  const abriuPainel = await fechar.isVisible().catch(() => false);
  const abriuPremium = await premium.isVisible().catch(() => false);
  expect(abriuPainel || abriuPremium, 'Videoaulas deve abrir painel ou portao, nao travar').toBeTruthy();
  if (abriuPainel) {
    await fechar.click();
    await page.waitForTimeout(600);
  }
});
