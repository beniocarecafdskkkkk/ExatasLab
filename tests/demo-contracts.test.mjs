import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';
import vm from 'node:vm';

// Testa as funcoes REAIS do aplicativo isoladamente, com dados ficticios.
// Nao modifica progresso salvo de usuarios nem substitui teste em navegador.
const html = readFileSync(resolve('dist/app/index.html'), 'utf8');
const landing = readFileSync(resolve('dist/index.html'), 'utf8');

function section(from, until) {
  const start = html.indexOf(from);
  const end = html.indexOf(until, start + from.length);
  assert.ok(start >= 0 && end > start, 'Contrato do aplicativo mudou: ' + from);
  return html.slice(start, end);
}

function mockRuntime() {
  const topics = [
    {id:'funcoes',quiz:[{id:'funcoes-Q1',correct:2}]},
    {id:'geometria',quiz:[{id:'geometria-Q1',correct:1}]},
    {id:'ondulatoria',quiz:Array.from({length:19},(_,i)=>({id:`ondulatoria-Q${i+1}`,correct:0}))}
  ];
  let blob;
  const runtime = {
    Blob, console, Date, Math, Number, Set, JSON,
    STORAGE_KEY: 'exataslab-study-v3',
    EL_ERROR_KEY: 'exataslab_erros',
    EL_BACKUP_VERSION: 1,
    EL_VALID_IDS: new Set(topics.flatMap(t=>t.quiz.map(q=>q.id))),
    TOPICS: topics,
    state: {theme:'light',completed:['funcoes'],answers:{funcoes:[{choice:2,correct:true}]},
      earned:['funcoes-Q1'],xp:10},
    elErrorBank: [],
    elSafeCount: n=>Number.isFinite(Number(n))?Math.max(0,Math.min(1000000,Math.trunc(Number(n)))):0,
    elGetQuestionById: id=>{for(const topic of topics){const q=topic.quiz.find(q=>q.id===id);if(q)return {topic,q};}return null;},
    elNormalizeStoredError: e=>e,
    URL: {createObjectURL: b=>{blob=b;return 'blob:teste';},revokeObjectURL:()=>{}},
    document: {body:{appendChild:()=>{}},createElement:()=>({click:()=>{},remove:()=>{}})},
    setTimeout:()=>{},
    showToast:()=>{}
  };
  vm.createContext(runtime);
  vm.runInContext(
    section('function elExportProgress(){','function elValidateBackup(value){') +
    '\n' + section('function elValidateBackup(value){','function elSafeCountTimestamp(n){'),
    runtime
  );
  return { runtime, getBlob:()=>blob };
}

test('arquivos basicos e rotas de navegacao incluidos na demo',()=>{
  for (const path of ['dist/index.html','dist/app/index.html',
      'dist/app/navegacao-4.js','dist/app/sw.js',
      'dist/downloads/ExatasLab-4.0-Beta.apk']) {
    assert.ok(statSync(path).size>0, `Arquivo vazio: ${path}`);
  }
  assert.match(landing,/\.\/app\//);
  assert.match(html,/function navigate\(id\)/);
  assert.match(html,/function renderApp\(\)/);
  assert.match(html,/id="view"/);
  assert.match(html,/id="menuToggle"/);
});

test('exportacao e validacao de backup com dados ficticios (round-trip da logica)',async()=>{
  const {runtime,getBlob}=mockRuntime();
  vm.runInContext('elExportProgress()',runtime);
  assert.ok(getBlob(),'Exportacao deve produzir arquivo JSON');
  const payload=JSON.parse(await getBlob().text());
  assert.equal(payload.app,'ExatasLab');
  assert.equal(payload.schemaVersion,1);
  assert.deepEqual(payload.storage['exataslab-study-v3'].completed,['funcoes']);
  assert.deepEqual(payload.storage['exataslab_erros'],[]);
  runtime.backup=payload;
  const normalized=vm.runInContext('elValidateBackup(backup)',runtime);
  assert.equal(normalized.newState.xp,10);
  assert.equal(normalized.newState.answers.funcoes[0].choice,2);
  assert.deepEqual(Array.from(normalized.newState.completed),['funcoes']);
});

test('backup adulterado nao e aceito e dados irrelevantes sao descartados',()=>{
  const {runtime}=mockRuntime();
  const payload={app:'ExatasLab',schemaVersion:1,questionBankRevision:'audit-2026-v4',storage:{
    'exataslab-study-v3':{theme:'light',completed:['funcoes','invalida','funcoes'],
      earned:['funcoes-Q1','desconhecida'],answers:{funcoes:[{choice:9}],geometria:[{choice:1}]},
      xp:99,practiceStats:{attempted:-10,correct:200}},
    exataslab_erros:[]
  }};
  runtime.backup=payload;
  const normalized=vm.runInContext('elValidateBackup(backup)',runtime);
  assert.deepEqual(Array.from(normalized.newState.completed),['funcoes']);
  assert.deepEqual(Array.from(normalized.newState.earned),['funcoes-Q1']);
  assert.equal(normalized.newState.answers.funcoes[0],null);
  assert.equal(normalized.newState.practiceStats.attempted,0);
  assert.equal(normalized.newState.practiceStats.correct,0);
  payload.schemaVersion=99;
  assert.throws(()=>vm.runInContext('elValidateBackup(backup)',runtime),/compatível/);
  payload.schemaVersion=1;
  payload.storage.exataslab_erros='invalido';
  assert.throws(()=>vm.runInContext('elValidateBackup(backup)',runtime),/ausentes/);
});

test('backup de revisao antiga nao reusa escolhas de funcoes',()=>{
  const {runtime}=mockRuntime();
  runtime.backup={app:'ExatasLab',schemaVersion:1,questionBankRevision:'antiga',storage:{
    'exataslab-study-v3':{theme:'dark',answers:{funcoes:[{choice:2}]}},
    exataslab_erros:[]
  }};
  const result=vm.runInContext('elValidateBackup(backup)',runtime);
  assert.equal(Object.hasOwn(result.newState.answers,'funcoes'),false);
});

test('backup restaura questão 4.0.3 e XP sem descartar resposta anterior',async()=>{
 const {runtime,getBlob}=mockRuntime();
 runtime.TOPICS[0].quiz.push({id:'funcoes-403-01',correct:0});runtime.EL_VALID_IDS.add('funcoes-403-01');
 runtime.state.answers.funcoes.push({choice:0,correct:true});runtime.state.earned.push('funcoes-403-01');runtime.state.xp=20;
 vm.runInContext('elExportProgress()',runtime);runtime.backup=JSON.parse(await getBlob().text());
 const restored=vm.runInContext('elValidateBackup(backup)',runtime);
 assert.equal(restored.newState.answers.funcoes[0].choice,2);assert.equal(restored.newState.answers.funcoes[1].choice,0);assert.equal(restored.newState.xp,20);assert.ok(restored.newState.earned.includes('funcoes-403-01'));
});
