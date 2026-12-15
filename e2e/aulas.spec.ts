import { test, expect, esperarTela, irPara } from './fixtures';

test('Aulas abre recentes, áreas e player do art. 3º do Código Civil', async ({ page }) => {
  await irPara(page, '/aulas');
  await esperarTela(page);

  await expect(page.getByRole('heading', { name: 'Aulas', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recentes', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Áreas', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Direito Penal Código Penal 2 aulas prontas/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Direito Constitucional .* Em breve/ })).toBeVisible();

  await page.getByRole('button', { name: /Direito Civil Código Civil 3 aulas prontas/ }).click();
  await esperarTela(page);
  await expect(page.getByRole('heading', { name: 'Direito Civil', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Em breve nesta área' })).toBeVisible();

  await page.getByRole('button', { name: /Art\. 3º · Incapacidade absoluta/ }).click();
  const player = page.getByRole('dialog', { name: /Aula CC · ART\. 3º/ });
  await expect(player).toBeVisible();
  const frame = page.frameLocator('iframe[title*="ART. 3º"]');
  await expect(frame.locator('#codeLabel')).toHaveText('CC · ART. 3º', { timeout: 20000 });
  await expect(frame.locator('#lessonAudio')).toHaveAttribute('src', /media\/cc3\/audio-\d+\.mp3/);

  // Capítulos alterna abrir e fechar, e fecha clicando fora.
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).toHaveClass(/open/);
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).not.toHaveClass(/open/);
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).toHaveClass(/open/);
  await frame.locator('#board').click({ position: { x: 30, y: 30 } });
  await expect(frame.locator('#chaptersSheet')).not.toHaveClass(/open/);

  await frame.locator('#backBtn').click();
  await expect(player).toHaveCount(0);
});
