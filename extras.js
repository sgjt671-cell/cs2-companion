// Plano de jogo, treino do time, motivo do round, granadas próprias e ícone na tela inicial
const regrasVelhas=()=>window._rv;
const poeQuieto=(p,v)=>rede.poe(p,v).catch(e=>{console.warn(e);if(negado(e)&&!window._rv){window._rv=true;if(souIGL()&&tela==='time')fica()}});
const avisoRegras=()=>regrasVelhas()&&souIGL()?'<div class="av">Falta colar as regras novas no Firebase. Sem elas, o plano, o treino do time e o motivo do round não chegam nos outros.</div>':'';

// As partes que abrem e fecham lembram como estavam quando a tela é refeita
const ab={};document.addEventListener('toggle',e=>{const k=e.target.dataset?.ab;if(k&&e.target.isConnected)ab[k]=e.target.open},true);
const abre1=(k,pad)=>`data-ab="${k}"${(ab[k]??=!!pad)?' open':''}`;

/* ---------- Granadas próprias: ficam junto das minhas táticas, no aparelho e na nuvem ---------- */
const MOV=['Parado','Andando','Correndo','Agachado'],TEC=['Botão esquerdo','Botão direito','Os dois botões','Pule e solte'];
const https=u=>{try{const x=new URL(String(u).trim());return x.protocol==='https:'?x:null}catch{return null}};
// Descobre de onde é o vídeo e como mostrar ele aqui
function leLink(l){const u=https(l),nada={v:[],em:'',f:null,src:'',url:''};if(!u)return nada;const h=u.hostname.replace(/^(www|m|music)\./,''),url=u.href;
 if(h==='youtu.be'||h==='youtube.com'||h==='youtube-nocookie.com'){const id=h==='youtu.be'?u.pathname.slice(1):u.searchParams.get('v')||u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/)?.[1]||'';
  if(/^[\w-]{11}$/.test(id)){const t=u.searchParams.get('t')||u.searchParams.get('start')||'',p=t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/),s=p?(+p[1]||0)*3600+(+p[2]||0)*60+(+p[3]||0):0;
   return{v:[],em:`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&mute=1&playsinline=1&rel=0&loop=1&playlist=${id}${s?'&start='+s:''}`,f:`https://i.ytimg.com/vi/${id}/mqdefault.jpg`,src:'YouTube',url,ini:s}}}
 if(h==='streamable.com'){const id=u.pathname.match(/^\/(?:e\/)?(\w+)$/)?.[1];if(id)return{v:[],em:`https://streamable.com/e/${id}?autoplay=1&muted=1&loop=1`,f:null,src:'Streamable',url}}
 return{v:/\.(mp4|webm)$/i.test(u.pathname)?[url]:[],em:'',f:null,src:h.slice(0,40),url}}
const par=p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isFinite(n)&&n>=0&&n<=1024)?p.map(Math.round):null;
function limpaGran(o,id){if(!o||!D[o.m]||!TIPO[o.t]||!par(o.p)||!par(o.q)||!/^m-[a-z0-9]{8}$/.test(id))return null;
 const k=leLink(o.l),a=ORD.includes(o.a)?o.a:'Meio',alvo=corta(o.alvo,30)||noArea(a),de=corta(o.de,30)||'um ponto marcado';
 return{id,m:o.m,t:o.t,s:['t','ct','both'].includes(o.s)?o.s:'both',a,e:0,d:'',alvo,alvoEn:alvo,de,deEn:'',onde:corta(o.onde,120)||'No ponto marcado no radar',mira:corta(o.mira,120)||(k.src?'Igual ao vídeo':'Combine com quem criou'),mov:corta(o.mov,30),tec:corta(o.tec,30).toLowerCase(),det:'',prep:'',p:par(o.p),q:par(o.q),low:D[o.m].low&&o.low?1:0,pos:/^setpos(_exact)? [-\d. ]+;\s*setang [-\d. ]+$/.test(o.pos||'')?o.pos:'',c:null,ano:'',velho:0,...k}}
