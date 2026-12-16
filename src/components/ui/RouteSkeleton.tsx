import { Skeleton } from '@/components/ui/skeleton';

type Variant = 'leis' | 'biblioteca' | 'blog' | 'pilulas' | 'lista';

function variantFor(pathname: string): Variant {
  if (/pilulas|audio/.test(pathname)) return 'pilulas';
  if (/biblioteca|livro/.test(pathname)) return 'biblioteca';
  if (/blog|noticias|feed|boletins/.test(pathname)) return 'blog';
  if (/legislacao|leis|vade|artigo/.test(pathname)) return 'leis';
  return 'lista';
}

export default function RouteSkeleton({ pathname, desktop }: { pathname: string; desktop: boolean }) {
  const variant = variantFor(pathname);
  const rows = desktop ? 8 : 6;
  return (
    <div role="status" aria-busy="true" aria-live="polite" className="min-h-dvh bg-background">
      <span className="sr-only">Carregando conteúdo</span>
      <div className={desktop ? 'mx-auto w-full max-w-6xl px-8 pb-10' : 'px-4 pb-24'}>
        <div className={desktop ? 'h-36 rounded-b-3xl bg-muted/60 p-6' : 'h-32 rounded-b-3xl bg-muted/60 p-5'}>
          <Skeleton className="h-9 w-9 rounded-full" />
          <Skeleton className="mt-4 h-7 w-52 max-w-[70%]" />
          <Skeleton className="mt-2 h-4 w-72 max-w-[85%]" />
        </div>
        <Skeleton className="mt-4 h-11 w-full rounded-full" />
        {variant === 'biblioteca' || variant === 'blog' ? (
          <div className={desktop ? 'mt-5 grid grid-cols-4 gap-4' : 'mt-5 grid grid-cols-2 gap-3'}>
            {Array.from({ length: desktop ? 8 : 6 }).map((_, i) => (
              <div key={i} className="space-y-2">
                <Skeleton className={variant === 'biblioteca' ? 'aspect-[3/4] w-full rounded-2xl' : 'aspect-video w-full rounded-2xl'} />
                <Skeleton className="h-4 w-4/5" />
                <Skeleton className="h-3 w-3/5" />
              </div>
            ))}
          </div>
        ) : (
          <div className={desktop ? 'mt-5 grid grid-cols-2 gap-3' : 'mt-5 space-y-3'}>
            {Array.from({ length: rows }).map((_, i) => (
              <div key={i} className="flex h-[76px] items-center gap-3 rounded-2xl border border-border/40 bg-card/40 p-3">
                <Skeleton className={variant === 'pilulas' ? 'h-12 w-12 shrink-0 rounded-full' : 'h-12 w-12 shrink-0 rounded-xl'} />
                <div className="min-w-0 flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                {variant === 'pilulas' && <Skeleton className="h-4 w-10 shrink-0" />}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
