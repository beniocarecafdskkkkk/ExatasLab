import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const publicSource = join(root, 'site-public');
const output = join(root, 'dist');

const marketing = [
  'index.html', 'preview.png', 'preview.svg', 'robots.txt',
  'downloads/ExatasLab-4.0-Beta.apk', 'downloads/SHA256.txt', 'doacoes.json'
];
const app = [
  'index.html', 'sw.js', 'manifest.webmanifest', 'icons/icon.svg',
  'reading-evolution.js', 'pedagogia-graficos.js',
  'curriculo-complementar.js', 'desafios-4.js',
  'jornadas-literarias-4.js', 'integracao-4.js', 'navegacao-4.js', 'estudo-4.js', 'sabedoria-4.js'
];
function requireFile(path) {
  if (!existsSync(path) || !statSync(path).isFile() || statSync(path).size === 0) {
    throw new Error(`Arquivo essencial ausente ou vazio: ${path}`);
  }
}
for (const file of marketing) requireFile(join(publicSource, file));
for (const file of app) requireFile(join(root, file));
const landing = readFileSync(join(publicSource, 'index.html'), 'utf8');
if (!landing.includes('ExatasLab 4.0 Beta') || !landing.includes('./app/') ||
    !landing.includes('./downloads/ExatasLab-4.0-Beta.apk')) {
  throw new Error('Página de divulgação está incompleta: a implantação foi cancelada.');
}
const apk = readFileSync(join(publicSource, 'downloads/ExatasLab-4.0-Beta.apk'));
const sha = createHash('sha256').update(apk).digest('hex');
const checksums = readFileSync(join(publicSource, 'downloads/SHA256.txt'), 'utf8');
if (!checksums.includes(`${sha}  ExatasLab-4.0-Beta.apk`)) {
  throw new Error('O checksum do APK não confere. A implantação foi cancelada.');
}
const config = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
if (config.name !== 'shy-wood-d0a3' || config.assets?.directory !== './dist') {
  throw new Error('Configuração do Worker não corresponde ao projeto existente.');
}
rmSync(output, { recursive: true, force: true });
function copy(from, to) {
  mkdirSync(resolve(to, '..'), { recursive: true });
  copyFileSync(from, to);
}
for (const file of marketing) copy(join(publicSource, file), join(output, file));
for (const file of app) copy(join(root, file), join(output, 'app', file));
// Na versão web, o app aponta para a página de apoio ao lado; o APK mantém o link público.
const appIndex = join(output, 'app', 'index.html');
const appHtml = readFileSync(appIndex, 'utf8');
writeFileSync(appIndex, appHtml.replace('https://shy-wood-d0a3.kauanatanael673.workers.dev/#apoie', '../#apoie'));
// Cloudflare Web Analytics carrega apenas no hostname oficial; demo local não envia dados.
const analytics = `<script id="exataslab-web-analytics">
if (location.hostname === 'shy-wood-d0a3.kauanatanael673.workers.dev') {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: '1b6b44fc1b174642a8dee855666e5857'});
  document.head.appendChild(beacon);
}
</script>`;
for (const page of ['index.html', 'app/index.html']) {
  const path = join(output, page);
  const html = readFileSync(path, 'utf8');
  if (!html.includes('</body>')) throw new Error(`Página sem fechamento de body: ${page}`);
  writeFileSync(path, html.replace('</body>', analytics + '\\n</body>'));
}

// Analytics somente no build web e no hostname público; nunca no APK ou localhost.
const analytics = `<script id="exataslab-web-analytics">
if (location.hostname === 'shy-wood-d0a3.kauanatanael673.workers.dev') {
  const beacon = document.createElement('script');
  beacon.type = 'module';
  beacon.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  beacon.dataset.cfBeacon = JSON.stringify({token: '1b6b44fc1b174642a8dee855666e5857'});
  document.head.appendChild(beacon);
}
</script>`;
for (const page of ['index.html', 'app/index.html']) {
  const path = join(output, page);
  const html = readFileSync(path, 'utf8');
  if (!html.includes('</body>')) throw new Error(`Página sem fechamento de body: ${page}`);
  writeFileSync(path, html.replace('</body>', analytics + '\n</body>'));
}
console.log(`ExatasLab preparado: página pública, ${app.length} recursos do app e APK SHA-256 ${sha}.`);
console.log('Saída: dist/ — pronto para npx wrangler deploy.');
