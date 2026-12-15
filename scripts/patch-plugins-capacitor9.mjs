// Ajustes de compatibilidade com AGP 9 para plugins mantidos na linha 8
// por ainda não terem versão 9: file-opener, in-app-review, safe-area e
// secure-storage e geolocation. O geolocation 9 instala o
// NativeIslandsContainer em tela cheia sobre a WebView e a build 290
// abriu vermelha no emulador e no aparelho, com DOM pronto por baixo.
// A linha 8.2.6 nao tem Native Islands e mantem a API usada pelo app.
// O AGP 9 removeu proguard-android.txt, embutiu o Kotlin
// e a linha core-ktx antiga duplica classes com androidx.core 1.19.
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const checkOnly = process.argv.includes('--check');
const alvos = [
  '@capacitor-community/file-opener',
  '@capacitor-community/in-app-review',
  '@capacitor-community/safe-area',
  '@aparajita/capacitor-secure-storage',
  '@capacitor/geolocation',
];

let pendentes = 0;
for (const pacote of alvos) {
  const arquivo = join('node_modules', pacote, 'android', 'build.gradle');
  if (!existsSync(arquivo)) continue;
  const original = readFileSync(arquivo, 'utf8');
  let s = original;
  s = s.replaceAll("getDefaultProguardFile('proguard-android.txt')", "getDefaultProguardFile('proguard-android-optimize.txt')");
  s = s.replace(/^apply plugin: 'kotlin-android'\n/m, '');
  s = s.replace(/^\s*classpath "org\.jetbrains\.kotlin:kotlin-gradle-plugin:[^"]*"\n/m, '');
  s = s.replace(/implementation "androidx\.core:core-ktx:[^"]*"/, 'implementation "androidx.core:core:1.19.1"');
  if (s === original) continue;
  pendentes += 1;
  if (checkOnly) {
    console.error(`Patch Capacitor 9 pendente em ${arquivo}`);
    continue;
  }
  // Bun pode instalar com hardlink imutável. Recria antes de escrever.
  unlinkSync(arquivo);
  writeFileSync(arquivo, s, 'utf8');
  console.log(`Patch Capacitor 9 aplicado em ${arquivo}`);
}
if (checkOnly && pendentes > 0) process.exit(1);
console.log(checkOnly ? 'Plugins linha 8 compatíveis com AGP 9.' : 'Patch Capacitor 9 concluído.');