const leGran=(v,id)=>{try{return limpaGran(JSON.parse(v.j).gr,id)}catch{return null}};
const meusIds=()=>Object.entries(meu).filter(([,v])=>v.j&&v.j.startsWith('{"gr"'));
// Junta as minhas e as que o time mandou pela sala com as granadas do site
let chaveGr='';
function registra(){const l=new Map();
 for(const[u,x]of Object.entries(sala?.treino||{}))if(u!==eu&&x.g&&sala.jogadores?.[u]){try{for(const[id,o]of Object.entries(JSON.parse(x.g))){const g=limpaGran(o,id);if(g)l.set(id,{...g,dono:u})}}catch{}}
 for(const[id,v]of meusIds()){const g=leGran(v,id);if(g)l.set(id,{...g,meu:true})}
 const k=JSON.stringify([...l.values()]);if(k===chaveGr)return false;chaveGr=k;
 for(const x of Object.values(D))x.g=x.g.filter(g=>!g.meu&&!g.dono);for(const g of l.values())D[g.m].g.push(g);sel=null;return true}
const GZ=()=>({id:null,l:'',t:'smoke',m:mapaFixo()||S.mapa,s:S.lado,p:null,q:null,low:0,alvo:'',de:'',onde:'',mira:'',mov:'Parado',tec:'Botão esquerdo',pos:''});
let G=ler('rascg',null),gpt='p';const gG=()=>gravar('rascg',G);
// O nome do lugar e a área vêm da granada do site mais perto do ponto tocado
const perto=(k,[x,y],lim)=>{let m=null,d=lim;for(const g of D[G.m].g)if(!g.meu&&!g.dono&&!!g.low===!!G.low){const q=Math.hypot(g[k][0]-x,g[k][1]-y);if(q<d){d=q;m=g}}return m};
function radG(){const c=`var(--${G.t})`,pt=(p,on,cheio)=>p?`<circle cx="${p[0]}" cy="${p[1]}" r="${cheio?26:20}" fill="${cheio?c:'#12171a'}" stroke="${on?'#eef2f3':c}" stroke-width="9"/>`:'';
 const ln=G.p&&G.q?`<path d="M${G.p}L${G.q}" stroke="${c}" stroke-width="7" stroke-dasharray="2 14" stroke-linecap="round"/>`:'';return rad([],{m:G.m,low:G.low}).replace('aria-hidden="true"','id="rg"').replace('</svg>',ln+pt(G.p,gpt==='p')+pt(G.q,gpt==='q',1)+'</svg>')}
const txLink=()=>{if(!G.l.trim())return'YouTube e Streamable tocam aqui dentro. De outros sites, aparece um botão que abre o vídeo.';const k=leLink(G.l),ja=D[G.m].g.find(g=>!g.meu&&g.url===k.url&&g.src!=='CS2-annotations');
 return!k.src?'Esse link não abriu. Copie o endereço inteiro, começando com https.':ja?`Essa já está no site: ${nomeG(ja)}, de ${ja.de}.`:k.em||k.v.length?`${k.src}: o vídeo vai tocar aqui${k.ini?`, a partir de ${Math.floor(k.ini/60)}:${String(k.ini%60).padStart(2,'0')}`:''}.`:`${k.src}: vai aparecer um botão que abre o vídeo.`};
