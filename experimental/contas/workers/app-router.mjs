/**
 * FUTURE SAME-ORIGIN INTEGRATION ONLY.
 *
 * This entrypoint can serve the app and API from one hostname after a reviewed
 * deployment. Do not deploy it to the public Worker without explicit approval.
 * Never proxy cookies or tokens between appassets.androidplatform.net and the web.
 */
import authWorker from './worker.mjs';

export default {
  async fetch(request,env,ctx){
    const path=new URL(request.url).pathname;
    if(path==='/api'||path.startsWith('/api/')){
      return authWorker.fetch(request,env,ctx);
    }
    if(!env.ASSETS || typeof env.ASSETS.fetch!=='function'){
      return new Response('Recursos estáticos indisponíveis.',{status:503,headers:{'Cache-Control':'no-store'}});
    }
    return env.ASSETS.fetch(request);
  },
  scheduled(controller,env,ctx){
    return authWorker.scheduled(controller,env,ctx);
  }
};
