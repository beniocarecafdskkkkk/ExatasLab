import {createAccountClient,AccountServiceError} from './account-client.mjs';

/** Optional account controls. No network calls on page load. */
const bridge=window.ExatasLabBackupBridge;
const client=createAccountClient({
  origin:window.location.origin, fetcher:window.fetch.bind(window), bridge,
  confirmAction:message=>window.confirm(message),
  confirmPhrase:message=>window.prompt(message)
});

function mount(){
  const backup=document.getElementById('backupSection');
  if(!backup||document.getElementById('ex-account-panel'))return;
  const panel=document.createElement('section');
  panel.className='performance-section';
  panel.id='ex-account-panel';
  panel.setAttribute('aria-label','Conta ExatasLab e sincronização');
  panel.innerHTML=[
    '<span class="backup-label">Opcional • experimental</span>',
    '<h2>Conta ExatasLab</h2>',
    '<p class="muted small">Você pode estudar sem conta. Nenhum login, envio ou restauração ocorre automaticamente.</p>',
    '<div id="ex-account-status" class="performance-note" role="status" aria-live="polite">Nenhuma conexão com contas foi solicitada.</div>',
    '<div class="performance-actions"><button class="btn" type="button" data-ex-account="status">Verificar sessão</button></div>',
    '<div><label class="muted small" for="ex-account-email">E-mail</label>',
    '<input id="ex-account-email" type="email" maxlength="254" autocomplete="email" placeholder="seu-email@exemplo.com" style="display:block;max-width:340px;width:100%;margin:8px 0 14px;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--panel-2);color:var(--text)">',
    '<label class="muted small" for="ex-account-code">Código de 8 dígitos</label>',
    '<input id="ex-account-code" type="text" maxlength="8" pattern="[0-9]{8}" inputmode="numeric" autocomplete="one-time-code" placeholder="00000000" style="display:block;max-width:190px;width:100%;margin:8px 0 14px;padding:10px;border:1px solid var(--border);border-radius:8px;background:var(--panel-2);color:var(--text)">',
    '<div class="performance-actions"><button class="btn" type="button" data-ex-account="request">Pedir código</button><button class="btn" type="button" data-ex-account="verify">Entrar com código</button></div></div>',
    '<div class="performance-actions">',
    '<button class="btn" type="button" data-ex-account="preview">Ver progresso na conta</button>',
    '<button class="btn" type="button" data-ex-account="export">Baixar backup da nuvem</button>',
    '<button class="btn" type="button" data-ex-account="upload">Enviar progresso local</button>',
    '<button class="btn" type="button" data-ex-account="restore">Restaurar progresso da conta</button>',
    '<button class="btn" type="button" data-ex-account="logout">Sair da conta</button></div>',
    '<div class="performance-note">Antes de restaurar, faça um backup e confirme a substituição. Versões conflitantes nunca são mescladas automaticamente.</div>',
    '<div class="performance-actions"><button class="btn" type="button" data-ex-account="delete">Excluir minha conta e dados na nuvem</button></div>',
    '<p class="muted small">Cadastros para estudantes ainda dependem da ativação e dos testes do serviço. Pedir código não garante o envio do e-mail.</p>'
  ].join('');
  backup.insertAdjacentElement('afterend',panel);
  const status=panel.querySelector('#ex-account-status');
  if(!client.supported){
    status.textContent=client.reason;
    panel.querySelectorAll('button').forEach(button=>button.disabled=true);
    return;
  }
  const email=()=>panel.querySelector('#ex-account-email').value.trim();
  const code=()=>panel.querySelector('#ex-account-code').value.trim();
  const actions={
    status:async()=>{
      const result=await client.session();
      return 'Conectado: '+result.user.email+'. Sessão válida até '+new Date(result.expiresAt*1000).toLocaleString('pt-BR')+'.';
    },
    request:async()=>{
      const result=await client.requestCode(email());
      return result.message||'Se o e-mail estiver autorizado, confira a caixa de entrada.';
    },
    verify:async()=>{
      await client.verifyCode(email(),code());
      panel.querySelector('#ex-account-code').value='';
      return 'Login concluído. O progresso local não foi alterado.';
    },
    preview:async()=>{
      const remote=await client.remote();
      if(!remote.snapshot)return 'Esta conta ainda não contém progresso na nuvem.';
      const summary=bridge.inspect(remote.snapshot);
      return 'Na nuvem: '+summary.xp+' XP, '+summary.completed+' trilhas, '+summary.answers+' respostas e '+summary.errors+' erros. Revisão '+remote.revision+'.';
    },
    export:async()=>{await client.exportRemote();return 'Download do backup remoto solicitado; confira se o arquivo foi salvo.';},
    upload:async()=>{
      const result=await client.upload();
      return result.cancelled?'Envio cancelado; dados preservados.':'Cópia enviada (revisão '+result.revision+'). Dados locais mantidos.';
    },
    restore:async()=>{
      const result=await client.restore();
      return result.cancelled?'Restauração cancelada; progresso local mantido.':'Progresso restaurado neste dispositivo.';
    },
    logout:async()=>{await client.logout();return 'Sessão encerrada. Progresso local preservado.';},
    delete:async()=>{
      const result=await client.deleteAccount();
      return result.cancelled?'Exclusão cancelada.':'Conta remota excluída. Progresso local preservado.';
    }
  };
  panel.addEventListener('click',async event=>{
    const button=event.target.closest('[data-ex-account]');
    if(!button||!panel.contains(button))return;
    const action=button.dataset.exAccount;
    if(!Object.hasOwn(actions,action))return;
    const buttons=[...panel.querySelectorAll('button')];
    buttons.forEach(b=>b.disabled=true);
    status.textContent='Processando ação solicitada...';
    try{status.textContent=await actions[action]();}
    catch(err){status.textContent=err instanceof Error?err.message:'Falha na operação. Seus dados locais não foram apagados.';}
    finally{buttons.forEach(b=>b.disabled=false);}
  });
}

document.addEventListener('exataslab:accounts-view',mount);
mount();