const pills=(attr,l,at)=>`<div class="chips">${l.map(([k,n])=>`<button data-${attr}="${esc(k)}" aria-pressed="${k===at}">${esc(n)}</button>`).join('')}</div>`;
P.granada=()=>{if(!G){G=GZ();gG()}const c=(k,n,mx,dica='')=>`<label class="campo">${n}<input id="g${k}" data-gr="${k}" maxlength="${mx}" autocomplete="off" placeholder="${esc(dica)}" value="${esc(G[k])}"></label>`;
 return topoPag(G.id?'Editar granada':'Adicionar granada','granadas')+`<div class="d2"><div class="cx">${c('l','Link do vídeo',300,'Cole aqui')}<p class="mu" id="txl">${esc(txLink())}</p>
 <div class="campo">Tipo${pills('gt',Object.entries(TIPO),G.t)}</div><div class="campo">Lado${pills('gl',[['t','TR'],['ct','CT'],['both','Os dois']],G.s)}</div>${mapaFixo()||G.id?'':`<div class="campo">Mapa${pills('gm',Object.entries(D).map(([k,x])=>[k,x.nome]),G.m)}</div>`}
 <div class="campo">Como jogar${pills('gv',MOV.map(x=>[x,x]),G.mov)}${pills('gc',TEC.map(x=>[x,x]),G.tec)}</div></div>
 <div class="col"><div class="cx"><div class="chips dois">${[['p','1. Onde você fica'],['q','2. Onde ela cai']].map(([k,n])=>`<button data-gp="${k}" aria-pressed="${gpt===k}">${n}${G[k]?' '+ic('check'):''}</button>`).join('')}</div><div class="mr marca">${radG()}${D[G.m].low?`<button class="and" data-e="andarg">${G.low?'Ver andar de cima':'Ver andar de baixo'}</button>`:''}</div><p class="mu">Toque no mapa pra marcar os dois pontos.</p>
 ${c('alvo','Nome de onde cai',30,'Ex.: Jungle')}${c('de','Nome de onde você fica',30,'Ex.: Rampa A')}</div>
 <details class="cx det" ${abre1('gr',G.onde||G.mira||G.pos)}><summary>Mais detalhes, se quiser</summary>${c('onde','Onde ficar',120,'Ex.: Encostado na caixa')}${c('mira','Onde mirar',120,'Ex.: Ponta da antena')}${c('pos','Posição do treino (getpos)',160,'setpos …;setang …')}</details></div></div>`};
function salvaG(){if(!G.p||!G.q){gpt=G.p?'q':'p';aviso(G.p?'Toque no mapa onde ela cai.':'Toque no mapa onde você fica.');fica();$('.marca').scrollIntoView({block:'center'});return}
 if(G.l.trim()&&!https(G.l)){aviso('Esse link não abriu. Confira o endereço.');$('#gl').focus();return}
 const id=G.id||'m-'+sorteia(8,'abcdefghijkmnpqrstuvwxyz23456789'),{id:_,...o}=G;o.a=perto('q',G.q,1500)?.a||'Meio';if(!limpaGran(o,id))return aviso('Não consegui salvar. Confira os campos.');
 guarda(id,JSON.stringify({gr:o}));registra();publica();S.mapa=o.m;if(o.s!=='both')S.lado=o.s;S.area=o.a;S.tipo='';S.qtd='e';andar=null;sel=ach(id,o.m);G=null;gG();aviso('Granada salva.');ir('granadas')}

/* ---------- O que cada um manda pra sala: o que já acerta e as próprias granadas do mapa ---------- */
let ultTr='',ultPl='';
function publica(){if(!rede||!sala||!jogo()||regrasVelhas())return;const m=mapaFixo(),o={};
 let n=0;for(const[id,v]of meusIds()){const g=leGran(v,id);if(g?.m===m&&n+v.j.length<11000){n+=v.j.length+20;o[id]=JSON.parse(v.j).gr}}
 const x={s:D[m].g.filter(g=>sei.has(ch(g))).map(g=>g.id).join(' ').slice(0,6000)};if(n)x.g=JSON.stringify(o);
 const k=codigo+JSON.stringify([x.s,x.g||'']),at=sala.treino?.[eu];if(k!==ultTr&&!(at&&at.s===x.s&&(at.g||'')===(x.g||''))){ultTr=k;poeQuieto('treino/'+eu,x)}
 if(souIGL())publicaPlano()}

