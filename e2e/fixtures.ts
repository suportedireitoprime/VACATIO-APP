import { test as base, expect, type Page } from '@playwright/test';

// Sessao simulada de teste, sem dado pessoal e sem conta real.
// As telas do Vacatio pedem login, entao o teste entra com um usuario
// ficticio e as chamadas de autenticacao sao respondidas aqui.
// O conteudo das leis, noticias e biblioteca vem do servidor real.
export const USUARIO_TESTE = {
  id: '00000000-0000-4000-8000-000000000001',
  aud: 'authenticated',
  role: 'authenticated',
  email: 'teste-e2e@vacatio.local',
  email_confirmed_at: '2026-01-01T00:00:00.000Z',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
  user_metadata: { nome: 'Teste E2E', display_name: 'Teste E2E' },
  app_metadata: { provider: 'email' },
};

function jwtFalso() {
  const b64 = (o: unknown) =>
    Buffer.from(JSON.stringify(o)).toString('base64url');
  return [
    b64({ alg: 'HS256', typ: 'JWT' }),
    b64({
      sub: USUARIO_TESTE.id,
      aud: 'authenticated',
      role: 'authenticated',
      email: USUARIO_TESTE.email,
      exp: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
    }),
    'assinatura-de-teste',
  ].join('.');
}

const SESSAO = {
  access_token: jwtFalso(),
  token_type: 'bearer',
  expires_in: 60 * 60 * 24 * 365,
  expires_at: Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 365,
  refresh_token: 'refresh-de-teste-e2e',
  user: USUARIO_TESTE,
};

export type RegistroErros = {
  errosPagina: string[];
  errosConsole: string[];
  falhasRede: string[];
};

async function prepararPagina(page: Page, registro: RegistroErros) {
  page.on('pageerror', (erro) => {
    // Mensagem e pilha, para a falha apontar o arquivo que quebrou.
    registro.errosPagina.push(erro?.stack || String(erro?.message || erro));
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') registro.errosConsole.push(msg.text());
  });
  page.on('response', (resposta) => {
    const status = resposta.status();
    if (status >= 400) {
      registro.falhasRede.push(`${status} ${resposta.url()}`);
    }
  });
  page.on('requestfailed', (pedido) => {
    const falha = pedido.failure()?.errorText || '';
    if (!/ERR_ABORTED|ERR_BLOCKED_BY_CLIENT/.test(falha)) {
      registro.falhasRede.push(`FALHOU ${pedido.url()} ${falha}`);
    }
  });

  // Autenticacao simulada, todo o resto passa para o servidor real.
  await page.route('**/auth/v1/**', async (route) => {
    const url = route.request().url();
    if (url.includes('/user')) {
      await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(USUARIO_TESTE) });
      return;
    }
    await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(SESSAO) });
  });

  await page.addInitScript(
    ({ sessao, userId }) => {
      // Este script roda em todo quadro da pagina, inclusive quadros
      // isolados de terceiros, onde ler localStorage lanca SecurityError.
      // Sem protecao, o erro do proprio teste reprova a tela, como
      // aconteceu no chat juridico.
      try {
        if (!/^https?:$/.test(window.location.protocol)) return;
        const bruto = JSON.stringify(sessao);
        // Chaves padrao do Supabase para vacatio.com.br e api.vacatio.com.br
        localStorage.setItem('sb-vacatio-auth-token', bruto);
        localStorage.setItem('sb-api-auth-token', bruto);
        localStorage.setItem(`onboarding_completed:${userId}`, '1');
      } catch {
        // Quadro sem acesso a armazenamento: sessao nao se aplica ali.
      }
    },
    { sessao: SESSAO, userId: USUARIO_TESTE.id },
  );
}

export const test = base.extend<{ registro: RegistroErros }>({
  registro: [async ({ page }, use, testInfo) => {
    const registro: RegistroErros = { errosPagina: [], errosConsole: [], falhasRede: [] };
    await prepararPagina(page, registro);
    await use(registro);

    // Anexa tudo que foi capturado para o relatorio, passe ou falhe.
    await testInfo.attach('erros-capturados.json', {
      body: JSON.stringify(registro, null, 2),
      contentType: 'application/json',
    });

    if (page.isClosed()) return;
    const url = page.url();
    expect(url, 'rota nao pode conter undefined').not.toContain('undefined');
    await expect(
      page.getByText(/ALGO DEU ERRADO/i).first(),
      'tela de erro nao pode aparecer',
    ).toBeHidden({ timeout: 1_000 }).catch(() => {
      throw new Error(`Tela ALGO DEU ERRADO apareceu em ${url}`);
    });

    const graves = registro.errosPagina.filter(
      (e) => !/ResizeObserver loop/.test(e),
    );
    expect(graves, `erros de JavaScript na pagina: ${graves.join(' | ')}`).toEqual([]);
  }, { auto: true }],
});

export { expect };

// Espera a splash de 1,8 segundo sair e a tela ficar utilizavel.
export async function esperarTela(page: Page) {
  await page.waitForLoadState('domcontentloaded');
  await page.waitForTimeout(2_200);
}


// Navega respeitando a base publicada. No dominio principal a base e a raiz,
// no GitHub Pages e /VACATIO-APP/. Assim a mesma suite testa a master atual
// mesmo quando o dominio principal esta atrasado por limite de deploy.
export function urlDaRota(rota: string) {
  const base = process.env.E2E_BASE_URL || 'https://vacatio.com.br';
  const baseComBarra = base.endsWith('/') ? base : `${base}/`;
  const caminho = rota === '/' ? '' : rota.replace(/^\//, '');
  return new URL(caminho, baseComBarra).toString();
}

export async function irPara(page: Page, rota: string) {
  return page.goto(urlDaRota(rota), { waitUntil: 'domcontentloaded' });
}
