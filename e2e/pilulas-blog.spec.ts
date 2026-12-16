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

test('Pílulas mostra Favoritos e Recentes como ícones e abre gaveta lateral direita', async ({ page }) => {
  await page.addInitScript(() => {
    try {
      localStorage.setItem('pilulas_favoritos_v1', '[]');
      localStorage.setItem('pilulas_recentes_v1', JSON.stringify([{
        pilula_id: 'cc:1', lei_id: 'cc', lei_nome: 'Código Civil', artigo_numero: '1',
        artigo_rotulo: 'Art. 1º', titulo: 'Capacidade', cor: '#3B82F6',
        duracao: '2 min', audio_url: null, ultimo_acesso_em: '2026-12-16T18:00:00.000Z',
      }]));
    } catch { /* quadro sem armazenamento */ }
  });
  await irPara(page, '/pilulas');
  await esperarTela(page);

  // Sem card solto dentro do painel: o item só aparece na gaveta.
  await expect(page.getByRole('button', { name: /Ouvir Art\. 1º, Capacidade/ })).toHaveCount(0);
  await page.getByRole('button', { name: /^Recentes, 1 pílula$/ }).click();

  const gaveta = page.getByRole('dialog', { name: 'Recentes das Pílulas' });
  await expect(gaveta).toBeVisible();
  await expect(gaveta.getByRole('heading', { name: 'Recentes', exact: true })).toBeVisible();
  await expect(gaveta.getByRole('button', { name: /Ouvir Art\. 1º, Capacidade, Código Civil/ })).toBeVisible();

  await gaveta.getByRole('button', { name: 'Adicionar aos favoritos' }).click();
  await expect(gaveta.getByRole('tab', { name: /Favoritos/ })).toContainText('1');
  await gaveta.getByRole('button', { name: 'Fechar', exact: true }).click();
  await expect(gaveta).toBeHidden();
  await expect(page.getByRole('button', { name: /^Favoritos, 1 pílula$/ })).toBeVisible();
});
