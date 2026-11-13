/**
 * ExatasLab — cliente opcional de contas (web, mesma origem).
 *
 * Nenhuma operação de rede é disparada automaticamente. Nunca importa,
 * substitui, mescla ou apaga localStorage sem intervenção explícita.
 * O WebView Android (appassets) não recebe cookies nem tokens pelo JavaScript.
 */
export class AccountServiceError extends Error {
  constructor(message, status=0) { super(message); this.name='AccountServiceError'; this.status=status; }
}

export function createAccountClient({
  origin, fetcher, bridge, confirmAction, confirmPhrase
}) {
  if (typeof origin!=='string' || !/^https:\/\/[^/]+$/.test(origin) ||
      new URL(origin).hostname==='appassets.androidplatform.net') {
    return Object.freeze({supported:false, reason:'A sincronização por conta não está disponível nesta instalação. Use o backup JSON local.'});
  }
  if (typeof fetcher!=='function' || !bridge || typeof bridge.capture!=='function' ||
      typeof bridge.inspect!=='function' || typeof bridge.exportLocal!=='function' ||
      typeof bridge.restore!=='function' || typeof bridge.exportRemote!=='function' || typeof confirmAction!=='function' ||
      typeof confirmPhrase!=='function') throw new Error('Dependências incompletas.');

  async function request(path, method='GET', data) {
    if (!['/api/me','/api/login/request','/api/login/verify','/api/logout','/api/progress','/api/account'].includes(path))
      throw new Error('Caminho não autorizado.');
    const response=await fetcher(origin+path,{
      method, mode:'same-origin', credentials:'same-origin', redirect:'error', cache:'no-store',
      headers:{'X-ExatasLab':'auth-pilot',...(data!==undefined?{'Content-Type':'application/json'}:{})},
      ...(data!==undefined?{body:JSON.stringify(data)}:{})
    });
    let result={};
    try {result=await response.json();} catch { /* 404 da hospedagem estática, por exemplo */ }
    if (!response.ok) {
      const fallback=response.status===404
        ?'O serviço de contas ainda não está habilitado neste endereço.'
        :response.status===401?'Sessão encerrada ou expirada. Entre novamente.'
        :response.status===409?'O progresso na nuvem mudou. Revise os dois backups antes de tentar.'
        :'Não foi possível concluir a operação.';
      throw new AccountServiceError(typeof result.message==='string'?result.message:fallback,response.status);
    }
    return result;
  }

  const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const client={
    supported:true,
    async session(){return request('/api/me');},
    async requestCode(email){
      if(typeof email!=='string'||email.length>254||!emailPattern.test(email)) throw new AccountServiceError('Informe um e-mail válido.');
      return request('/api/login/request','POST',{email});
    },
    async verifyCode(email,code){
      if(typeof email!=='string'||!emailPattern.test(email)||typeof code!=='string'||!/^\d{8}$/.test(code))
        throw new AccountServiceError('Confira o e-mail e o código de oito dígitos.');
      return request('/api/login/verify','POST',{email,code});
    },
    async logout(){return request('/api/logout','POST',{});},
    async remote(){return request('/api/progress');},
    async exportRemote(){
      const remote=await request('/api/progress');
      if(!remote.snapshot)throw new AccountServiceError('Não existe backup na nuvem para exportar.');
      bridge.inspect(remote.snapshot);
      bridge.exportRemote(remote.snapshot);
      return {exported:true,revision:remote.revision};
    },
    async upload() {
      // Capture and validate the existing local state but never change it.
      const snapshot=bridge.capture();
      bridge.inspect(snapshot);
      const remote=await request('/api/progress');
      if(!Number.isSafeInteger(remote.revision)||remote.revision<0) throw new AccountServiceError('Versão da nuvem inválida.');
      if(remote.revision===0) {
        if(!confirmAction('Enviar uma cópia do progresso deste dispositivo para sua conta? Os dados locais serão mantidos.')) return {cancelled:true};
      } else {
        if(!remote.snapshot)throw new AccountServiceError('A conta informa uma revisão, mas não apresenta backup. Substituição bloqueada.');
        const previous=bridge.inspect(remote.snapshot);
        const warning='Sua conta já contém '+previous.xp+' XP, '+previous.completed+
          ' trilhas e '+previous.errors+' erros. Substituir pode apagar essa versão da nuvem. '+
          'Primeiro será solicitado o download de uma cópia remota de segurança.';
        if(!confirmAction(warning)) return {cancelled:true};
        bridge.exportRemote(remote.snapshot);
        if(confirmPhrase('Confirme que salvou o backup remoto. Digite SUBSTITUIR NUVEM:')!=='SUBSTITUIR NUVEM')
          return {cancelled:true};
      }
      return request('/api/progress','PUT',{expectedRevision:remote.revision,snapshot});
    },
    async restore() {
      const remote=await request('/api/progress');
      if(!remote.snapshot || !Number.isSafeInteger(remote.revision) || remote.revision<=0)
        throw new AccountServiceError('Não existe backup na nuvem para restaurar.');
      const preview=bridge.inspect(remote.snapshot);
      const text='Nuvem: '+preview.xp+' XP, '+preview.completed+' trilhas e '+preview.errors+' erros. A restauração substituirá o progresso LOCAL deste dispositivo.';
      if(!confirmAction(text+'\n\nAntes de continuar, vamos exportar uma cópia de segurança dos seus dados locais.')) return {cancelled:true};
      // Export is a user gesture initiated manually; the existing backup helper
      // is responsible for the download and may throw if storage is unavailable.
      bridge.exportLocal();
      if(confirmPhrase('Confira se o arquivo JSON foi salvo. Digite RESTAURAR para substituir os dados locais:')!=='RESTAURAR')return {cancelled:true};
      const latest=await request('/api/progress');
      if(latest.revision!==remote.revision)throw new AccountServiceError('A versão na nuvem mudou. Recomece a comparação.',409);
      bridge.restore(remote.snapshot);
      return {restored:true,revision:remote.revision};
    },
    async deleteAccount() {
      if(!confirmAction('Excluir definitivamente sua conta na nuvem, sessões e backup remoto? O progresso LOCAL deste dispositivo será preservado.'))return {cancelled:true};
      if(confirmPhrase('Digite EXCLUIR CONTA para confirmar a exclusão definitiva:')!=='EXCLUIR CONTA')return {cancelled:true};
      return request('/api/account','DELETE',{confirm:'EXCLUIR CONTA'});
    }
  };
  return Object.freeze(client);
}
