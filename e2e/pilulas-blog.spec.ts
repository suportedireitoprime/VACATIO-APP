import { test, expect, esperarTela, irPara } from './fixtures';

test('Pílulas abre áreas, art. 5º disponível e Cornell abaixo do player', async ({ page }) => {
  await irPara(page, '/pilulas');
  await esperarTela(page);
  await expect(page.getByRole('heading', { name: 'Pílulas' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Direito Penal' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Direito Civil' })).toBeVisible();
  await expect(page.getByText('Art. 5º · Territorialidade')).toBeVisible();
  await expect(page.getByText('Em breve').first()).toBeVisible();
  await expect(page.getByRole('button', { name: 'Ouvir pílula' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'O artigo 5º em tabela' })).toBeVisible();
  await expect(page.locator('audio')).toHaveAttribute('src', /r2\.dev\/pilulas\/codigo-penal\/artigo-5\.mp3/);
});

test('Blog abre em História das Leis e troca Todos por Não lidos', async ({ page }) => {
  await irPara(page, '/blog');
  await esperarTela(page);
  await expect(page.getByRole('button', { name: /^Não lidos \(\d+\)$/ })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Todos', exact: true })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'História das Leis' })).toBeVisible();
  await page.getByRole('button', { name: /^Não lidos \(\d+\)$/ }).click();
  await expect(page.getByRole('heading', { name: 'Artigos não lidos' })).toBeVisible();
});
