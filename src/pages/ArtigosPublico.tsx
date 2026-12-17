import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import ReactMarkdown from "react-markdown";
import { supabase } from "@/integrations/supabase/client";

// Pagina publica dos artigos do blog, sem login, para o sitemap apontar
// para URL real que abre o artigo. A funcao Blog do aplicativo continua
// igual, atras do login. So artigo publicado aparece aqui.
type Post = {
  id: string;
  titulo: string;
  resumo: string;
  conteudo_md?: string;
  imagem_url: string;
  categoria: string;
  tempo_leitura_min: number;
  data_publicacao: string;
};

export default function ArtigosPublico() {
  const { id } = useParams();
  const [posts, setPosts] = useState<Post[]>([]);
  const [post, setPost] = useState<Post | null>(null);
  const [estado, setEstado] = useState<"carregando" | "ok" | "nao-encontrado">("carregando");

  useEffect(() => {
    let vivo = true;
    (async () => {
      if (id) {
        const { data } = await supabase
          .from("blog_edicao_posts")
          .select("id,titulo,resumo,conteudo_md,imagem_url,categoria,tempo_leitura_min,data_publicacao")
          .eq("id", id)
          .eq("publicado", true)
          .maybeSingle();
        if (!vivo) return;
        if (data) {
          setPost(data as Post);
          document.title = `${(data as Post).titulo} | Vacatio`;
          setEstado("ok");
        } else {
          setEstado("nao-encontrado");
        }
      } else {
        const { data } = await supabase
          .from("blog_edicao_posts")
          .select("id,titulo,resumo,imagem_url,categoria,tempo_leitura_min,data_publicacao")
          .eq("publicado", true)
          .order("data_publicacao", { ascending: false })
          .limit(100);
        if (!vivo) return;
        setPosts((data ?? []) as Post[]);
        document.title = "Artigos de Direito | Vacatio";
        setEstado("ok");
      }
    })();
    return () => { vivo = false; };
  }, [id]);

  if (estado === "carregando") {
    return <main className="min-h-dvh bg-background text-foreground px-6 py-10 max-w-3xl mx-auto">Carregando artigo</main>;
  }
  if (estado === "nao-encontrado") {
    return (
      <main className="min-h-dvh bg-background text-foreground px-6 py-10 max-w-3xl mx-auto">
        <h1 className="text-2xl font-bold mb-3">Artigo não encontrado</h1>
        <p className="text-muted-foreground mb-6">Este artigo não está publicado ou saiu do ar.</p>
        <Link className="underline font-medium" to="/artigos">Ver os artigos publicados</Link>
      </main>
    );
  }
  if (post) {
    return (
      <main className="min-h-dvh bg-background text-foreground px-6 py-10 max-w-3xl mx-auto">
        <p className="text-sm text-muted-foreground mb-2">{post.categoria} · {post.tempo_leitura_min} min de leitura</p>
        <h1 className="text-3xl font-bold mb-4">{post.titulo}</h1>
        <p className="text-muted-foreground mb-6">{post.resumo}</p>
        {post.imagem_url && <img src={post.imagem_url} alt="" className="w-full rounded-xl mb-6" loading="lazy" />}
        <article className="prose prose-invert max-w-none">
          <ReactMarkdown>{post.conteudo_md || ""}</ReactMarkdown>
        </article>
        <p className="mt-10">
          <Link className="underline font-medium" to="/artigos">Mais artigos</Link>
          {" · "}
          <Link className="underline font-medium" to="/landing">Conhecer o Vacatio</Link>
        </p>
      </main>
    );
  }
  return (
    <main className="min-h-dvh bg-background text-foreground px-6 py-10 max-w-3xl mx-auto">
      <h1 className="text-3xl font-bold mb-6">Artigos de Direito</h1>
      <div className="space-y-4">
        {posts.map((p) => (
          <Link key={p.id} to={`/artigos/${p.id}`} className="block rounded-xl border border-border p-4 bg-card">
            <p className="text-xs text-muted-foreground mb-1">{p.categoria} · {p.tempo_leitura_min} min</p>
            <h2 className="font-semibold">{p.titulo}</h2>
            <p className="text-sm text-muted-foreground mt-1">{p.resumo}</p>
          </Link>
        ))}
      </div>
    </main>
  );
}