/* ---------- Plano de jogo ---------- */
const FASES=['Pistol','Primeiro armado','Eco ou forçado','Outros rounds'],planoId=m=>'m-plano'+m.slice(0,3);
const vazioP=()=>({t:[[],[],[],[]],ct:[[],[],[],[]]});
function limpaPlano(o,m){const p=vazioP();for(const s of['t','ct'])FASES.forEach((_,i)=>{const l=o?.[s]?.[i];if(Array.isArray(l))p[s][i]=[...new Set(l)].filter(id=>typeof id==='string'&&tat(m,id)?.s===s).slice(0,8)});return p}
const plano=m=>{let o;try{o=JSON.parse(meu[planoId(m)]?.j||'{}').pl}catch{}return limpaPlano(o,m)};
const noPlano=(m,s)=>(s?plano(m)[s]:Object.values(plano(m)).flat()).flat();
function gravaPlano(m,p){guarda(planoId(m),JSON.stringify({pl:p}));if(souIGL())publicaPlano()}
function publicaPlano(){const m=mapaFixo();if(!m||regrasVelhas())return;const pl=plano(m),t={};
 for(const id of new Set([...noPlano(m),...hist().filter(h=>h.mapa===m).map(h=>h.tat)])){const x=minhas(m).find(t=>t.id===id);if(x&&JSON.stringify(t).length<24000)t[id]=JSON.parse(texto(x))}
 const j=JSON.stringify({pl,t});if(!noPlano(m).length&&!Object.keys(t).length&&!sala.plano)return;if(sala.plano?.m===m&&sala.plano.j===j||ultPl===codigo+m+j)return;ultPl=codigo+m+j;poeQuieto('plano',{m,j,ts:Date.now()})}
// Táticas do IGL que chegaram pela sala
let memoT={k:null,o:null};
const planoSala=m=>{const p=sala?.plano;if(p?.m!==m)return null;if(memoT.k!==p.j){let o=null;try{o=JSON.parse(p.j)}catch{}memoT={k:p.j,o}}return memoT.o};
const doTime=m=>Object.entries(planoSala(m)?.t||{}).filter(([id])=>!meu[id]?.j).map(([id,x])=>{const t=limpaTat(x,id);return t&&t.m===m?{...t,meu:false,time:true}:null}).filter(Boolean);
let pf={i:0};
P.plano=()=>{const m=mapaFixo()||S.mapa,s=S.lado,p=plano(m)[s],n=p.flat().length;
 return topoPag('Plano de jogo',podeUsar()?'time':'taticas',`<span class="ld esc">${['t','ct'].map(l=>`<button data-ladog="${l}" aria-pressed="${s===l}">${LADO[l]}</button>`).join('')}</span>`)+(mapaFixo()?'':pills('pm',Object.entries(D).map(([k,x])=>[k,x.nome]),m))+
 `<p class="mu">Separe aqui o que vocês vão jogar no ${D[m].nome}. Na hora do round, aparecem só essas.</p>${n?'':`<button class="b2" data-e="sugere">Montar um plano pra mim</button>`}
 <div class="l2 fs">${FASES.map((f,i)=>`<section class="cx">${H2(f,`<button class="lk" data-e="poef" data-i="${i}">${ic('plus')}Colocar</button>`)}${p[i].map(id=>{const t=tat(m,id);return`<div class="par">${cartT(t,txtPlacar(naTat(m,id)),`data-abret="${esc(id)}" data-m="${m}"`)}<button class="qd" data-e="tiraf" data-i="${i}" data-id="${esc(id)}" aria-label="Tirar ${esc(t.n)} do plano">${ic('x')}</button></div>`}).join('')||'<p class="mu">Nada aqui ainda.</p>'}</section>`).join('')}</div>`};
function pintaPegaT(){const m=mapaFixo()||S.mapa,s=S.lado,q=plano(m)[s][pf.i],x=$('#pega'),y=x.querySelector('.rola')?.scrollTop||0;
 x.innerHTML=`<div class="topo"><div><h1>${FASES[pf.i]}</h1><p class="mu">Toque nas táticas que entram no plano</p></div><button data-fecha class="bt">Pronto</button></div><div class="rola">${tatsDe(m).filter(t=>t.s===s).map(t=>cartT(t,q.includes(t.id)?'no plano':'',`data-e="togf" data-id="${esc(t.id)}"`,q.includes(t.id))).join('')}</div>`;x.querySelector('.rola').scrollTop=y}
// Escolher round: com plano, só o que foi separado; o pistol vai pro fim depois do primeiro round daquele lado
let todasT=false;
function listaPlano(m,s){const p=plano(m)[s];if(todasT||!p.flat().length)return'';const jogou=partida().filter(h=>h.lado===s),ord=jogou.length?[1,2,3,0]:[0,1,2,3];
 return ord.filter(i=>p[i].length).map(i=>`<section>${H2(FASES[i])}<div class="l2">${p[i].map(id=>{const t=tat(m,id),n=jogou.filter(h=>h.tat===id).length;return cartT(t,n?`usada ${n}x hoje`:txtPlacar(naTat(m,id)),`data-usar="${esc(id)}"`)}).join('')}</div></section>`).join('')}

