import { test, expect, esperarTela, irPara } from './fixtures';

test('Pílulas abre categorias, títulos e player do art. 5º com Cornell', async ({ page }) => {
  await irPara(page, '/pilulas');
  await esperarTela(page);

  await expect(page.getByRole('heading', { name: 'Pílulas', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Em alta', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Códigos', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Estatutos', exact: true })).toBeVisible();

  // Card da categoria Codigos, nao o card Em alta do art. 5o, que abre
  // o player direto e intercepta o clique seguinte na lista.
  const codigoPenal = page.getByRole('button', { name: /^Código Penal Decreto-Lei nº 2\.848\/1940/ });
  await expect(codigoPenal).toBeVisible();
  await codigoPenal.click();
  await esperarTela(page);

  await expect(page.getByRole('heading', { name: 'Títulos', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /^Título I Da aplicação da lei/ })).toBeVisible();
  const artigoQuinto = page.getByRole('button', { name: /Art\. 5º · Territorialidade/ });
  await expect(artigoQuinto).toBeVisible();
  await artigoQuinto.click();

  const player = page.getByRole('dialog', { name: 'Pílula do artigo 5º do Código Penal' });
  await expect(player).toBeVisible();
  await expect(player.getByRole('heading', { name: 'Artigo 5º do Código Penal' })).toBeVisible();
  await expect(player.getByRole('button', { name: 'Ouvir pílula' })).toBeVisible();
  await expect(player.getByRole('heading', { name: 'O artigo 5º em tabela' })).toBeVisible();
  await expect(player.locator('audio')).toHaveAttribute(
    'src',
    /(?:r2\.dev\/pilulas\/codigo-penal\/artigo-5\.mp3|pilulas\/codigo-penal\/artigo-5\.mp3)$/,
  );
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
