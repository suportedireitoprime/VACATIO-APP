// URLs públicas do Cloudflare R2, sem o cliente S3 pesado.
// Quem só monta URL importa daqui e não baixa o @aws-sdk no caminho inicial.
export const R2_PUBLIC_URL = (import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev').replace(/\/+$/, '');

export function getR2PublicUrl(key: string): string {
  if (!key) return '';
  if (/^https?:\/\//i.test(key)) return key;
  const cleanKey = key.replace(/^\/+/, '');
  return `${R2_PUBLIC_URL}/${cleanKey}`;
}

export function convertSupabaseUrlToR2(url: string): string {
  if (!url) return '';
  if (url.includes('.r2.dev') || url.includes('.r2.cloudflarestorage.com')) return url;
  const match = url.match(/\/storage\/v1\/object\/(?:public|sign)\/([^/]+)\/(.+)$/);
  if (match) {
    const [, bucket, path] = match;
    return getR2PublicUrl(`${bucket}/${path}`);
  }
  return url;
}
