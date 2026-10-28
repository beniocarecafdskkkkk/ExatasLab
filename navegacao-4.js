/* Navegação 4.0: seis destinos claros, conteúdos agrupados por nível.
   Preserva rotas antigas e dados salvos. */
(()=>{
'use strict';
const $=id=>document.getElementById(id);
const levels=['Iniciante','Intermediário','Avançado'];
const groups=[
{id:'inicio',icon:'⌂',label:'Início'},
{id:'matematica4',icon:'∑',label:'Matemática'},
{id:'fisica4',icon:'⚛',label:'Física'},
{id:'desafios4',icon:'⚡',label:'Desafios'},
{id:'biblioteca4',icon:'📚',label:'Biblioteca'},
{id:'progresso4',icon:'📊',label:'Meu progresso'}];
function areaFor(t){return t.area==='fis'?'fisica4':'matematica4';}
function levelFor(t){const v=(t.level||'').toLowerCase();if(/avançad|avancad|aprofund/.test(v))return 2;if(/intermedi/.test(v))return 1;return 0;}
function itemsFor(id){return TOPICS.filter(t=>areaFor(t)===id);}
function btn(id,title,description,icon='→'){return '<button type="button" class="ex-nav-card" data-topic="'+escapeHTML(id)+'"><span class="ex-nav-card-icon">'+icon+'</span><span><strong>'+escapeHTML(title)+'</strong><small>'+escapeHTML(description||'Abrir conteúdo')+'</small></span><span aria-hidden="true">›</span></button>';}
function renderCategory(id){
const mat=id==='matematica4',title=mat?'Matemática':'Física',list=itemsFor(id);
$('view').innerHTML='<div class="eyebrow">Escolha por onde começar</div><h1>'+title+'</h1><p class="lead">Escolha um nível e abra uma aula. Seu progresso anterior permanece salvo.</p>'+
levels.map((name,i)=>{const topics=list.filter(t=>levelFor(t)===i);return '<section class="ex-nav-section"><h2>'+title+' · '+name+'</h2><div class="ex-nav-grid">'+(topics.length?topics.map(t=>btn(t.id,t.title,t.short,t.icon||'📘')).join(''):'<p class="muted">Novas aulas deste nível serão adicionadas nas próximas expansões.</p>')+'</div></section>';}).join('')+
'<section class="ex-nav-section"><h2>Outros conteúdos</h2><div class="ex-nav-grid">'+btn('complementos','Módulos complementares','Estatística, finanças e outros assuntos','📘')+(mat?btn('graficos','Gráficos interativos','Funções e interpretação visual','📈'):'')+'</div></section>';
}
function renderHub(id){
const configs={
desafios4:{title:'Desafios',intro:'Treine cálculo, raciocínio e velocidade.',cards:[['desafios','Speedrun Matemática','Cronômetro, média e recordes','⚡'],['desafios','Desafio Infinito','Dificuldade progressiva','∞'],['graficos','Gráficos interativos','Pratique interpretação de funções','📈']]},
biblioteca4:{title:'Biblioteca',intro:'Leia histórias, livros e responda questões sobre a leitura.',cards:[['biblioteca','Biblioteca do Conhecimento','Textos e leituras','📚'],['jornadas','Livros e jornadas','Histórias em capítulos e desafios','📖']]},
progresso4:{title:'Meu progresso',intro:'Acompanhe sua evolução e revise o que precisa melhorar.',cards:[['evolucao','Minha evolução','Estatísticas de aprendizagem','📊'],['desempenho','Revisão de erros','Revisite questões antigas','🧠'],['revisao4','Revisão complementar','Revisão espaçada dos módulos','🔁']]}};
const cfg=configs[id];$('view').innerHTML='<div class="eyebrow">ExatasLab 4.0</div><h1>'+cfg.title+'</h1><p class="lead">'+cfg.intro+'</p><div class="ex-nav-grid">'+cfg.cards.map(c=>btn(...c)).join('')+'</div>';
}
function renderNavSimple(){
const nav=$('mainNav');if(!nav)return;
const active=currentView;
nav.innerHTML=groups.map(g=>'<button type="button" class="nav-btn '+(active===g.id?'active':'')+'" data-topic="'+g.id+'"><span class="nav-icon">'+g.icon+'</span><span>'+g.label+'</span></button>').join('');
}
const prevNav=renderNav;
renderNav=function(){prevNav();renderNavSimple();};
const prevApp=renderApp;
renderApp=function(){
if(['matematica4','fisica4','desafios4','biblioteca4','progresso4'].includes(currentView)){
renderNav();renderStats();
if(currentView==='matematica4'||currentView==='fisica4')renderCategory(currentView);else renderHub(currentView);
document.body.classList.remove('sidebar-open');$('menuToggle')?.setAttribute('aria-expanded','false');
return;
}
prevApp();
};
const prevNavigate=navigate;
navigate=function(id){
if(['matematica4','fisica4','desafios4','biblioteca4','progresso4'].includes(id)){
currentView=id;renderApp();window.scrollTo({top:0,behavior:'smooth'});$('view')?.focus({preventScroll:true});return;
}
prevNavigate(id);
};
const style=document.createElement('style');style.textContent='.ex-nav-section{margin:28px 0}.ex-nav-section h2{font-size:1.15rem;margin-bottom:14px}.ex-nav-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,260px),1fr));gap:12px;margin:20px 0}.ex-nav-card{width:100%;display:flex;align-items:center;text-align:left;gap:14px;border:1px solid var(--border,#343b57);background:var(--card,#161b31);color:inherit;border-radius:14px;padding:17px;cursor:pointer;font:inherit}.ex-nav-card:hover,.ex-nav-card:focus-visible{border-color:#8983ff;outline-offset:2px}.ex-nav-card-icon{font-size:1.5rem;min-width:30px}.ex-nav-card span:nth-child(2){display:flex;flex-direction:column;gap:5px;flex:1}.ex-nav-card small{font-size:.83rem;opacity:.75;line-height:1.45}.ex-nav-card>span:last-child{font-size:1.4rem;opacity:.65}';document.head.appendChild(style);
renderApp();
window.__exataslabNavigation4={groups:groups.map(g=>g.id),levelFor};
})();