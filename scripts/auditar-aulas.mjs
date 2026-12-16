#!/usr/bin/env node
// Auditoria cena a cena das cinco aulas: tempos, mídia, título desenhando,
// capítulos, repetições e tipos de bloco conhecidos pelo motor.
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const base = path.join(root, 'public/aulas-artigo');
const TIPOS = new Set(['covervid','title','coverline','points','law','table','cornell','img','video','flow','checklist','timeline','compare','yesno','quote','bigword','attention','check','recap','simnao','steps']);
let erros = 0, avisos = 0;
const erro = (m) => { erros++; console.log(`ERRO ${m}`); };
const aviso = (m) => { avisos++; console.log(`AVISO ${m}`); };

for (const id of ['cc2','cc3','cc186','cp5','cp7','cp17']) {
  const d = JSON.parse(readFileSync(path.join(base, 'data', `${id}.json`), 'utf8'));
  console.log(`\n${id} ${d.code} ${d.name} dur=${d.dur}s blocos=${d.blocks.length} capitulos=${d.chapters.length}`);
  if (!existsSync(path.join(base, d.audio))) erro(`${id} audio sumiu ${d.audio}`);
  let vamosLa = 0;
  d.blocks.forEach((b, i) => {
    if (!TIPOS.has(b.type)) aviso(`${id}[${i}] tipo nao listado ${b.type}`);
    if (b.start < 0 || b.start > d.dur) erro(`${id}[${i}] ${b.type} start fora ${b.start}`);
    if (!(b.dur > 0)) erro(`${id}[${i}] ${b.type} dur invalida ${b.dur}`);
    if (b.type === 'title' && b.dur < 1.2) erro(`${id}[${i}] titulo sem tempo de desenhar ${b.dur}s`);
    for (const campo of ['src','poster']) {
      if (b[campo] && String(b[campo]).startsWith('media/') && !existsSync(path.join(base, b[campo]))) {
        erro(`${id}[${i}] ${b.type} ${campo} sumiu ${b[campo]}`);
      }
    }
    if (b.text && /vamos lá/i.test(b.text)) vamosLa++;
    // Elemento em tempo real: cues em ordem cronologica dentro da fala
    // do bloco, para cada elemento nascer conforme a narracao avanca.
    const cues = b.cues || [];
    if (cues.length < 2) erro(`${id}[${i}] ${b.type} sem cues de tempo real`);
    for (let k = 1; k < cues.length; k++) {
      if (cues[k] <= cues[k - 1]) erro(`${id}[${i}] ${b.type} cue fora de ordem ${cues[k - 1]} -> ${cues[k]}`);
    }
    if (cues.length && Math.abs(cues[0] - b.start) > 0.6) erro(`${id}[${i}] ${b.type} primeira cue longe do inicio da fala`);
    if (cues.length && cues[cues.length - 1] > b.start + b.dur + 0.6) erro(`${id}[${i}] ${b.type} ultima cue depois do fim da fala`);
  });
  d.segments.forEach((s, i) => {
    if (i && s.start <= d.segments[i - 1].start) erro(`${id} segmento ${i} fora de ordem cronologica`);
  });
  if (vamosLa > 0) erro(`${id} vamos la na abertura, padrao e veja esse exemplo`);
  // Abertura de Mason: titulo, numero do artigo e pergunta do conceito,
  // so depois veja esse exemplo disparando o video pelo tempo da explicacao.
  const veja = d.blocks.find((b) => b.text === 'Veja esse exemplo.');
  const video = d.blocks.find((b) => b.type === 'covervid');
  const pergunta = d.blocks[2];
  const explicacao = d.blocks[4];
  if (!veja) erro(`${id} sem veja esse exemplo na abertura`);
  if (veja && video && Math.abs(video.start - veja.start) > 0.01) erro(`${id} video nao comeca no veja esse exemplo`);
  if (veja && video && explicacao && Math.abs(video.dur - (veja.dur + explicacao.dur)) > 0.01) erro(`${id} video nao dura o tempo da explicacao do exemplo`);
  if (pergunta && veja && pergunta.start + pergunta.dur > veja.start + 0.01) erro(`${id} pergunta do conceito depois do exemplo`);
  d.chapters.forEach((c, i) => {
    if (c.start < 0 || c.start > d.dur) erro(`${id} capitulo ${i} fora ${c.start}`);
    if (i && c.start <= d.chapters[i-1].start) erro(`${id} capitulo ${i} nao avanca`);
  });
  const ultimo = Math.max(...d.blocks.map((b) => b.start + b.dur));
  console.log(`  ultimo bloco termina ${ultimo.toFixed(1)}s de ${d.dur}s, vamosLa=${vamosLa}`);
}
console.log(`\nResultado: ${erros} erros, ${avisos} avisos`);
process.exit(erros ? 1 : 0);
