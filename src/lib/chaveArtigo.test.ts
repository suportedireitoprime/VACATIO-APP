import { describe, expect, it } from 'vitest';
import {
  chaveArtigoCanonica,
  variantesChaveArtigo,
  mesmaChaveArtigo,
  preferirLinhaCanonica,
  tabelaQuestoesCanonica,
  variantesTabelaLei,
} from './chaveArtigo';

describe('chaveArtigoCanonica', () => {
  it.each([
    ['1', '1º'],
    ['1º', '1º'],
    ['9º', '9º'],
    [' 3 ', '3º'],
    ['Art. 3º', '3º'],
    ['artigo 5', '5º'],
    ['10', '10'],
    ['10º', '10'],
    ['121', '121'],
    ['121-A', '121-A'],
    ['121 A', '121-A'],
    ['121a', '121-A'],
    ['1º-A', '1º-A'],
    ['1000', '1000'],
    ['1.000', '1000'],
    ['1001', '1001'],
    ['1.001', '1001'],
    ['2.046', '2046'],
    [3, '3º'],
    [1000, '1000'],
  ])('%s vira %s', (entrada, esperado) => {
    expect(chaveArtigoCanonica(entrada as any)).toBe(esperado);
  });

  it('vazio continua vazio', () => {
    expect(chaveArtigoCanonica('')).toBe('');
    expect(chaveArtigoCanonica(null)).toBe('');
    expect(chaveArtigoCanonica(undefined)).toBe('');
  });
});

describe('variantesChaveArtigo', () => {
  it('artigo 3 acha gravado com e sem ordinal', () => {
    const v = variantesChaveArtigo('3º');
    expect(v[0]).toBe('3º');
    expect(v).toContain('3');
  });

  it('artigo mil acha gravado com e sem ponto', () => {
    expect(variantesChaveArtigo('1.000')).toContain('1000');
    expect(variantesChaveArtigo('1000')).toContain('1.000');
    expect(variantesChaveArtigo('1001')).toContain('1.001');
  });

  it('artigo com letra acha as grafias antigas', () => {
    const v = variantesChaveArtigo('121-A');
    expect(v).toContain('121 A');
    expect(v).toContain('121A');
  });

  it('mesma chave em grafias diferentes', () => {
    expect(mesmaChaveArtigo('3', '3º')).toBe(true);
    expect(mesmaChaveArtigo('1.000', '1000')).toBe(true);
    expect(mesmaChaveArtigo('121 A', '121-A')).toBe(true);
    expect(mesmaChaveArtigo('121', '121-A')).toBe(false);
    expect(mesmaChaveArtigo('1000', '1001')).toBe(false);
  });

  it('prefere a linha canônica entre variantes', () => {
    const linhas = [
      { numero_artigo: '3', conteudo: 'antigo' },
      { numero_artigo: '3º', conteudo: 'canônico' },
    ];
    expect(preferirLinhaCanonica(linhas, '3')?.conteudo).toBe('canônico');
    expect(preferirLinhaCanonica([linhas[0]], '3º')?.conteudo).toBe('antigo');
  });
});

describe('tabela de questões', () => {
  it('escrita no nome por extenso, leitura aceita código e nome', () => {
    expect(tabelaQuestoesCanonica('CP_CODIGO_PENAL', 'Código Penal')).toBe('Código Penal');
    expect(variantesTabelaLei('CP_CODIGO_PENAL', 'Código Penal')).toEqual([
      'Código Penal',
      'CP_CODIGO_PENAL',
    ]);
    expect(tabelaQuestoesCanonica('CP_CODIGO_PENAL', '')).toBe('CP_CODIGO_PENAL');
  });
});
