import { page } from './ui.mjs';
import { handleProgress } from './progress-api.mjs';
import { cleanupAuthData } from './cleanup.mjs';
const TTL = 600, SESSION_TTL = 3600;
const COOKIE = '__Host-exataslab_session';
const accepted = {message:'Se o endereço estiver autorizado, o código chegará em breve. Aguarde um minuto antes de tentar novamente.'};
class Failure extends Error { constructor(status,message) { super(message); this.status=status; } }
export function email(value) {
  if(typeof value !== 'string' || value.length>254) throw new Failure(400,'E-mail inválido.');
  const e=value.trim().toLowerCase(), parts=e.split('@');
  if(parts.length!==2 || parts[0].length>64 || !/^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+$/.test(parts[0]) || parts[0].startsWith('.') || parts[0].endsWith('.') || parts[0].includes('..') || !parts[1].includes('.') || !parts[1].split('.').every(s=>/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/.test(s))) throw new Failure(400,'E-mail inválido.');
  return e;
}
const hex = a => Array.from(a,x=>x.toString(16).padStart(2,'0')).join('');
const random = () => hex(crypto.getRandomValues(new Uint8Array(32)));
export function code() {
  const a=new Uint32Array(1); do { crypto.getRandomValues(a); } while(a[0]>=4200000000);
  return String(a[0]%100000000).padStart(8,'0');
}
async function digest(secret,value) {
  const key=await crypto.subtle.importKey('raw',new TextEncoder().encode(secret),{name:'HMAC',hash:'SHA-256'},false,['sign']);
  return hex(new Uint8Array(await crypto.subtle.sign('HMAC',key,new TextEncoder().encode(value))));
}
async function body(request) {
  if(request.headers.get('Content-Type')?.split(';')[0].trim()!=='application/json') throw new Failure(415,'Use JSON.');
  const reader=request.body?.getReader(); let bytes=0, chunks=[];
  if(!reader) throw new Failure(400,'JSON inválido.');
  while(true) { const {done,value}=await reader.read(); if(done)break; bytes+=value.length; if(bytes>1024){await reader.cancel();throw new Failure(413,'Pedido muito grande.');} chunks.push(value); }
  const all=new Uint8Array(bytes); let i=0; for(const c of chunks){all.set(c,i);i+=c.length;}
  let v; try {v=JSON.parse(new TextDecoder().decode(all));} catch {throw new Failure(400,'JSON inválido.');}
  if(!v || Array.isArray(v) || typeof v!=='object') throw new Failure(400,'JSON inválido.'); return v;
}
function cookie(token='',ttl=0) {return `${COOKIE}=${token}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${ttl}`;}
function token(request) {const values=(request.headers.get('Cookie')||'').split(';').map(x=>x.trim()).filter(x=>x.startsWith(COOKIE+'=')); return values.length===1 && /^[a-f0-9]{64}$/.test(values[0].slice(COOKIE.length+1)) ? values[0].slice(COOKIE.length+1) : '';}
export function createHandler({send=fetch,clock=()=>Math.floor(Date.now()/1000)}={}) {
 return async function handle(request,env) {
  const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','X-Frame-Options':'DENY','Vary':'Origin'};
  const json=(v,status=200,extra={})=>new Response(JSON.stringify(v),{status,headers:{...headers,'Content-Type':'application/json; charset=utf-8',...extra}});
  try {
    const url=new URL(request.url), origin=env.APP_ORIGIN;
    if(!origin || new URL(origin).origin!==origin || !origin.startsWith('https://') || !env.AUTH_SECRET || env.AUTH_SECRET.length<64 || !env.DB || !env.PILOT_EMAIL) throw new Error('configuration');
    const owner=email(env.PILOT_EMAIL);
    if(url.origin!==origin || url.search || (request.headers.has('Origin') && request.headers.get('Origin')!==origin)) throw new Failure(403,'Origem não permitida.');
    if(request.method==='GET' && url.pathname==='/') {
      const nonce=random(); return new Response(page(nonce),{headers:{...headers,'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':`default-src 'none'; script-src 'nonce-${nonce}'; style-src 'nonce-${nonce}'; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'`}});
    }
    if(!['/api/login/request','/api/login/verify','/api/me','/api/logout','/api/progress','/api/account'].includes(url.pathname)) throw new Failure(404,'Rota inexistente.');
    const allowedMethod=url.pathname==='/api/me'?request.method==='GET':url.pathname==='/api/progress'?['GET','PUT'].includes(request.method):url.pathname==='/api/account'?request.method==='DELETE':request.method==='POST';
    if(!allowedMethod) throw new Failure(405,'Método não permitido.');
    // Same-origin only, including reads. No CORS wildcard or null/file origins.
    if((request.method!=='GET' && request.headers.get('Origin')!==origin) || request.headers.get('X-ExatasLab')!=='auth-pilot' || request.headers.get('Sec-Fetch-Site')==='cross-site') throw new Failure(403,'Origem não permitida.');
    const now=clock(), db=env.DB;
    const hash=v=>digest(env.AUTH_SECRET,v);
    const stmt=(sql,...args)=>db.prepare(sql).bind(...args);
    async function limit(key,max,window) {
      const row=await stmt(`INSERT INTO auth_limits(bucket,start,count) VALUES(?,?,1)
        ON CONFLICT(bucket) DO UPDATE SET start=CASE WHEN start<=? THEN excluded.start ELSE start END,
        count=CASE WHEN start<=? THEN 1 ELSE count+1 END WHERE start<=? OR count<? RETURNING count`,await hash('limit:'+key),now,now-window,now-window,now-window,max).first();
      if(!row)throw new Failure(429,'Limite temporário. Tente mais tarde.');
    }
    const path=url.pathname;
    if(path==='/api/login/request' || path==='/api/login/verify') {
      await limit('ip:'+ (request.headers.get('CF-Connecting-IP')||'unknown'),30,600);
      const data=await body(request), e=email(data.email);
      if(Object.keys(data).some(k=>!['email',...(path.endsWith('verify')?['code']:[])].includes(k))) throw new Failure(400,'Campos inválidos.');
      if(path.endsWith('request')) {
        await limit('global-send',30,3600);
        if(e!==owner) return json(accepted,202);
        await limit('send:'+e,5,3600);
        const c=code(), id=random(), d=await hash(`code:${e}:${id}:${c}`);
        const issued=await stmt(`INSERT INTO auth_challenges(email,id,digest,expires,attempts,sent,ready,claim) VALUES(?,?,?,?,0,?,0,NULL)
          ON CONFLICT(email) DO UPDATE SET id=excluded.id,digest=excluded.digest,expires=excluded.expires,attempts=0,sent=excluded.sent,ready=0,claim=NULL
          WHERE auth_challenges.sent<=? RETURNING id`,e,id,d,now+TTL,now,now-60).first();
        if(!issued) return json(accepted,202);
        try {
          if(env.EMAIL_ENABLED!=='true' || !env.RESEND_API_KEY) throw new Error('disabled');
          const r=await send('https://api.resend.com/emails',{method:'POST',signal:AbortSignal.timeout(10000),headers:{'Authorization':`Bearer ${env.RESEND_API_KEY}`,'Content-Type':'application/json','Idempotency-Key':id},body:JSON.stringify({from:'ExatasLab <onboarding@resend.dev>',to:[owner],subject:'Seu código de acesso ao ExatasLab',text:`Seu código é ${c}. Expira em 10 minutos e funciona uma vez. Se não solicitou, ignore esta mensagem.`})});
          if(!r.ok)throw new Error('delivery');
          const result=await r.json(); if(typeof result.id!=='string' || !result.id) throw new Error('delivery');
          await stmt('UPDATE auth_challenges SET ready=1 WHERE email=? AND id=?',e,id).run();
        } catch {
          await stmt('UPDATE auth_challenges SET ready=0,expires=0 WHERE email=? AND id=?',e,id).run();
        }
        // Same result for unsupported recipient, disabled sending or provider failure.
        return json(accepted,202);
      }
      await limit('verify:'+e,20,600);
      if(typeof data.code!=='string' || !/^[0-9]{8}$/.test(data.code)) throw new Failure(400,'Informe oito dígitos.');
      const challenge=await stmt('SELECT id FROM auth_challenges WHERE email=?',e).first();
      const d=await hash(`code:${e}:${challenge?.id||''}:${data.code}`), t=random(), td=await hash('session:'+t), claim=random();
      const oldDigest=await hash('session:'+token(request));
      // D1 batch is a transaction. Conditional claim + session INSERT prevents double redemption.
      const results=await db.batch([
        stmt(`UPDATE auth_challenges SET attempts=attempts+1,claim=CASE WHEN digest=? THEN ? ELSE NULL END,
          ready=CASE WHEN digest=? THEN 0 ELSE ready END
          WHERE email=? AND id=? AND ready=1 AND expires>? AND attempts<5`,d,claim,d,e,challenge?.id||'',now),
        stmt('INSERT OR IGNORE INTO auth_users(id,email) SELECT ?,email FROM auth_challenges WHERE email=? AND claim=?',crypto.randomUUID(),e,claim),
        stmt(`INSERT INTO auth_sessions(digest,user_id,expires) SELECT ?,u.id,? FROM auth_users u JOIN auth_challenges c ON c.email=u.email WHERE c.email=? AND c.claim=?`,td,now+SESSION_TTL,e,claim),
        stmt('UPDATE auth_challenges SET claim=NULL WHERE email=? AND claim=?',e,claim),
        stmt('DELETE FROM auth_sessions WHERE digest=? AND EXISTS (SELECT 1 FROM auth_sessions WHERE digest=?)',oldDigest,td)
      ]);
      if(!results[2].meta.changes) throw new Failure(401,'Código inválido ou expirado.');
      return json({message:'Sessão iniciada.'},200,{'Set-Cookie':cookie(t,SESSION_TTL)});
    }
    const td=await hash('session:'+token(request));
    if(path==='/api/logout') {await body(request); await stmt('DELETE FROM auth_sessions WHERE digest=?',td).run();return json({message:'Sessão encerrada.'},200,{'Set-Cookie':cookie()});}
    const user=await stmt('SELECT u.id,u.email,s.expires FROM auth_sessions s JOIN auth_users u ON u.id=s.user_id WHERE s.digest=? AND s.expires>?',td,now).first();
    if(!user)throw new Failure(401,'Entre novamente na conta.');
    if(path==='/api/account') {
      const confirmation=await body(request);
      if(Object.keys(confirmation).length!==1 || confirmation.confirm!=='EXCLUIR CONTA')
        throw new Failure(400,'Confirmação de exclusão inválida.');
      await limit('delete-account:'+user.id,3,3600);
      // A transaction ensures the session and backup are deleted together.
      await db.batch([
        stmt('DELETE FROM auth_progress WHERE user_id=?',user.id),
        stmt('DELETE FROM auth_sessions WHERE user_id=?',user.id),
        stmt('DELETE FROM auth_challenges WHERE email=?',user.email),
        stmt('DELETE FROM auth_users WHERE id=?',user.id)
      ]);
      return json({message:'Conta e progresso remoto excluídos. O progresso local não foi alterado.'},200,{'Set-Cookie':cookie()});
    }
    if(path==='/api/progress') {
      if(request.method==='PUT') await limit('progress-write:'+user.id,30,3600);
      return handleProgress({request,db,userId:user.id,now,respond:json});
    }
    return json({user:{id:user.id,email:user.email},expiresAt:user.expires});
  } catch(e) {return json({message:e instanceof Failure?e.message:'Serviço temporariamente indisponível.'},e instanceof Failure?e.status:503);}
 };
}
export default {
  fetch:createHandler(),
  scheduled(controller,env,ctx) {
    if(!env.DB)throw new Error('DB binding missing');
    ctx.waitUntil(cleanupAuthData(env.DB,Math.floor(Date.now()/1000)));
  }
};
