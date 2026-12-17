// Runs before `vite dev` and `vite build` (predev/prebuild hooks); writes public/sitemap.xml.
// Sustentavel: paginas publicas fixas mais os artigos publicados do blog,
// buscados na API a cada build. Rota que cai em login nao entra, blog do
// aplicativo, leis e biblioteca sao atras do login e ficam fora ate
// existir rota publica para elas. Artigo publico abre em /artigos/:id.
import { readFileSync, writeFileSync } from "fs";
import { resolve } from "path";

const BASE_URL = "https://www.vacatio.com.br";
const API_URL = "https://api.vacatio.com.br";

interface SitemapEntry {
  path: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

const staticEntries: SitemapEntry[] = [
  { path: "/", changefreq: "weekly", priority: "1.0" },
  { path: "/landing", changefreq: "monthly", priority: "0.9" },
  { path: "/artigos", changefreq: "daily", priority: "0.8" },
  { path: "/suporte-publico", changefreq: "yearly", priority: "0.4" },
  { path: "/privacidade", changefreq: "yearly", priority: "0.4" },
  { path: "/termos", changefreq: "yearly", priority: "0.4" },
  { path: "/excluir-conta", changefreq: "yearly", priority: "0.4" },
];

async function blogEntries(): Promise<SitemapEntry[]> {
  try {
    const client = readFileSync(resolve("src/integrations/supabase/client.ts"), "utf8");
    const key = client.match(/eyJ[A-Za-z0-9._-]+/)?.[0];
    if (!key) return [];
    const res = await fetch(
      `${API_URL}/rest/v1/blog_edicao_posts?select=id,data_publicacao&publicado=eq.true&order=data_publicacao.desc&limit=45000`,
      { headers: { apikey: key, Authorization: `Bearer ${key}` } },
    );
    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{ id: string; data_publicacao: string }>;
    return rows.map((r) => ({
      path: `/artigos/${encodeURIComponent(r.id)}`,
      lastmod: r.data_publicacao?.slice(0, 10),
      changefreq: "monthly",
      priority: "0.6",
    }));
  } catch {
    return [];
  }
}

function generateSitemap(items: SitemapEntry[]) {
  const urls = items.map((e) =>
    [
      `  <url>`,
      `    <loc>${BASE_URL}${e.path}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      `  </url>`,
    ]
      .filter(Boolean)
      .join("\n"),
  );
  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
    ...urls,
    `</urlset>`,
  ].join("\n");
}

const entries = [...staticEntries, ...(await blogEntries())];
writeFileSync(resolve("public/sitemap.xml"), generateSitemap(entries));
console.log(`sitemap.xml written (${entries.length} entries)`);
