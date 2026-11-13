/**
 * ExatasLab progress snapshot contract (experimental).
 * Snapshots contain student-supplied learning data, NOT privileges or verified scores.
 * This module never reads, writes, deletes, or imports browser storage.
 */
export const SNAPSHOT_MAX_BYTES = 262144;
export const SNAPSHOT_SCHEMA_VERSION = 1;
export const PROGRESS_STORAGE_KEY = 'exataslab-study-v3';
export const ERRORS_STORAGE_KEY = 'exataslab_erros';

export class ProgressValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ProgressValidationError';
  }
}

const isRecord = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const fail = message => { throw new ProgressValidationError(message); };
const intInRange = (value, min, max) => Number.isSafeInteger(value) && value >= min && value <= max;

/**
 * Structural admission only; app-side import must still revalidate questions,
 * topic IDs, revision mappings, XP and error-bank compatibility.
 */
export function validateProgressSnapshot(snapshot) {
  if (!isRecord(snapshot) || snapshot.app !== 'ExatasLab' ||
      snapshot.schemaVersion !== SNAPSHOT_SCHEMA_VERSION || !isRecord(snapshot.storage)) {
    fail('Backup incompatível com o ExatasLab.');
  }
  const keys = Object.keys(snapshot.storage);
  if (keys.length !== 2 || !keys.includes(PROGRESS_STORAGE_KEY) || !keys.includes(ERRORS_STORAGE_KEY)) {
    fail('O backup não contém as duas áreas de progresso esperadas.');
  }
  const progress = snapshot.storage[PROGRESS_STORAGE_KEY];
  const errors = snapshot.storage[ERRORS_STORAGE_KEY];
  if (!isRecord(progress) || !Array.isArray(errors)) fail('Dados de progresso inválidos.');
  if (!intInRange(progress.xp, 0, 10000000)) fail('XP inválido.');
  if (!Array.isArray(progress.completed) || progress.completed.length > 100 ||
      !progress.completed.every(x => typeof x === 'string' && x.length <= 100)) fail('Trilhas inválidas.');
  if (!isRecord(progress.answers) || Object.keys(progress.answers).length > 100 ||
      !Object.values(progress.answers).every(x => Array.isArray(x) && x.length <= 100)) fail('Respostas inválidas.');
  if (!Array.isArray(progress.earned) || progress.earned.length > 3000 ||
      !progress.earned.every(x => typeof x === 'string' && x.length <= 150)) fail('Recompensas inválidas.');
  if (errors.length > 1500 || !errors.every(isRecord)) fail('Banco de erros inválido.');
  if (snapshot.exportedAt !== undefined &&
      (typeof snapshot.exportedAt !== 'string' || snapshot.exportedAt.length > 40)) fail('Data do backup inválida.');
  if (snapshot.questionBankRevision !== undefined &&
      (typeof snapshot.questionBankRevision !== 'string' || snapshot.questionBankRevision.length > 100)) fail('Revisão inválida.');
  let serialized;
  try { serialized = JSON.stringify(snapshot); } catch { fail('Backup não serializável.'); }
  const bytes = new TextEncoder().encode(serialized).byteLength;
  if (bytes > SNAPSHOT_MAX_BYTES) fail('Backup excede o limite de 256 KiB.');
  return serialized;
}

/** Validate mutation envelope and revision. A zero revision only creates a new row. */
export function validateProgressWrite(value) {
  if (!isRecord(value) || Object.keys(value).length !== 2 ||
      !Object.hasOwn(value, 'expectedRevision') || !Object.hasOwn(value, 'snapshot')) {
    fail('Solicitação de progresso inválida.');
  }
  if (!intInRange(value.expectedRevision, 0, 2147483646)) fail('Revisão esperada inválida.');
  return { expectedRevision: value.expectedRevision, serialized: validateProgressSnapshot(value.snapshot) };
}

/**
 * Browser policy: never auto-merge, auto-upload or auto-download after login.
 * A different remote revision requires a user-visible conflict decision.
 */
export function classifyProgressConflict({expectedRevision, remoteRevision}) {
  if (!intInRange(expectedRevision, 0, 2147483646) ||
      !intInRange(remoteRevision, 0, 2147483647)) fail('Revisão inválida.');
  return expectedRevision === remoteRevision ? 'write-allowed' : 'manual-resolution-required';
}