/* ---------- Motivo do round ---------- */
const MOT={p:{gr:'Faltou granada',se:'Entramos separados',tr:'Ninguém trocou',me:'Perdemos o meio',te:'Demoramos',pp:'Perdemos depois de plantar',di:'Faltou dinheiro',mi:'Mira não entrou'},g:{gg:'Granadas certas',ju:'Entramos juntos',tc:'Boas trocas',gm:'Ganhamos o meio',su:'Pegamos de surpresa',in:'Jogada individual'}};
const motsDe=h=>(h.m||'').split(',').filter(x=>MOT[h.g?'g':'p'][x]);
let motOk=0;
function cartMotivo(){const u=partida().slice(-1)[0];if(!souIGL()||regrasVelhas()||!u||ativa()||u.k===motOk||Date.now()-u.ts>9e5)return'';const l=MOT[u.g?'g':'p'],q=motsDe(u);
 return`<section class="cx mot" style="--c:${u.g?'#8fd18a':'#ff8a5c'}">${H2(u.g?'O que funcionou?':'O que faltou?',`<button class="lk" data-e="motok">${q.length?'Pronto':'Pular'}</button>`)}<div class="chips">${Object.entries(l).map(([k,n])=>`<button data-mot="${k}" data-k="${u.k}" aria-pressed="${q.includes(k)}">${n}</button>`).join('')}</div></section>`}
function cartMotivos(h){const c=(g,t)=>{const l=h.filter(x=>!!x.g===g&&motsDe(x).length);if(!l.length)return'';const n={};l.forEach(x=>motsDe(x).forEach(k=>n[k]=(n[k]||0)+1));
  return`<div class="cx lgo"><h2>${t}</h2>${Object.entries(n).sort((a,b)=>b[1]-a[1]).map(([k,v])=>barra(MOT[g?'g':'p'][k],[v,l.length],g?'#8fd18a':'#ff8a5c')).join('')}<p class="mu">Em ${l.length} ${l.length===1?`round ${g?'ganho':'perdido'} com motivo marcado`:`rounds ${g?'ganhos':'perdidos'} com motivo marcado`}.</p></div>`};
 return c(false,'O que mais derruba vocês')+c(true,'O que mais funciona')}

/* ---------- Treino do time ---------- */
// As mais usadas primeiro, depois as do plano do IGL
function foco(m){const n={};hist().filter(h=>h.mapa===m).forEach(h=>n[h.tat]=(n[h.tat]||0)+1);const pl=souIGL()?plano(m):planoSala(m)?.pl||{};
 return[...new Set([...Object.keys(n).sort((a,b)=>n[b]-n[a]),...Object.values(pl).flat(2)])].map(id=>tat(m,id)).filter(Boolean).slice(0,8)}
