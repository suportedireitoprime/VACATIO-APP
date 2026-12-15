import { test, expect, esperarTela, irPara } from './fixtures';

test('Aulas abre vitrines, favoritos, áreas e player do art. 3º do Código Civil', async ({ page }) => {
  await irPara(page, '/aulas');
  await esperarTela(page);

  await expect(page.getByRole('heading', { name: 'Aulas', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Recentes', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Áreas', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Direito Penal Código Penal 3 aulas prontas/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Direito Constitucional .* Em breve/ })).toBeVisible();
  await expect(page.getByRole('button', { name: /Em alta/ })).toBeVisible();
  const carrossel = page.getByTestId('aulas-carrossel');
  await expect(carrossel).toHaveCSS('overflow-x', 'auto');
  const rolagem = await carrossel.evaluate(async (el) => {
    const quadros: number[] = [];
    let ultimo = performance.now();
    const medir = () => {
      const agora = performance.now();
      quadros.push(agora - ultimo);
      ultimo = agora;
    };
    el.addEventListener('scroll', medir, { passive: true });
    el.scrollTo({ left: el.scrollWidth, behavior: 'smooth' });
    await new Promise((r) => setTimeout(r, 700));
    el.removeEventListener('scroll', medir);
    const ordenados = [...quadros].sort((a, b) => a - b);
    return {
      esquerda: el.scrollLeft,
      larguraRolavel: el.scrollWidth - el.clientWidth,
      quadroMediano: ordenados[Math.floor(ordenados.length / 2)] ?? 0,
      quadros: quadros.length,
    };
  });
  expect(rolagem.larguraRolavel).toBeGreaterThan(0);
  expect(rolagem.esquerda).toBeGreaterThan(0);
  expect(rolagem.quadros).toBeGreaterThan(2);
  expect(rolagem.quadroMediano).toBeLessThan(100);
  await expect(page.getByRole('button', { name: /Novidades/ })).toBeVisible();
  await page.getByRole('button', { name: /Novidades/ }).click();
  await expect(page.getByRole('heading', { name: 'Novidades', exact: true })).toBeVisible();
  await expect(page.getByText('Novo', { exact: true }).first()).toBeVisible();
  await page.getByRole('button', { name: /Em alta/ }).click();
  await expect(page.getByRole('heading', { name: 'Em alta', exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Favoritar Extraterritorialidade', exact: true }).click();
  await page.getByRole('button', { name: /Favoritos/ }).click();
  await expect(page.getByRole('heading', { name: 'Favoritos', exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: /Extraterritorialidade/ }).first()).toBeVisible();
  await page.reload({ waitUntil: 'domcontentloaded' });
  await esperarTela(page);
  await page.getByRole('button', { name: /Favoritos/ }).click();
  await expect(page.getByRole('button', { name: /Extraterritorialidade/ }).first()).toBeVisible();

  await page.getByRole('button', { name: /Direito Civil Código Civil 3 aulas prontas/ }).click();
  await esperarTela(page);
  await expect(page.getByRole('heading', { name: 'Direito Civil', exact: true })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Em breve nesta área' })).toBeVisible();

  await page.locator('button').filter({ hasText: 'Incapacidade absoluta' }).first().click();
  const player = page.getByRole('dialog', { name: /Aula CC · ART\. 3º/ });
  await expect(player).toBeVisible();
  const frame = page.frameLocator('iframe[title*="ART. 3º"]');
  await expect(frame.locator('#codeLabel')).toHaveText('CC · ART. 3º', { timeout: 20000 });
  await expect(frame.locator('#lessonAudio')).toHaveAttribute('src', /(r2\.dev|media\/cc3)\/.*audio-\d+\.mp3/);
  await page.getByRole('button', { name: /Iniciar aula/ }).click();

  // Capítulos alterna abrir e fechar, e fecha clicando fora.
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).toHaveClass(/open/);
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).not.toHaveClass(/open/);
  await frame.locator('#chaptersBtn').click();
  await expect(frame.locator('#chaptersSheet')).toHaveClass(/open/);
  await frame.locator('#board').click({ position: { x: 30, y: 120 } });
  await expect(frame.locator('#chaptersSheet')).not.toHaveClass(/open/);

  // Pausada, arrastar a lousa move video e imagem junto, sem dar play,
  // mostra Voltar pra aula; clicar realinha e some.
  await frame.locator('#playBtn').click();
  const board = frame.locator('#board');
  const caixa = await board.boundingBox();
  const midia = frame.locator('.blk-covervid');
  const midiaAntes = await midia.boundingBox();
  if (caixa) {
    await page.mouse.move(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
    await page.mouse.down();
    await page.mouse.move(caixa.x + caixa.width / 2 - 120, caixa.y + caixa.height / 2 - 60, { steps: 8 });
    await page.mouse.up();
  }
  const midiaDepois = await midia.boundingBox();
  if (midiaAntes && midiaDepois) {
    expect(Math.abs(midiaDepois.x - (midiaAntes.x - 120))).toBeLessThan(3);
    expect(Math.abs(midiaDepois.y - (midiaAntes.y - 60))).toBeLessThan(3);
  }
  await expect(frame.locator('#voltarAula')).toHaveClass(/show/);
  await frame.locator('#voltarAula').click();
  await expect(frame.locator('#voltarAula')).not.toHaveClass(/show/);

  await frame.locator('#backBtn').click();
  await expect(player).toHaveCount(0);
});
