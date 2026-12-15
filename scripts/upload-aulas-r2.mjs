#!/usr/bin/env node
// Sobe narrações, vídeos, imagens e sons das aulas para o bucket público de mídias do R2
// (estudos-juridicos-midias), prefixo aulas-artigo/. Nunca o bucket privado
// de backup. Credenciais só por variável de ambiente, nunca no código:
//   R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY
// Uso: node scripts/upload-aulas-r2.mjs [--conferir]
import { createHash, createHmac } from 'node:crypto';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const mediaDir = path.join(root, 'public/aulas-artigo/media');
const BUCKET = 'estudos-juridicos-midias';
const PUBLIC_BASE = 'https://pub-571d075cadcb4d2196a6545456271ce4.r2.dev/aulas-artigo';
const conferir = process.argv.includes('--conferir');

const arquivos = [];
for (const aula of await readdir(mediaDir)) {
  for (const nome of await readdir(path.join(mediaDir, aula))) {
    if (/\.(mp3|mp4|webp)$/.test(nome)) arquivos.push(`media/${aula}/${nome}`);
  }
}
for (const nome of await readdir(path.join(root, 'public/aulas-artigo/sons'))) {
  if (/\.wav$/.test(nome)) arquivos.push(`sons/${nome}`);
}
arquivos.sort();
console.log(`${arquivos.length} arquivos de som e vídeo:`);
for (const a of arquivos) console.log(`  ${PUBLIC_BASE}/${a}`);

if (conferir) {
  for (const a of arquivos) {
    const r = await fetch(`${PUBLIC_BASE}/${a}`, { headers: { Range: 'bytes=0-1023' } });
    console.log(`${r.status} ${a}`);
  }
  process.exit(0);
}

const { R2_ACCOUNT_ID, R2_ACCESS_KEY_ID, R2_SECRET_ACCESS_KEY } = process.env;
if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY) {
  console.error('Faltam R2_ACCOUNT_ID, R2_ACCESS_KEY_ID e R2_SECRET_ACCESS_KEY no ambiente. Nada subiu.');
  process.exit(2);
}

const sha256 = (d) => createHash('sha256').update(d).digest('hex');
const hmac = (k, d) => createHmac('sha256', k).update(d).digest();

async function subir(rel) {
  const corpo = await readFile(path.join(root, 'public/aulas-artigo', rel));
  const key = `aulas-artigo/${rel}`;
  const host = `${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`;
  const agora = new Date();
  const amzDate = agora.toISOString().replace(/[:-]|\.\d{3}/g, '');
  const dateStamp = amzDate.slice(0, 8);
  const tipo = rel.endsWith('.mp3') ? 'audio/mpeg' : rel.endsWith('.wav') ? 'audio/wav' : rel.endsWith('.webp') ? 'image/webp' : 'video/mp4';
  const payloadHash = sha256(corpo);
  const headers = {
    'content-type': tipo,
    host,
    'x-amz-content-sha256': payloadHash,
    'x-amz-date': amzDate,
  };
  const signed = Object.keys(headers).sort().join(';');
  const canon = ['PUT', `/${BUCKET}/${key}`, '',
    Object.keys(headers).sort().map((k) => `${k}:${headers[k]}`).join('\n') + '\n',
    signed, payloadHash].join('\n');
  const scope = `${dateStamp}/auto/s3/aws4_request`;
  const sts = ['AWS4-HMAC-SHA256', amzDate, scope, sha256(canon)].join('\n');
  let k = hmac(`AWS4${R2_SECRET_ACCESS_KEY}`, dateStamp);
  k = hmac(k, 'auto'); k = hmac(k, 's3'); k = hmac(k, 'aws4_request');
  const assinatura = createHmac('sha256', k).update(sts).digest('hex');
  const r = await fetch(`https://${host}/${BUCKET}/${key}`, {
    method: 'PUT',
    headers: {
      ...headers,
      Authorization: `AWS4-HMAC-SHA256 Credential=${R2_ACCESS_KEY_ID}/${scope}, SignedHeaders=${signed}, Signature=${assinatura}`,
    },
    body: corpo,
  });
  console.log(`${r.status} ${key} (${(await stat(path.join(root, 'public/aulas-artigo', rel))).size} bytes)`);
  if (!r.ok) throw new Error(`upload falhou ${key}: ${r.status} ${await r.text()}`);
}

for (const a of arquivos) await subir(a);
console.log('Conferindo URLs públicas:');
for (const a of arquivos) {
  const r = await fetch(`${PUBLIC_BASE}/${a}`, { headers: { Range: 'bytes=0-1023' } });
  console.log(`${r.status} ${PUBLIC_BASE}/${a}`);
}
