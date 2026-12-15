import fs from 'node:fs';

const out = process.argv[2] || 'webview-dom.json';
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function targets() {
  const response = await fetch('http://127.0.0.1:9222/json/list');
  if (!response.ok) throw new Error(`DevTools list HTTP ${response.status}`);
  return response.json();
}

let list = [];
for (let attempt = 0; attempt < 20; attempt += 1) {
  try {
    list = await targets();
    if (list.length) break;
  } catch {}
  await sleep(500);
}
if (!list.length) throw new Error('Nenhum WebView depuravel encontrado');

const target = list.find((item) => item.type === 'page') || list[0];
const ws = new WebSocket(target.webSocketDebuggerUrl);
const pending = new Map();
const events = [];
let nextId = 1;

ws.addEventListener('message', (event) => {
  const message = JSON.parse(String(event.data));
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
    return;
  }
  if (message.method) events.push(message);
});

await new Promise((resolve, reject) => {
  ws.addEventListener('open', resolve, { once: true });
  ws.addEventListener('error', reject, { once: true });
});

function send(method, params = {}) {
  const id = nextId++;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

const expression = `(() => {
  const describe = (el) => {
    if (!el) return null;
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return {
      tag: el.tagName,
      id: el.id || '',
      className: String(el.className || '').slice(0, 300),
      text: String(el.innerText || el.textContent || '').trim().slice(0, 500),
      rect: { x: rect.x, y: rect.y, width: rect.width, height: rect.height },
      display: style.display,
      visibility: style.visibility,
      opacity: style.opacity,
      zIndex: style.zIndex,
      backgroundColor: style.backgroundColor,
      backgroundImage: style.backgroundImage.slice(0, 200),
    };
  };
  const all = [...document.querySelectorAll('body *')];
  const fixed = all.filter((el) => {
    const style = getComputedStyle(el);
    const rect = el.getBoundingClientRect();
    return style.position === 'fixed' && rect.width > innerWidth * 0.8 && rect.height > innerHeight * 0.8;
  }).slice(0, 20).map(describe);
  const center = document.elementFromPoint(innerWidth / 2, innerHeight / 2);
  return {
    href: location.href,
    title: document.title,
    readyState: document.readyState,
    reactMounted: Boolean(window.__REACT_MOUNTED__),
    bodyText: String(document.body?.innerText || '').trim().slice(0, 2000),
    body: describe(document.body),
    root: describe(document.getElementById('root')),
    rootChildren: [...(document.getElementById('root')?.children || [])].slice(0, 20).map(describe),
    centerElement: describe(center),
    centerAncestors: (() => {
      const chain = [];
      let el = center;
      while (el && chain.length < 10) { chain.push(describe(el)); el = el.parentElement; }
      return chain;
    })(),
    fixedFullScreen: fixed,
    serviceWorkerController: Boolean(navigator.serviceWorker?.controller),
    localStorageKeys: Object.keys(localStorage).slice(0, 100),
    sessionStorageKeys: Object.keys(sessionStorage).slice(0, 100),
  };
})()`;

async function evaluate() {
  const result = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
  });
  return result?.result?.value || result;
}

await send('Runtime.enable');
await send('Log.enable');
await send('Page.enable');
const phase = process.argv[3] || 'dom';
if (phase !== 'dom') {
  const expressions = {
    'hide-splash': `(async () => {
      const plugin = window.Capacitor?.Plugins?.SplashScreen;
      if (!plugin) return { ok: false, reason: 'SplashScreen plugin ausente' };
      await plugin.hide({ fadeOutDuration: 0 });
      return { ok: true };
    })()`,
    'reset-islands': `(async () => {
      const plugin = window.Capacitor?.Plugins?.Geolocation;
      if (!plugin) return { ok: false, reason: 'Geolocation plugin ausente' };
      if (typeof plugin.nativeIslandsReset !== 'function') return { ok: false, reason: 'nativeIslandsReset ausente', methods: Object.keys(plugin) };
      const result = await plugin.nativeIslandsReset({});
      return { ok: true, result };
    })()`,
  };
  const result = await send('Runtime.evaluate', {
    expression: expressions[phase],
    returnByValue: true,
    awaitPromise: true,
  });
  await sleep(2000);
  fs.writeFileSync(out, JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result?.result?.value || result, null, 2));
  ws.close();
  process.exit(0);
}
const beforeReload = await evaluate();
const cdpShot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
if (cdpShot?.data) fs.writeFileSync(out.replace(/\.json$/, '-cdp.png'), Buffer.from(cdpShot.data, 'base64'));
events.length = 0;
await send('Page.reload', { ignoreCache: false });
await sleep(15000);
const afterReload = await evaluate();
const registrations = await send('Runtime.evaluate', {
  expression: `(async () => {
    if (!('serviceWorker' in navigator)) return [];
    const regs = await navigator.serviceWorker.getRegistrations();
    return regs.map((reg) => ({
      scope: reg.scope,
      active: reg.active?.scriptURL || '',
      waiting: reg.waiting?.scriptURL || '',
      installing: reg.installing?.scriptURL || '',
    }));
  })()`,
  returnByValue: true,
  awaitPromise: true,
});

const payload = {
  target: { title: target.title, url: target.url, type: target.type },
  beforeReload,
  afterReload,
  serviceWorkerRegistrations: registrations?.result?.value || [],
  consoleAndLogEvents: events,
};
fs.writeFileSync(out, JSON.stringify(payload, null, 2));
console.log(JSON.stringify({
  beforeHref: beforeReload?.href,
  beforeBodyText: beforeReload?.bodyText?.slice(0, 300),
  beforeCenter: beforeReload?.centerElement,
  afterHref: afterReload?.href,
  afterBodyText: afterReload?.bodyText?.slice(0, 300),
  afterCenter: afterReload?.centerElement,
  events: events.length,
}, null, 2));
ws.close();
