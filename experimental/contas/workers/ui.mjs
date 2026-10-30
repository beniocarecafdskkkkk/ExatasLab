export const page=nonce=>`<!doctype html><html lang="pt-BR"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ExatasLab — piloto de contas</title>
<style nonce="${nonce}">body{font:18px system-ui;max-width:640px;margin:48px auto;padding:20px;background:#101827;color:#f1f5f9}label{display:block;margin:18px 0}input,button{font:inherit;padding:12px;border-radius:8px}input{display:block;width:90%;margin-top:8px}button{margin:6px;cursor:pointer}pre{white-space:pre-wrap;overflow-wrap:anywhere;background:#1e293b;padding:16px}small{color:#cbd5e1}</style>
<h1>ExatasLab · piloto de contas</h1><p>Teste restrito ao proprietário. Esta página não lê, altera ou sincroniza seu progresso.</p><small>O envio precisa estar habilitado no servidor. A confirmação da solicitação não garante a entrega.</small>
<form id="request"><label>E-mail do piloto<input id="email" type="email" autocomplete="email" maxlength="254" required></label><button>Solicitar código</button></form>
<form id="verify"><label>Código recebido por e-mail<input id="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{8}" maxlength="8" required></label><button>Entrar</button></form>
<button id="me">Consultar sessão</button><button id="logout">Sair</button><pre id="result" role="status" aria-live="polite">Nenhuma operação realizada.</pre>
<script nonce="${nonce}">
const el=id=>document.getElementById(id);
async function api(path,method='POST',data={}) {
 document.querySelectorAll('button').forEach(b=>b.disabled=true);
 try {const r=await fetch(path,{method,credentials:'same-origin',cache:'no-store',headers:{'X-ExatasLab':'auth-pilot',...(method==='POST'?{'Content-Type':'application/json'}:{})},...(method==='POST'?{body:JSON.stringify(data)}:{})}); el('result').textContent=JSON.stringify(await r.json(),null,2);}
 catch {el('result').textContent='Não foi possível conectar. Tente novamente.';}
 finally {document.querySelectorAll('button').forEach(b=>b.disabled=false);}
}
el('request').onsubmit=e=>{e.preventDefault();api('/api/login/request','POST',{email:el('email').value});};
el('verify').onsubmit=e=>{e.preventDefault();const code=el('code').value;el('code').value='';api('/api/login/verify','POST',{email:el('email').value,code});};
el('me').onclick=()=>api('/api/me','GET');
el('logout').onclick=()=>api('/api/logout');
</script></html>`;
