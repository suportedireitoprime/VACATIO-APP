import { getR2PublicUrl } from './r2Url';

export { getR2PublicUrl, convertSupabaseUrlToR2 } from './r2Url';

// Configurações do Cloudflare R2
export const R2_CONFIG = {
  accountId: import.meta.env.VITE_R2_ACCOUNT_ID || 'f654819db5e99f6d7f9475abf6e3f834',
  bucketName: import.meta.env.VITE_R2_BUCKET_NAME || 'vacatio-midias',
  publicUrl: (import.meta.env.VITE_R2_PUBLIC_URL || 'https://pub-0c1a0e4ebbdd44dfa883dd36c269f19f.r2.dev').replace(/\/+$/, ''),
  accessKeyId: import.meta.env.VITE_R2_ACCESS_KEY_ID || import.meta.env.R2_ACCESS_KEY_ID || '',
  secretAccessKey: import.meta.env.VITE_R2_SECRET_ACCESS_KEY || import.meta.env.R2_SECRET_ACCESS_KEY || '',
  endpoint: import.meta.env.VITE_R2_ENDPOINT || import.meta.env.R2_ENDPOINT || 'https://f654819db5e99f6d7f9475abf6e3f834.r2.cloudflarestorage.com',
};

// Cliente S3 sob demanda: o @aws-sdk só baixa quando alguém envia,
// apaga, confere ou lista arquivo, nunca no carregamento inicial.
let s3ClientPromise: Promise<any> | null = null;

async function getR2Client(): Promise<any> {
  if (!s3ClientPromise) {
    s3ClientPromise = import('@aws-sdk/client-s3').then(({ S3Client }) => new S3Client({
      region: 'auto',
      endpoint: R2_CONFIG.endpoint,
      credentials: {
        accessKeyId: R2_CONFIG.accessKeyId,
        secretAccessKey: R2_CONFIG.secretAccessKey,
      },
    }));
  }
  return s3ClientPromise;
}

async function s3Commands() {
  return import('@aws-sdk/client-s3');
}


/**
 * Faz o upload de um arquivo diretamente para o Cloudflare R2 com custo zero de banda.
 */
export async function uploadToR2(
  key: string,
  data: Blob | Uint8Array | ArrayBuffer | string,
  contentType?: string
): Promise<{ url: string; key: string }> {
  const cleanKey = key.replace(/^\/+/, '');
  const client = await getR2Client();

  let body: any = data;
  if (typeof Blob !== 'undefined' && data instanceof Blob) {
    body = new Uint8Array(await data.arrayBuffer());
    if (!contentType && data.type) {
      contentType = data.type;
    }
  } else if (typeof ArrayBuffer !== 'undefined' && data instanceof ArrayBuffer) {
    body = new Uint8Array(data);
  }

  const { PutObjectCommand } = await s3Commands();
  const command = new PutObjectCommand({
    Bucket: R2_CONFIG.bucketName,
    Key: cleanKey,
    Body: body,
    ContentType: contentType || 'application/octet-stream',
  });

  await client.send(command);

  return {
    key: cleanKey,
    url: getR2PublicUrl(cleanKey),
  };
}

/**
 * Exclui um arquivo do Cloudflare R2.
 */
export async function deleteFromR2(key: string): Promise<boolean> {
  try {
    const cleanKey = key.replace(/^\/+/, '');
    const client = await getR2Client();
    const { DeleteObjectCommand } = await s3Commands();
    const command = new DeleteObjectCommand({
      Bucket: R2_CONFIG.bucketName,
      Key: cleanKey,
    });
    await client.send(command);
    return true;
  } catch (error) {
    console.error('Erro ao excluir do R2:', error);
    return false;
  }
}

/**
 * Verifica se um arquivo existe no Cloudflare R2.
 */
export async function existsInR2(key: string): Promise<boolean> {
  try {
    const cleanKey = key.replace(/^\/+/, '');
    const client = await getR2Client();
    const { HeadObjectCommand } = await s3Commands();
    const command = new HeadObjectCommand({
      Bucket: R2_CONFIG.bucketName,
      Key: cleanKey,
    });
    await client.send(command);
    return true;
  } catch {
    return false;
  }
}

/**
 * Lista arquivos dentro de uma pasta/prefixo no R2.
 */
export async function listR2Objects(prefix = ''): Promise<string[]> {
  try {
    const client = await getR2Client();
    const { ListObjectsV2Command } = await s3Commands();
    const command = new ListObjectsV2Command({
      Bucket: R2_CONFIG.bucketName,
      Prefix: prefix.replace(/^\/+/, ''),
    });
    const response = await client.send(command);
    return (response.Contents || []).map((item) => item.Key || '').filter(Boolean);
  } catch (error) {
    console.error('Erro ao listar arquivos do R2:', error);
    return [];
  }
}