const funDe=u=>FUN.map((_,k)=>k).filter(k=>sala?.escala?.['f'+k]===u);
const acerta=(u,g)=>u===eu?sei.has(ch(g)):(' '+(sala.treino?.[u]?.s||'')+' ').includes(' '+g.id+' ');
function parte(u,l){const o=new Map();for(const t of l)for(const k of funDe(u))for(const id of t.f[k].g){const g=ach(id,t.m||mapaFixo());if(g)o.set(g,t.n)}return[...o.keys()]}
const abasT=a=>jogo()?`<div class="chips dois">${[['treino','Meu treino'],['treinotime','Treino do time']].map(([k,n])=>`<button data-ir="${k}" aria-pressed="${a===k}">${n}</button>`).join('')}</div>`:'';
P.treinotime=()=>{if(!jogo())return P.treino();const m=mapaFixo(),l=foco(m),fs=funDe(eu),mi=parte(eu,l).sort((a,b)=>sei.has(ch(a))-sei.has(ch(b))),faltam=gente().filter(j=>!funDe(j.id).length);
 const quem=`<details class="cx det" ${abre1('quem',faltam.length)}><summary>Quem faz o quê</summary>${FUN.map((f,k)=>`<div class="campo">${f}<div class="quem">${gente().map(j=>`<button data-fe="${k}" data-u="${esc(j.id)}" style="--c:${corDe(j.id)}" aria-pressed="${sala.escala?.['f'+k]===j.id}">${esc(j.nome)}</button>`).join('')}</div></div>`).join('')}</details>`;
 const vazio=`<div class="cx"><p>${souIGL()?'O treino do time sai das táticas que vocês mais usam e do plano de jogo. Ainda não tem nenhuma.':'O IGL ainda não montou o plano deste mapa. Quando montar, a sua parte aparece aqui.'}</p>${souIGL()?'<button class="bt" data-ir="plano">Montar o plano de jogo</button>':''}</div>`;
 return topoPag(`Treino no ${D[m].nome}`)+abasT('treinotime')+(!l.length?vazio:`<div class="d2"><div class="col"><section>${H2(fs.length?`Sua parte: ${fs.map(k=>FUN[k]).join(' + ')}`:'Sua parte',mi.length?`<span class="am">${mi.filter(g=>sei.has(ch(g))).length} de ${mi.length}</span>`:'')}<div class="lis">${mi.map(g=>linha(g)).join('')||`<p class="mu">${fs.length?'Sua função não joga granada nessas táticas. Leia o que você faz em cada uma.':souIGL()?'Escolha a sua função em Quem faz o quê.':'O IGL ainda não escolheu a sua função.'}</p>`}</div></section>
 <section>${H2('Táticas pra treinar')}<div class="lis">${l.map(t=>cartT(t,txtPlacar(naTat(m,t.id)),`data-abret="${esc(t.id)}" data-m="${m}"`)).join('')}</div></section></div>
 <div class="col"><section>${H2('Como está o time')}<div class="cx lst">${gente().map(j=>{const p=parte(j.id,l),f=p.filter(g=>!acerta(j.id,g)),n=p.length-f.length,fj=funDe(j.id);return`<div class="jt"><i class="avt" style="--c:${corDe(j.id)}">${inicial(j.nome)}</i><div><b>${esc(j.nome)} <small>${fj.map(k=>FUN[k]).join(' + ')||'sem função'}</small></b>${p.length?`<em><u style="width:${n/p.length*100}%;background:${corDe(j.id)}"></u></em><p>${f.length?`Falta: ${f.slice(0,3).map(g=>esc(nomeG(g))).join(', ')}${f.length>3?` e mais ${f.length-3}`:''}`:'Acerta tudo'}</p>`:'<p>Sem granada nessas táticas</p>'}</div><span>${p.length?`${n} de ${p.length}`:''}</span></div>`}).join('')}</div></section>${souIGL()?quem:''}</div></div>`)};

/* ---------- Ícone na tela inicial ---------- */
let convInst=null;const instalado=()=>matchMedia('(display-mode:standalone)').matches||navigator.standalone===true;
addEventListener('beforeinstallprompt',e=>{e.preventDefault();convInst=e;if($('#cfg').open)pintaInst()});
addEventListener('appinstalled',()=>{convInst=null;aviso('Pronto. O ícone está na tela inicial.');if($('#cfg').open)pintaInst();else if(tela==='inicio')fica()});
const comoInst=()=>{const u=navigator.userAgent;return instalado()?'Você já está usando pelo ícone.':convInst?'Abre como um aplicativo, sem a barra do navegador.':/iPhone|iPad/.test(u)?'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.':/SamsungBrowser/.test(u)?'No menu do navegador (três risquinhos), toque em Adicionar página a e depois em Tela inicial.':/Android/.test(u)?'No menu do navegador (três pontinhos), toque em Adicionar à tela inicial.':'No Chrome ou no Edge, use o botão de instalar que aparece no fim da barra de endereço.'};
function pintaInst(){$('#txinst').textContent=comoInst();$('#btinst').hidden=!convInst}
async function instala(){if(!convInst){if(!$('#cfg').open)abreCfg();$('#instalar').scrollIntoView();return}const c=convInst;convInst=null;c.prompt();await c.userChoice;if($('#cfg').open)pintaInst()}
const linkInst=()=>instalado()?'':`<button class="lk" data-e="inst">${ic('smartphone')}Colocar o ícone na tela inicial</button>`;

