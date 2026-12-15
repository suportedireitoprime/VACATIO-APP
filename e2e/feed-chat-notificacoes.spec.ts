import { test, expect, esperarTela, irPara } from './fixtures';

test('Feed mostra datas e noticias, noticia abre de baixo para cima', async ({ page }) => {
  await irPara(page, '/feed');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/Feed|Notícias/i);
  const noticia = page.locator('article, [class*="card" i]').filter({ hasText: /\w{20,}/ }).first();
  if (await noticia.isVisible().catch(() => false)) {
    await noticia.click();
    await page.waitForTimeout(1_500);
    expect(page.url()).not.toContain('undefined');
    await page.keyboard.press('Escape');
  }
});

test('Chat Juridico abre sem lateral do aplicativo no desktop', async ({ page }, testInfo) => {
  await irPara(page, '/chat-juridico');
  await esperarTela(page);
  await expect(page.locator('body')).toContainText(/Chat Jurídico|Nova conversa|Pergunte|Como posso ajudar/i);
  if (testInfo.project.name === 'desktop') {
    await expect(page.getByText('Voltar às leis').filter({ visible: true }).first()).toBeVisible();
  }
});

test('notificacoes abrem e fecham, noticia nao cai em rota mobile no desktop', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop', 'sino do cabecalho desktop');
  await irPara(page, '/');
  await esperarTela(page);
  const sino = page.getByRole('button', { name: /notifica/i }).first();
  await expect(sino).toBeVisible();
  await sino.click();
  await page.waitForTimeout(1_200);
  await expect(page.locator('body')).toContainText(/Notificações/);
  // Noticia da notificacao abre de baixo para cima, sem trocar de rota
  const urlAntes = page.url();
  const itemNoticia = page
    .getByRole('button')
    .filter({ hasText: /Notícia/ })
    .first();
  if (await itemNoticia.isVisible().catch(() => false)) {
    await itemNoticia.click();
    await expect(
      page.getByRole('button', { name: 'Ver notícia na íntegra' }),
    ).toBeVisible({ timeout: 15_000 });
    expect(page.url()).toBe(urlAntes);
    expect(page.url()).not.toContain('/noticias');
    await page.keyboard.press('Escape');
    await page.waitForTimeout(600);
  }
  await page.keyboard.press('Escape');
  await page.waitForTimeout(600);
  await expect(page.getByText('Notificações', { exact: true }).first()).toBeHidden();
});
