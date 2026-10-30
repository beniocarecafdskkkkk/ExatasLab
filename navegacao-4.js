/* ExatasLab 4.0 — navegação unificada v2.
 * Camada de apresentação: não reescreve questões, IDs, respostas, backups ou rotas legadas.
 * Carregada APÓS todos os módulos para assumir a renderização do menu sem remover funcionalidades.
 */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const safe = value => escapeHTML(String(value ?? ''));
  const levels = [
    {id:'iniciante',title:'Iniciante',subtitle:'Comece pelas ideias essenciais'},
    {id:'intermediario',title:'Intermediário',subtitle:'Conecte e aplique conceitos'},
    {id:'avancado',title:'Avançado',subtitle:'Aprofunde seu raciocínio'}
  ];
  const navGroups = [
    {id:'inicio',label:'Início',icon:'⌂'},
    {id:'matematica4',label:'Matemática',icon:'∑'},
    {id:'fisica4',label:'Física',icon:'⚛'},
    {id:'desafios4',label:'Desafios',icon:'⚡'},
    {id:'biblioteca4',label:'Biblioteca',icon:'📚'},
    {id:'progresso4',label:'Meu progresso',icon:'📊'}
  ];
  const routeSet = new Set(navGroups.map(item=>item.id));
  const isMath = topic => topic.area === 'mat';
  // Níveis editoriais sugeridos para as trilhas antigas. Não alteram o banco de perguntas.
  const topicLevels = {
    funcoes:'iniciante',geometria:'iniciante',
    trigonometria:'intermediario',progressões:'intermediario',
    combinatoria:'intermediario',probabilidade:'intermediario',
    cinematica:'iniciante',dinamica:'iniciante',
    optica:'intermediario',ondulatoria:'intermediario',
    termodinamica:'intermediario',eletromagnetismo:'avancado'
  };
  const choices = {matematica4:'iniciante',fisica4:'iniciante'};
  let lastExtraArea='matematica4';
  const extraModules=()=>window.__exataslabExtra?.modules||[];
  const norm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('pt-BR');
  const extraLevel=m=>/aprofund|avancad/i.test(norm(m.level))?'avancado':/intermedi/i.test(norm(m.level))?'intermediario':'iniciante';
  const subject=id=>id==='fisica4'?'Física':'Matemática';
  const belongs=(area,id)=>id==='fisica4'?area==='Física':area==='Matemática';
  function routeGroup(id){
    if(routeSet.has(id))return id;
    const topic=TOPICS.find(t=>t.id===id);
    if(topic)return isMath(topic)?'matematica4':'fisica4';
    if(id==='complementos')return lastExtraArea;
    if(['desafios','pratica','graficos'].includes(id))return 'desafios4';
    if(['biblioteca','jornadas'].includes(id))return 'biblioteca4';
    if(['desempenho','evolucao','revisao4'].includes(id))return 'progresso4';
    return 'inicio';
  }
  function closeMenu(){
    document.body.classList.remove('sidebar-open');
    $('menuToggle')?.setAttribute('aria-expanded','false');
  }
  function nav(){
    const root=$('mainNav');if(!root)return;
    const sidebar=$('sidebar');
    const title=sidebar?.querySelector('.side-label');if(title)title.textContent='Explorar';
    const hint=sidebar?.querySelector('.side-note');if(hint)hint.textContent='Seu estudo e suas respostas ficam salvos neste navegador.';
    const active=routeGroup(currentView);
    root.innerHTML=navGroups.map(g=>`<button type="button" class="nav-btn ${active===g.id?'active':''}" data-topic="${g.id}" ${active===g.id?'aria-current="page"':''}><span class="nav-icon" aria-hidden="true">${g.icon}</span><span>${g.label}</span></button>`).join('');
  }
  function card({id,title,detail,icon='→',extra,mode,tag}){
    const attr=extra?`data-nav4-extra="${safe(extra)}"`:mode?`data-nav4-mode="${safe(mode)}"`:`data-topic="${safe(id)}"`;
    return `<button type="button" class="ex4-link" ${attr}><span class="ex4-link-icon" aria-hidden="true">${icon}</span><span class="ex4-link-body"><strong>${safe(title)}</strong><small>${safe(detail)}</small></span>${tag?`<span class="ex4-link-tag">${safe(tag)}</span>`:''}<span class="ex4-chevron" aria-hidden="true">›</span></button>`;
  }
  function categoryEntries(area,level){
    const legacy=TOPICS.filter(t=>(isMath(t)?'matematica4':'fisica4')===area&&(topicLevels[t.id]||'intermediario')===level)
      .map(t=>({id:t.id,title:t.title,detail:t.short,icon:t.icon,tag:state.completed.includes(t.id)?'Concluído':'Aula'}));
    const extras=extraModules().filter(m=>belongs(m.area,area)&&extraLevel(m)===level)
      .map(m=>({extra:m.id,title:m.title,detail:m.context,icon:m.icon,tag:`${Object.keys(state.extraAnswers?.[m.id]||{}).length}/4 questões`}));
    return [...legacy,...extras];
  }
  function category(id){
    const selected=choices[id],name=subject(id),total=levels.reduce((n,l)=>n+categoryEntries(id,l.id).length,0);
    $('view').innerHTML=`<div class="ex4-kicker">Trilhas de aprendizagem</div><h1>${name}</h1><p class="lead">Comece pelo nível que faz sentido para você. As aulas, fórmulas e questões ficam organizadas dentro de cada etapa.</p>
      <div class="ex4-levels" role="group" aria-label="Nível de ${name}">${levels.map(l=>`<button class="ex4-level ${selected===l.id?'selected':''}" type="button" data-nav4-level="${id}:${l.id}" aria-pressed="${selected===l.id}"><strong>${l.title}</strong><small>${categoryEntries(id,l.id).length} módulo(s)</small></button>`).join('')}</div>
      <section class="ex4-collection" aria-live="polite"><div class="ex4-section-top"><div><span class="ex4-kicker">${safe(levels.find(l=>l.id===selected)?.subtitle)}</span><h2>${name} · ${safe(levels.find(l=>l.id===selected)?.title)}</h2></div><span class="ex4-count">${categoryEntries(id,selected).length} disponíveis</span></div>
      <div class="ex4-links">${categoryEntries(id,selected).map(card).join('')||'<div class="ex4-empty">Novos conteúdos serão disponibilizados neste nível nas próximas atualizações.</div>'}</div>${window.ExatasWisdom?.card?.(id,selected)||''}</section>
      <p class="ex4-tip">${total} módulos de ${name} disponíveis atualmente. Os níveis são uma ordem sugerida, não uma prova de conhecimentos.</p>
      ${id==='matematica4'?`<div class="ex4-secondary">${card({id:'graficos',title:'Praticar com gráficos',detail:'Interprete funções por meio de representações visuais',icon:'📈'})}</div>`:''}`;
  }
  function hub(id){
    const sections={
      desafios4:{kicker:'Pratique do seu jeito',title:'Desafios',intro:'Quer treinar a velocidade ou revisar o que estudou? Escolha uma atividade.',cards:[
        {mode:'speed',title:'Speedrun Matemática',detail:'Resolva 5 a 50 contas com cronômetro, precisão e média por resposta.',icon:'⚡',tag:'Tempo'},
        {mode:'infinite',title:'Desafio Infinito',detail:'Acumule acertos e avance para contas mais difíceis.',icon:'∞',tag:'Progressivo'},
        {id:'pratica',title:'Questões e simulados',detail:'Treine questões do currículo e reveja seus erros.',icon:'🎯'},
        {id:'graficos',title:'Desafios com gráficos',detail:'Explore funções e interpretação visual.',icon:'📈'}]},
      biblioteca4:{kicker:'Leia, compreenda e relembre',title:'Biblioteca',intro:'Histórias, livros por capítulos e questões sobre o que você leu.',cards:[
        {id:'biblioteca',title:'Leituras curtas',detail:'Histórias de Matemática e Física com perguntas de compreensão.',icon:'📖'},
        {id:'jornadas',title:'Livros e jornadas',detail:'A Torre das Sete Portas e o guia de O Homem que Calculava.',icon:'📚'}]},
      progresso4:{kicker:'Acompanhe sua trajetória',title:'Meu progresso',intro:'Suas conquistas, seus erros e seus dados ficam reunidos aqui.',cards:[
        {id:'evolucao',title:'Minha evolução',detail:'Histórico de atividade, constância e desenvolvimento.',icon:'📈'},
        {id:'desempenho',title:'Resultados e backup',detail:'Estatísticas detalhadas e cópia de segurança do progresso.',icon:'📊'},
        {id:'pratica',title:'Revisar erros das trilhas',detail:'Retome as questões antigas que precisam de reforço.',icon:'🧠'},
        {id:'revisao4',title:'Revisão complementar',detail:'Questões dos módulos complementares com repetição espaçada.',icon:'🔁'}]}
    };
    const s=sections[id];
    $('view').innerHTML=`<div class="ex4-kicker">${s.kicker}</div><h1>${s.title}</h1><p class="lead">${s.intro}</p><div class="ex4-links ex4-hub-links">${s.cards.map(card).join('')}</div>`;
  }
  function home(){
    const complete=state.completed?.length||0,answers=typeof totalCorrect==='function'?totalCorrect():0;
    const next=TOPICS.find(t=>!state.completed.includes(t.id))||TOPICS[0];
    $('view').innerHTML=`<section class="ex4-welcome"><div class="ex4-kicker">Seu espaço de aprendizagem</div><h1>O que vamos aprender hoje?</h1><p class="lead">Matemática, Física, desafios de cálculo e boas histórias. Tudo em um só lugar, no seu ritmo.</p><div class="ex4-welcome-actions"><button type="button" class="btn primary" data-topic="${safe(next.id)}">▶ Continuar: ${safe(next.title)}</button><button type="button" class="btn" data-topic="desafios4">⚡ Ir para os desafios</button></div></section>
      <div class="ex4-overview"><div><strong>${complete}/${TOPICS.length}</strong><small>Trilhas concluídas</small></div><div><strong>${answers}</strong><small>Respostas corretas nas trilhas</small></div><div><strong>${state.challengeRuns?.length||0}</strong><small>Desafios finalizados</small></div></div>
      <section class="ex4-collection"><div class="ex4-section-top"><h2>Escolha seu caminho</h2></div><div class="ex4-links ex4-hub-links">${[
        {id:'matematica4',title:'Estudar Matemática',detail:'Iniciante, intermediário e avançado',icon:'∑'},
        {id:'fisica4',title:'Estudar Física',detail:'Do movimento à física moderna',icon:'⚛'},
        {id:'desafios4',title:'Treinar com desafios',detail:'Speedrun, Infinito, simulados e gráficos',icon:'⚡'},
        {id:'biblioteca4',title:'Explorar a biblioteca',detail:'Histórias, livros e compreensão de leitura',icon:'📚'}
      ].map(card).join('')}</div></section>
      <div class="ex4-secondary">${card({id:'progresso4',title:'Ver meu progresso',detail:'Evolução, revisão e backup do que já aprendeu',icon:'📊'})}</div>`;
  }
  function search(){
    const q=norm(searchTerm),legacy=TOPICS.filter(t=>norm([t.title,t.short,t.level,t.intuition,...(t.theory||[]).map(section=>section.title+' '+section.body),...(t.formulas||[]).flat(),...(t.examples||[]).map(example=>example.title+' '+example.problem)].join(' ')).includes(q))
      .map(t=>({id:t.id,title:t.title,detail:t.short,icon:t.icon}));
    const extra=extraModules().filter(m=>norm([m.title,m.context,m.area,m.level].join(' ')).includes(q))
      .map(m=>({extra:m.id,title:m.title,detail:`${m.area} · ${m.level}`,icon:m.icon}));
    const other=[{id:'desafios4',title:'Speedrun e Desafio Infinito',detail:'Contas cronometradas e cálculo mental',icon:'⚡'},
      {id:'graficos',title:'Laboratório de gráficos',detail:'Interpretação visual',icon:'📈'},
      {id:'biblioteca4',title:'Biblioteca e histórias',detail:'Leituras e livros',icon:'📚'},
      {id:'progresso4',title:'Revisão e desempenho',detail:'Erros, histórico e backup',icon:'📊'}]
      .filter(x=>norm(x.title+' '+x.detail).includes(q));
    const found=[...legacy,...extra,...other];
    $('view').innerHTML=`<div class="ex4-kicker">Buscar em todo o aplicativo</div><h1>Resultados da busca</h1><p class="lead">${found.length} resultado(s) para “${safe(searchTerm)}”.</p>${found.length?`<div class="ex4-links">${found.map(card).join('')}</div>`:'<div class="ex4-empty">Não encontramos esse assunto. Experimente outro termo, como “funções”, “energia” ou “frações”.</div>'}<button type="button" class="btn" data-action="clear-search" style="margin-top:20px">Limpar busca</button>`;
  }
  // Substitui os menus legados de uma vez: evita adicionar e apagar dezenas de botões a cada tela.
  renderNav=nav;
  const oldDashboard=renderDashboard;
  renderDashboard=function(){
    if(currentView!=='inicio')return oldDashboard();
    if(searchTerm)search();else home();
  };
  const oldApp=renderApp;
  renderApp=function(){
    if(['matematica4','fisica4','desafios4','biblioteca4','progresso4'].includes(currentView)){
      renderNav();renderStats();
      if(currentView==='matematica4'||currentView==='fisica4')category(currentView);else hub(currentView);
      closeMenu();return;
    }
    oldApp();
    // Atalhos de volta por disciplina, sem modificar os conteúdos de estudo.
    const topic=TOPICS.find(t=>t.id===currentView);
    if(topic){const crumb=$('view')?.querySelector('.crumbs [data-topic="inicio"]');
      if(crumb){const id=isMath(topic)?'matematica4':'fisica4';crumb.dataset.topic=id;crumb.textContent=subject(id);}
    }
    // Torna a barra lateral consistente mesmo em telas legadas ou de módulos externos.
    nav();
  };
  const oldNavigate=navigate;
  navigate=function(id){
    if(routeSet.has(id)&&id!=='inicio'){
      // Usa a rota antiga uma vez para interromper corretamente o cronômetro
      // caso a pessoa saia de uma partida em andamento.
      if(currentView==='desafios')oldNavigate('inicio');
      currentView=id;searchTerm='';if($('searchInput'))$('searchInput').value='';
      renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view')?.focus({preventScroll:true});return;
    }
    oldNavigate(id);
  };
  document.addEventListener('click',event=>{
    const level=event.target.closest('[data-nav4-level]');
    if(level){
      const [id,value]=level.dataset.nav4Level.split(':');
      if((id==='matematica4'||id==='fisica4')&&levels.some(x=>x.id===value)){
        choices[id]=value;currentView=id;renderApp();
      }
      return;
    }
    const mode=event.target.closest('[data-nav4-mode]');
    if(mode){
      const type=mode.dataset.nav4Mode;
      if(type!=='speed'&&type!=='infinite')return;
      navigate('desafios');
      $('view')?.querySelector(`[data-d4-mode="${type}"]`)?.click();
      return;
    }
    const extra=event.target.closest('[data-nav4-extra]');
    if(extra){
      const id=extra.dataset.nav4Extra;
      const selected=extraModules().find(m=>m.id===id);
      if(!selected)return;
      lastExtraArea=selected.area==='Física'?'fisica4':'matematica4';
      navigate('complementos');
      const open=Array.from($('view')?.querySelectorAll('[data-ex4-open]')||[]).find(e=>e.dataset.ex4Open===id);
      open?.click();
    }
  });
  const style=document.createElement('style');
  style.id='exataslab-nav-v2';
  style.textContent=`
    .sidebar .side-label{margin-top:22px}
    .sidebar .side-note{font-size:.76rem;line-height:1.55;opacity:.72;padding:11px}
    .sidebar .nav-list{gap:7px}
    .sidebar .nav-btn{padding:12px 11px;min-height:45px;font-size:.92rem}
    .sidebar .nav-btn .nav-icon{font-size:1rem}
    .ex4-kicker{font-size:.75rem;font-weight:800;letter-spacing:.12em;text-transform:uppercase;color:var(--accent);margin-bottom:10px}
    .ex4-welcome{padding:clamp(20px,4vw,36px);border:1px solid var(--border);border-radius:22px;background:var(--panel);margin-bottom:20px}
    .ex4-welcome h1{font-size:clamp(1.7rem,3.5vw,2.6rem);line-height:1.2;margin:0 0 12px}
    .ex4-welcome .lead{max-width:740px}
    .ex4-welcome-actions{display:flex;flex-wrap:wrap;gap:10px;margin-top:22px}
    .ex4-overview{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin:16px 0 28px}
    .ex4-overview>div{border:1px solid var(--border);background:var(--panel);border-radius:15px;padding:16px;display:grid;gap:6px}
    .ex4-overview strong{font-size:1.6rem;line-height:1.2;font-variant-numeric:tabular-nums}
    .ex4-overview small{font-size:.78rem;color:var(--muted);line-height:1.35}
    .ex4-levels{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:28px 0 22px}
    .ex4-level{background:var(--panel);color:var(--text);border:1px solid var(--border);border-radius:13px;padding:16px 12px;text-align:left;display:grid;gap:6px;cursor:pointer;font:inherit}
    .ex4-level strong{font-size:.94rem}.ex4-level small{font-size:.78rem;color:var(--muted)}
    .ex4-level.selected{background:var(--accent-wash);border-color:var(--accent)}
    .ex4-section-top{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:16px}
    .ex4-section-top h2{font-size:1.2rem;margin:0}
    .ex4-count{font-size:.78rem;color:var(--muted)}
    .ex4-collection{margin:20px 0 24px}.ex4-collection .ex4-kicker{margin:0 0 5px}
    .ex4-links{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
    .ex4-link{display:flex;align-items:center;text-align:left;gap:12px;min-width:0;min-height:105px;padding:18px;border:1px solid var(--border);border-radius:16px;background:var(--panel);color:var(--text);cursor:pointer;font:inherit}
    .ex4-link:hover,.ex4-level:hover{border-color:var(--accent)}
    .ex4-link:focus-visible,.ex4-level:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
    .ex4-link-icon{font-size:1.65rem;width:35px;text-align:center;flex:none;line-height:1.2}
    .ex4-link-body{min-width:0;display:flex;flex-direction:column;gap:6px;flex:1}
    .ex4-link-body strong{font-size:.96rem;line-height:1.3}
    .ex4-link-body small{font-size:.78rem;color:var(--muted);line-height:1.45;overflow-wrap:anywhere}
    .ex4-link-tag{font-size:.71rem;color:var(--muted);white-space:nowrap;align-self:flex-start}
    .ex4-chevron{font-size:1.5rem;opacity:.55}
    .ex4-tip{font-size:.8rem;color:var(--muted);margin:0 0 22px}
    .ex4-secondary{max-width:580px;margin:24px 0}.ex4-secondary .ex4-link{min-height:85px}
    .ex4-empty{background:var(--panel);border:1px solid var(--border);border-radius:14px;padding:22px;color:var(--muted)}
    @media(max-width:700px){.ex4-links{grid-template-columns:1fr}.ex4-overview{gap:7px}.ex4-overview>div{padding:12px}.ex4-overview strong{font-size:1.2rem}.ex4-overview small{font-size:.7rem}.ex4-levels{gap:6px}.ex4-level{padding:12px 8px}.ex4-level strong{font-size:.78rem}.ex4-level small{font-size:.7rem}.ex4-link{min-height:88px;padding:14px}}
    @media(max-width:390px){.ex4-levels{grid-template-columns:1fr}.ex4-level{display:flex;align-items:center;justify-content:space-between}}
    @media(prefers-reduced-motion:reduce){.ex4-link,.ex4-level{scroll-behavior:auto}}
  `;
  document.head.appendChild(style);
  window.__exataslabNavigation4={groups:navGroups.map(g=>g.id),topicLevels,categoryEntries,routeGroup};
  renderApp();
})();