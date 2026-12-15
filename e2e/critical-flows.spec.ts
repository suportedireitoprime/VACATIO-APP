import { test, expect, esperarTela, irPara } from './fixtures';

// Fluxos criticos com a mesma sessao simulada da suite, sem conta real.
// Landing, login e 404 limpam a sessao antes de abrir.
async function semSessao(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    localStorage.removeItem('sb-vacatio-auth-token');
    localStorage.removeItem('sb-api-auth-token');
  });
}

test.describe('Fluxos criticos', () => {
  test('Landing carrega sem erro de JavaScript', async ({ page }) => {
    await semSessao(page);
    await irPara(page, '/landing');
    await esperarTela(page);
    await expect(page.locator('body')).toContainText(/Vacatio|Vade Mecum/i);
  });

  test('Tela de login abre e mostra campos', async ({ page }) => {
    await semSessao(page);
    await irPara(page, '/auth');
    await esperarTela(page);
    await expect(
      page.getByText(/Continuar com o Google|Entrar/i).first(),
    ).toBeVisible({ timeout: 15_000 });
    await expect(page.locator('body')).toContainText(/Google|Entrar|Cadastrar/i);
  });

  test('Pagina de assinatura renderiza os planos', async ({ page }) => {
    await irPara(page, '/assinatura');
    await esperarTela(page);
    await expect(page.locator('body')).toContainText(/premium|plano|assinar/i, { timeout: 20_000 });
  });

  test('Chat juridico abre pela rota antiga do assistente', async ({ page }) => {
    await irPara(page, '/assistente');
    await esperarTela(page);
    await expect(page).toHaveURL(/chat-juridico/);
    await expect(page.locator('body')).toContainText(/Chat|Nova conversa|Pergunte|Assistente|histórico/i);
  });

  test('404 renderiza NotFound', async ({ page }) => {
    await semSessao(page);
    await irPara(page, '/rota-que-nao-existe-xyz');
    await esperarTela(page);
    await expect(page.getByText(/não encontrad|404/i).first()).toBeVisible({ timeout: 15_000 });
  });
});
