#!/usr/bin/env node
// Empacota as bibliotecas da aula do artigo num arquivo só, servido junto
// do player e fora do APK (a build Android remove dist/aulas-artigo).
import { build } from 'esbuild';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
await build({
  entryPoints: [path.join(root, 'scripts/aulas-vendor-entry.js')],
  outfile: path.join(root, 'public/aulas-artigo/vendor.js'),
  bundle: true,
  minify: true,
  format: 'iife',
  target: ['es2020'],
  logLevel: 'info',
});
