import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const PUBLIC_WORKER = 'shy-wood-d0a3';
const PREVIEW_WORKER = 'exataslab-contas-preview';
const PILOT_DB = 'exataslab-auth-piloto-db';
const TEST_UUID = '00000000-0000-4000-8000-000000000000';

function requireSafe(condition, message) {
  if (!condition) throw new Error('Preview de contas bloqueado: ' + message);
}

/**
 * Validation runs before generating a disposable config for Wrangler dry-run.
 * No network calls or cloud credentials are involved.
 */
export function validatePreviewConfig(publicConfig, preview) {
  requireSafe(publicConfig && publicConfig.name === PUBLIC_WORKER, 'Worker público inesperado');
  requireSafe(publicConfig.assets?.directory === './dist', 'Diretório público inesperado');
  requireSafe(preview && preview.name === PREVIEW_WORKER && preview.name !== publicConfig.name,
    'Nome do Worker de testes não está isolado');
  requireSafe(preview.workers_dev === true, 'Preview deve usar workers.dev isolado');
  requireSafe(!preview.routes && !preview.route && !preview.custom_domain,
    'Preview não pode ter domínio/rota de produção');
  requireSafe(preview.main === './experimental/contas/workers/app-router.mjs',
    'Entrada da API de testes inesperada');
  requireSafe(preview.assets?.directory === './dist' && preview.assets.binding === 'ASSETS',
    'Binding de arquivos estáticos incompatível');
  requireSafe(Array.isArray(preview.assets.run_worker_first) &&
    preview.assets.run_worker_first.includes('/api/*') &&
    preview.assets.run_worker_first.includes('/api'), 'API não usa roteamento prioritário');
  requireSafe(preview.vars?.EMAIL_ENABLED === 'false',
    'Envio de e-mail precisa ficar desligado no preview');
  requireSafe(
    typeof preview.vars.APP_ORIGIN === 'string' &&
    preview.vars.APP_ORIGIN.startsWith('https://' + PREVIEW_WORKER + '.') &&
    preview.vars.APP_ORIGIN.endsWith('.workers.dev') &&
    !preview.vars.APP_ORIGIN.includes(PUBLIC_WORKER),
    'A origem não é a do Worker isolado');
  requireSafe(Array.isArray(preview.d1_databases) && preview.d1_databases.length === 1,
    'Exatamente um D1 dedicado é obrigatório');
  const db = preview.d1_databases[0];
  requireSafe(db.binding === 'DB' && db.database_name === PILOT_DB &&
    db.migrations_dir === './experimental/contas/workers/migrations',
    'Binding do D1 de testes incorreto');
  requireSafe(!preview.vars.AUTH_SECRET && !preview.vars.RESEND_API_KEY &&
    !preview.vars.PILOT_EMAIL && !preview.account_id,
    'Segredos e identificadores privados não devem estar no exemplo de preview');
  return true;
}

export function makeDryRunConfig(publicConfig, preview) {
  validatePreviewConfig(publicConfig, preview);
  const disposable = structuredClone(preview);
  disposable.d1_databases[0].database_id = TEST_UUID;
  disposable.vars.APP_ORIGIN = 'https://' + PREVIEW_WORKER + '.example.workers.dev';
  return disposable;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const publicConfig = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
  const preview = JSON.parse(readFileSync(join(root, 'wrangler.contas-preview.example.jsonc'), 'utf8'));
  validatePreviewConfig(publicConfig, preview);
  if (process.argv.includes('--write-dry-run')) {
    const output = join(root, 'wrangler.contas-preview.dry-run.jsonc');
    writeFileSync(output, JSON.stringify(makeDryRunConfig(publicConfig, preview), null, 2) + '\n',
      {flag: 'w', mode: 0o600});
    console.log('Configuração de teste sintética gerada sem segredos nem ligação a D1 real.');
  } else {
    console.log('Configuração de preview isolada aprovada (verificação estática).');
  }
}
