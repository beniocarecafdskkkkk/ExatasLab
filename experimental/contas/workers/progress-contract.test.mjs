import {test} from 'node:test';
import assert from 'node:assert/strict';
import {
  validateProgressSnapshot, validateProgressWrite, classifyProgressConflict,
  ProgressValidationError, SNAPSHOT_MAX_BYTES
} from './progress-contract.mjs';

const snapshot=()=>({app:'ExatasLab', schemaVersion:1, questionBankRevision:'audit-2026-v4',
  exportedAt:'2026-10-30T18:00:00.000Z',
  storage:{'exataslab-study-v3':{theme:'dark',completed:[],answers:{},earned:[],xp:0},'exataslab_erros':[]}});

test('accepts a valid manual JSON backup without changing it',()=>{
 const data=snapshot();
 assert.deepEqual(JSON.parse(validateProgressSnapshot(data)),data);
 const out=validateProgressWrite({expectedRevision:0,snapshot:data});
 assert.equal(out.expectedRevision,0);
 assert.deepEqual(JSON.parse(out.serialized),data);
});
test('rejects malformed, missing, unknown or overlarge backups',()=>{
 for(const invalid of [null,{},[],{...snapshot(),schemaVersion:2},
   {...snapshot(),storage:{}},{...snapshot(),storage:{...snapshot().storage,token:'not allowed'}},
   {...snapshot(),storage:{...snapshot().storage,'exataslab-study-v3':{...snapshot().storage['exataslab-study-v3'],xp:NaN}}},
   {...snapshot(),storage:{...snapshot().storage,'exataslab_erros':[null]}},
   {...snapshot(),storage:{...snapshot().storage,'exataslab-study-v3':{...snapshot().storage['exataslab-study-v3'],completed:['x'.repeat(SNAPSHOT_MAX_BYTES)]}}}]) {
   assert.throws(()=>validateProgressSnapshot(invalid),ProgressValidationError);
 }
});
test('strict revision prevents implicit overwrite',()=>{
 assert.equal(classifyProgressConflict({expectedRevision:2,remoteRevision:2}),'write-allowed');
 assert.equal(classifyProgressConflict({expectedRevision:2,remoteRevision:3}),'manual-resolution-required');
 assert.throws(()=>validateProgressWrite({expectedRevision:-1,snapshot:snapshot()}),ProgressValidationError);
 assert.throws(()=>validateProgressWrite({expectedRevision:1,snapshot:snapshot(),force:true}),ProgressValidationError);
});
test('preserves XP and answers exactly (no double-credit or automatic merge)',()=>{
 const data=snapshot();data.storage['exataslab-study-v3'].xp=240;
 data.storage['exataslab-study-v3'].earned=['funcoes:1','funcoes:2'];
 data.storage['exataslab-study-v3'].answers={funcoes:[{choice:1,correct:true}]};
 assert.deepEqual(JSON.parse(validateProgressSnapshot(data)).storage,data.storage);
});