/* ---------- Toques ---------- */
$('#pag').addEventListener('input',e=>{const k=e.target.dataset.gr;if(k&&G){G[k]=e.target.value;if(k==='l')$('#txl').textContent=txLink();gG()}});
$('#pag').addEventListener('click',e=>{const s=e.target.closest('#rg');if(!s||!G)return;const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(s.getScreenCTM().inverse()),q=[p.x,p.y].map(n=>Math.round(Math.max(0,Math.min(1024,n))));
 const v=perto(gpt,q,70),c=gpt==='p'?'de':'alvo';if(v&&(!G[c]||G[c]===G['_'+c]))G[c]=G['_'+c]=v[c];G[gpt]=q;if(gpt==='p'&&!G.q)gpt='q';gG();fica()});
$('#pega').addEventListener('close',()=>{if(tela==='plano')fica()});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,m=mapaFixo()||S.mapa;
 if(d.gt){G.t=d.gt;gG();return fica()} if(d.gl){G.s=d.gl;gG();return fica()} if(d.gv){G.mov=d.gv;gG();return fica()} if(d.gc){G.tec=d.gc;gG();return fica()} if(d.gp){gpt=d.gp;return fica()}
 if(d.gm){if(d.gm!==G.m){G={...G,m:d.gm,p:null,q:null,low:0};gpt='p'}gG();return fica()}
 if(d.pm){S.mapa=d.pm;S.area='A';sel=null;tsel='';andar=null;gravar('estado',S);return fica()}
 if(d.mot){const h=sala.hist?.['r'+d.k];if(!h)return;const q=motsDe(h);q.includes(d.mot)?q.splice(q.indexOf(d.mot),1):q.push(d.mot);return poe(`hist/r${d.k}/m`,q.join(',')||null)}
 if(d.fe){const f={...(sala.escala||{})},k='f'+d.fe;f[k]===d.u?delete f[k]:f[k]=d.u;return poe('escala',Object.keys(f).length?f:null)}
 switch(d.e){
  case'novag':if(!G||G.id||(mapaFixo()&&G.m!==mapaFixo()))G=GZ();if(!G.p&&!G.q&&!G.l){G.m=m;G.s=S.lado}gpt=G.p?'q':'p';gG();return ir('granada');
  case'editag':{const o=JSON.parse(meu[d.id].j).gr;G={...GZ(),...o,id:d.id};gpt='p';gG();b.closest('dialog')?.close();return ir('granada')}
  case'apagag':if(!b._c){b._c=1;b.textContent='Apagar mesmo?';setTimeout(()=>{b._c=0;b.textContent='Apagar'},3000);return}guarda(d.id,'');registra();publica();b.closest('dialog')?.close();aviso('Granada apagada.');return fica();
  case'salvag':return salvaG();
  case'andarg':G.low=G.low?0:1;G.p=G.q=null;gpt='p';gG();return fica();
  case'poef':pf.i=+d.i;pintaPegaT();return $('#pega').showModal();
  case'togf':case'tiraf':{const p=plano(m),i=d.e==='togf'?pf.i:+d.i,l=p[S.lado][i];if(l.includes(d.id))l.splice(l.indexOf(d.id),1);else if(l.length<8)l.push(d.id);else return aviso('Cabem 8 táticas em cada parte.');gravaPlano(m,p);return d.e==='togf'?pintaPegaT():fica()}
  case'sugere':{const p=plano(m);for(const s of['t','ct']){if(p[s].flat().length)continue;const l=tatsDe(m).filter(t=>t.s===s),q=(...k)=>l.filter(t=>k.includes(t.k)).map(t=>t.id);p[s]=[q('Pistol').slice(0,2),q('Padrão').slice(0,2),q('Eco','Forçado').slice(0,2),q('Exec','Split','Fake','Agressiva','Retake').slice(0,4)]}gravaPlano(m,p);return fica()}
  case'todast':todasT=!todasT;return fica();
  case'motok':motOk=+partida().slice(-1)[0]?.k||0;return fica();
  case'inst':return instala()}
});
