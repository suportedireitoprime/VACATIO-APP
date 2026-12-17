import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const bottomNav = readFileSync(
  'src/components/vademecum/BottomNav.tsx',
  'utf8',
);
const ferramentas = readFileSync(
  'src/pages/Ferramentas.tsx',
  'utf8',
);
const professor = readFileSync(
  'src/components/desktop/ProfessorOverlay.tsx',
  'utf8',
);

describe('rodapé mobile', () => {
  it('Professor fica no lugar de Pílulas, entre Biblioteca e Chat', () => {
    const biblioteca = bottomNav.indexOf('data-track-destino="biblioteca"');
    const professorBtn = bottomNav.indexOf('data-track-destino="professor"');
    const chat = bottomNav.indexOf('data-track-destino="chat"');
    expect(biblioteca).toBeGreaterThan(-1);
    expect(professorBtn).toBeGreaterThan(biblioteca);
    expect(chat).toBeGreaterThan(professorBtn);
    expect(bottomNav).not.toContain('data-track-destino="pilulas"');
    expect(bottomNav).toContain('setProfessorOpen(true)');
  });

  it('Pílulas continua acessível em Ferramentas', () => {
    expect(ferramentas).toContain("id: 'pilulas'");
    expect(ferramentas).toContain("route: '/pilulas'");
  });

  it('tela do Professor abre também no mobile', () => {
    expect(professor).not.toContain('hidden items-center');
    expect(professor).toContain('max-h-[92dvh]');
  });
});
