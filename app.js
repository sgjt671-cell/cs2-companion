// Granadas e táticas: radar, vídeo, ficha e a página do mapa
const D=window.DADOS,$=s=>document.querySelector(s),P={};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const TIPO={smoke:'Smoke',flash:'Flash',molotov:'Molotov',he:'HE'},TIC={smoke:'cloud',flash:'zap',molotov:'flame',he:'bomb'};
const FUN=['Entry','Trade','Suporte','Lurker','AWP'],DIF={easy:'fácil',medium:'média',hard:'difícil'},LADO={t:'TR',ct:'CT'};
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('cs2-'+k))??d}catch{return d}},gravar=(k,v)=>{try{localStorage.setItem('cs2-'+k,JSON.stringify(v))}catch{}};
for(const[m,x]of Object.entries(D))for(const g of x.g)g.m=m;
// Onde fica o botão de cada área no radar (Nuke tem um B em cada andar)
const AREAS={mirage:{A:[560,785],Meio:[590,455],B:[150,335]},inferno:{A:[862,690],Meio:[580,750],B:[505,215]},cache:{A:[300,235],Meio:[640,560],B:[300,870]},vertigo:{A:[770,640],Meio:[440,470],B:[160,235]},nuke:{A:[665,545],Fora:[770,640],Rampa:[690,395],B:[440,500]},dust2:{A:[770,100],Meio:[600,470],B:[165,85]}},ORD=['A','Meio','B','Fora','Rampa'];
const noArea=a=>({A:'Bomb A',B:'Bomb B',Meio:'Meio',Fora:'Fora',Rampa:'Rampa'})[a]||'Mapa todo';
let S={mapa:'mirage',lado:'t',area:'A',tipo:'',qtd:'e',...ler('estado',{})};if(!D[S.mapa])S.mapa='mirage';
let fav=new Set(ler('fav',[])),sei=new Set(ler('sei',[])),nomes=ler('nomes',['','','','','']),sel=null,tsel='',lento=false,andar=null;
// Até aqui (celular e tablet em pé) a ficha abre por cima; acima disso fica ao lado da lista
const FONE=matchMedia('(max-width:899px),(max-height:480px)');
const M=()=>D[S.mapa],ch=g=>g.m+'/'+g.id,ach=(id,m=S.mapa)=>D[m].g.find(g=>g.id===id),nomeG=g=>`${TIPO[g.t]} ${g.alvo}`;
const serve=(g,l)=>g.s===l||g.s==='both';
const marcaSei=k=>{sei.has(k)?sei.delete(k):sei.add(k);gravar('sei',[...sei]);publica();return sei.has(k)};
const topoPag=(t,p,extra='')=>`<div class="topo">${p?`<button class="qd" data-ir="${p}" aria-label="Voltar">${ic('chevron-left')}</button>`:''}<h1>${t}</h1>${extra}</div>`;
const H2=(t,x='')=>`<div class="hh"><h2>${t}</h2>${x}</div>`;
const mais=(itens,t='Mais opções')=>`<details class="mais"><summary aria-label="${t}">${ic('ellipsis')}</summary><div>${itens.join('')}</div></details>`;

/* ---------- Radar ---------- */
function rad(gs,{hi=null,areas=false,foco=false,low=null,m=gs[0]?.m||S.mapa,toca=false,cobre=false,fora=[]}={}){
 const lo=low??(D[m].low&&gs.length>0&&gs.filter(g=>g.low).length*2>gs.length),l=gs.filter(g=>!!g.low===!!lo),pts=l.flatMap(g=>[g.p,g.q]);let vb=D[m].vb;
 if(foco&&pts.length){const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]),a=Math.min(...xs),b=Math.max(...xs),c=Math.min(...ys),d=Math.max(...ys),t=Math.max(b-a,d-c,260)+150;vb=`${Math.round((a+b-t)/2)} ${Math.round((c+d-t)/2)} ${Math.round(t)} ${Math.round(t)}`}
 const linhas=l.length<=10,pt=(g,fraco)=>{const[x,y]=g.p,[u,v]=g.q,on=!hi||hi===g;return`<g ${toca&&!fraco?`class="pt" data-g="${esc(g.id)}"`:''} style="color:var(--${g.t})" opacity="${fraco?.28:on?1:.55}">${fraco||!(linhas||on&&hi)?'':`<path d="M${x} ${y}Q${Math.round((x+u)/2+(v-y)*.18)} ${Math.round((y+v)/2-(u-x)*.18)} ${u} ${v}" fill="none" stroke="currentColor" stroke-width="6" stroke-dasharray="2 13" stroke-linecap="round"/><circle cx="${x}" cy="${y}" r="11" fill="#12171a" stroke="currentColor" stroke-width="6"/>`}<circle cx="${u}" cy="${v}" r="${fraco?14:hi===g?34:24}" fill="currentColor"/>${toca&&!fraco?`<circle cx="${u}" cy="${v}" r="46" fill="transparent"/>`:''}</g>`};
 const tem=new Set(areas?D[m].g.filter(g=>serve(g,S.lado)).map(g=>g.a):[]);
 const bots=areas?Object.entries(AREAS[m]).filter(([a])=>tem.has(a)).map(([a,[x,y]])=>{const w=54+22*a.length,on=S.area===a;return`<g class="ar" data-area="${a}" role="button" tabindex="0" aria-label="${noArea(a)}" aria-pressed="${on}"><rect x="${x-Math.max(w,110)/2}" y="${y-55}" width="${Math.max(w,110)}" height="110" fill="transparent"/><rect x="${x-w/2}" y="${y-37}" width="${w}" height="74" rx="14" fill="${on?'#eef2f3':'#12171ad9'}"/><text x="${x}" y="${y+17}" text-anchor="middle" font-size="50" fill="${on?'#14181a':'#eef2f3'}">${a}</text></g>`}).join(''):'';
 return`<svg class="rad" viewBox="${vb}" preserveAspectRatio="xMidYMid ${cobre?'slice':'meet'}" ${areas?'role="group" aria-label="Radar: toque numa área"':'aria-hidden="true"'}><image href="radars/${m}${lo?'-lower':''}.webp" width="1024" height="1024"/>${fora.filter(g=>!!g.low===!!lo).map(g=>pt(g,1)).join('')}${[...l].sort((a,b)=>(a===hi)-(b===hi)).map(g=>pt(g)).join('')}${bots}</svg>`}
// Capa: foto de onde a granada cai (CSNADES), da mira (Smokes.fyi) ou o pedaço do radar
const capa=g=>g.src==='CSNADES.gg'&&g.f?`<img class="cp" loading="lazy" src="${esc(g.f.replace('lineup.webp','thumbnail.webp'))}" alt="">`:g.f?`<img loading="lazy" src="${esc(g.f)}" alt="">`:rad([g],{foco:true,cobre:true});
const linha=(g,{at=false,mapa=false}={})=>`<button class="gl" data-g="${esc(g.id)}" data-m="${g.m}" aria-pressed="${at}"><span class="th">${capa(g)}</span><span><b>${esc(nomeG(g))}</b><small>${mapa?D[g.m].nome+', ':''}${g.meu?'Sua, ':g.dono?'Do time, ':''}de ${esc(g.de)}</small></span><span class="mk">${fav.has(ch(g))?ic('star','fv'):''}${sei.has(ch(g))?ic('check','ok'):''}</span></button>`;
const cartao=g=>`<button class="tc" data-g="${esc(g.id)}" data-m="${g.m}">${capa(g)}${sei.has(ch(g))?`<u>${ic('check')}</u>`:''}<b>${esc(nomeG(g))}</b></button>`;

/* ---------- Vídeo ---------- */
function video(g){
 if(g.em)return`<div class="vd"><iframe src="${esc(g.em)}" title="Vídeo da granada" allow="autoplay; fullscreen; encrypted-media; picture-in-picture" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
 if(!g.v.length)return`<div class="vd semv">${rad([g],{foco:true,cobre:true})}</div>${g.url&&(g.meu||g.dono)?`<a class="b2 abrev" href="${esc(g.url)}" target="_blank" rel="noopener">${ic('play')}Abrir o vídeo</a>`:''}<p class="mu">${g.url&&(g.meu||g.dono)?'':'Esta granada ainda não tem vídeo.'} Anel: onde você fica. Círculo: onde cai.</p>`;
 return`<div class="vd"><video autoplay muted loop playsinline preload="auto" ${g.f?`poster="${esc(g.f)}"`:''} data-act="pausa">${g.v.map(u=>`<source src="${esc(u)}" type="video/${u.includes('.webm')?'webm':'mp4'}">`).join('')}</video><img class="foto" alt="Foto da mira" hidden><svg class="mira" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v11M20 25v11M4 20h11M25 20h11" stroke="#000" stroke-width="5"/><path d="M20 4v11M20 25v11M4 20h11M25 20h11" stroke="#3dff6e" stroke-width="2.5"/></svg>
 <button class="v0" data-act="pausa" aria-label="Tocar" hidden>${ic('play')}</button><button class="v3" data-act="lento" aria-pressed="${lento}" aria-label="Câmera lenta">0,5x</button><button class="v5" data-act="foto" aria-pressed="false">${ic('image')}Foto da mira</button><button class="v4" data-act="ampliar" aria-label="Tela cheia">${ic('maximize')}</button>
 <div class="msg" hidden><b>O vídeo não carregou.</b><span>Confira a internet ou abra na página original.</span><a href="${esc(g.url)}" target="_blank" rel="noopener">Abrir no ${esc(g.src)}</a><button data-act="denovo">Tentar de novo</button></div></div>
 ${g.c?`<div class="sg">${[['start','Posição'],['aim','Mira'],['throw','Arremesso'],['result','Resultado']].map(([k,n])=>`<button data-seek="${+g.c[k]}"><i><u></u></i>${n}</button>`).join('')}</div>`:'<input class="tempo" type="range" min="0" max="1000" value="0" aria-label="Posição do vídeo">'}`}
const passos=g=>`${g.velho?'<div class="av">O mapa mudou nesta área depois do vídeo. Teste no treino antes de usar.</div>':''}<ol class="ps"><li><b>Onde ficar</b>${g.prep?`<em>${esc(g.prep)}</em>`:''}${esc(g.onde)}</li><li><b>Onde mirar</b>${esc(g.mira)}</li><li><b>Como jogar</b>${esc([g.mov,g.tec].filter(Boolean).join(', '))}${g.det?`<em>${esc(g.det)}</em>`:''}</li></ol>`;
const txSei=g=>sei.has(ch(g))?`${ic('check')}Você já acerta`:'Já acerto';
function ficha(g,dlg){return`<div class="fi"><div class="pal">${video(g)}${dlg?`<button class="v1" data-fecha aria-label="Fechar">${ic('chevron-left')}</button>`:''}<button class="v2" data-act="fav" aria-pressed="${fav.has(ch(g))}" aria-label="Favorita">${ic('star')}</button></div>
 <div class="ti"><h1>${esc(nomeG(g))}</h1><p class="mu">${g.m!==S.mapa||dlg?D[g.m].nome+', ':''}de ${esc(g.de)}${DIF[g.d]?', '+DIF[g.d]:''}</p></div>
 <div class="ac"><button class="bt" data-act="sei" aria-pressed="${sei.has(ch(g))}">${txSei(g)}</button>${mais([g.meu?`<button data-e="editag" data-id="${g.id}">${ic('pencil')}Editar</button>`:'',g.pos?`<button data-act="pos">${ic('copy')}Copiar posição pro treino</button>`:'',g.url?`<a href="${esc(g.url)}" target="_blank" rel="noopener">${ic('external-link')}Abrir no ${esc(g.src)}</a>`:'',g.meu?`<button data-e="apagag" data-id="${g.id}">${ic('trash-2')}Apagar</button>`:''])}</div>
 ${passos(g)}${g.v.length&&g.f?`<button class="lu" data-act="foto"><img loading="lazy" src="${esc(g.f)}" alt=""><span>${ic('image')}Foto da mira</span></button>`:''}
 <p class="mu cr">${g.meu||g.dono?`${g.meu?'Granada sua':`Granada de ${esc(nomeDe(g.dono))}`}${g.src?`, vídeo: ${esc(g.src)}`:''}.`:`${g.alvoEn!==g.alvo||g.deEn?`No jogo: ${esc(g.alvoEn)}${g.deEn?` from ${esc(g.deEn)}`:''}. `:''}${g.v.length?'Vídeo':'Posição'}: ${esc(g.src)}${g.ano?`, ${esc(g.ano)}`:''}.`}</p></div>`}
function ligar(cx,g){cx._g=g;const v=cx.querySelector('video');if(!v)return;v.muted=true;v.playbackRate=lento?.5:1;const msg=cx.querySelector('.msg'),v0=cx.querySelector('.v0'),segs=[...cx.querySelectorAll('.sg button')],tp=cx.querySelector('.tempo'); // cada vídeo guarda o próprio aviso
 const falha=()=>{msg.hidden=false};v.addEventListener('error',falha);const u=v.querySelector('source:last-of-type');u&&u.addEventListener('error',falha);
 v.addEventListener('loadeddata',()=>{msg.hidden=true;v.playbackRate=lento?.5:1});
 v.addEventListener('play',()=>{v0.hidden=true});v.addEventListener('pause',()=>{v0.hidden=false});
 const ini=segs.map(b=>+b.dataset.seek);
 v.addEventListener('timeupdate',()=>{const t=v.currentTime;if(tp){if(document.activeElement!==tp||!v.paused)tp.value=v.duration?t/v.duration*1000:0;return}
  segs.forEach((b,i)=>{const a=i?ini[i]:0,z=ini[i+1]??v.duration??a+1;b.style.setProperty('--f',Math.max(0,Math.min(1,(t-a)/(z-a))));b.toggleAttribute('data-on',t>=a&&t<z)})});
 tp?.addEventListener('input',()=>{mostraFoto(cx,false);if(v.duration)v.currentTime=tp.value/1000*v.duration})}
function mostraFoto(cx,on){const f=cx.querySelector('.foto'),g=cx._g;if(!f)return;if(on&&!f.src)f.src=g.f;f.hidden=!on;cx.querySelector('.v5').setAttribute('aria-pressed',on);cx.querySelector('video').style.visibility=on?'hidden':''}

/* ---------- Táticas ---------- */
const miniT=t=>{const g=t.f.flatMap(f=>f.g).map(id=>ach(id,t.m||S.mapa)).filter(Boolean);return rad(g,{m:t.m||S.mapa})};
const cartT=(t,sub,attr,at)=>`<button class="tt" ${attr} aria-pressed="${!!at}"><span><b>${esc(t.n)}</b><small>${esc([t.meu?'Sua':t.time?'Do time':'',t.k,sub].filter(Boolean).join(', '))}</small></span>${miniT(t)}</button>`;
const gran1=(id,m)=>{const g=ach(id,m);return`<button class="dis" data-g="${esc(id)}" data-m="${m}" data-sobre style="--c:var(--${g.t})" aria-label="Ver ${esc(nomeG(g))}" title="${esc(nomeG(g))}">${ic(TIC[g.t])}</button>`};
function tatica(t,dlg){const m=S.mapa,g=t.f.flatMap(f=>f.g).map(id=>ach(id,m)),q=quemFaz();
 const ed=`<button data-s="editar" data-id="${esc(t.id)}">${ic('pencil')}Editar</button>`,cp=`<button data-s="copiar" data-id="${esc(t.id)}">${ic('copy')}Copiar e ajustar</button>`,ap=`<button data-s="apagar" data-id="${esc(t.id)}">${ic('trash-2')}Apagar</button>`;
 return`<div class="ta"><div class="mr gd">${rad(g,{foco:true,cobre:true,m})}${dlg?`<button class="v1" data-fecha aria-label="Fechar">${ic('chevron-left')}</button>`:''}</div><div class="fala"><h1>${esc(t.n)}</h1>“${esc(t.call)}”</div>
 <div class="ap">${t.f.map((f,k)=>`<div class="fu"><i class="avt" style="--c:${q[k].cor}">${esc(q[k].ini)}</i><div><b>${FUN[k]}${q[k].nome?` <small>${esc(q[k].nome)}</small>`:''}</b><p>${esc(f.x)||SEMTXT}</p></div><span class="ng">${f.g.map(id=>gran1(id,m)).join('')}</span></div>`).join('')}</div>
 ${t.b?`<div class="pb"><b>Plano B</b>${esc(t.b)}</div>`:''}<div class="ac">${podeUsar()?`<button class="bt" data-usar="${esc(t.id)}">Mandar pro time</button>${mais(t.meu?[ed,cp,ap]:[cp])}`:t.meu?ed.replace('<button','<button class="b2"')+mais([cp,ap]):cp.replace('<button','<button class="b2"')}</div></div>`}

/* ---------- Página do mapa ---------- */
const filtro=(a=S.area)=>{const l=M().g.filter(g=>serve(g,S.lado)&&(!a||g.a===a)&&(!S.tipo||g.t===S.tipo)&&(S.qtd==='t'||S.qtd==='e'&&(g.e||g.meu||g.dono)||S.qtd==='f'&&fav.has(ch(g))));
 return l.sort((x,y)=>!!(y.meu||y.dono)-!!(x.meu||x.dono)||x.velho-y.velho||ORD.indexOf(x.a)-ORD.indexOf(y.a)||y.e-x.e||Object.keys(TIPO).indexOf(x.t)-Object.keys(TIPO).indexOf(y.t))};
const cab=a=>`<div class="cab"><div class="l1">${mapaFixo()?`<h1>${M().nome}</h1>`:`<button class="tm" data-ir="mapas" aria-label="Trocar de mapa, agora ${M().nome}">${M().nome}${ic('chevron-down')}</button>`}<span class="ld">${['t','ct'].map(l=>`<button data-ladog="${l}" aria-pressed="${S.lado===l}">${LADO[l]}</button>`).join('')}</span></div><div class="abs"><button data-ir="granadas" aria-pressed="${a==='g'}">Granadas</button><button data-ir="taticas" aria-pressed="${a==='t'}">Táticas</button></div></div>`;
const areasDe=()=>ORD.filter(a=>M().g.some(g=>g.a===a&&serve(g,S.lado)));
function esqG(){
 if(S.area&&!areasDe().includes(S.area))S.area='A';
 const l=filtro(),todas=M().g.filter(g=>serve(g,S.lado)&&(!S.area||g.a===S.area)&&(!S.tipo||g.t===S.tipo)).length,lo=andar??(M().low&&l.length>0&&l.filter(g=>g.low).length*2>l.length);
 if(!l.includes(sel))sel=l[0]||null;const at=FONE.matches?null:sel,ft=[S.tipo&&TIPO[S.tipo],S.qtd==='t'&&'Todas',S.qtd==='f'&&'Favoritas'].filter(Boolean).join(', ');
 return`<div class="mr">${rad(l,{hi:at,areas:true,toca:true,low:lo,m:S.mapa,fora:filtro('').filter(g=>!l.includes(g))})}${M().low?`<button class="and" data-andar="${lo?0:1}">${lo?'Ver andar de cima':'Ver andar de baixo'}</button>`:''}</div>
 <div class="lis">${H2(noArea(S.area),`<button class="lk" data-s="filtro">${ic('sliders-horizontal')}${ft||'Filtrar'}</button>`)}${l.map(g=>linha(g,{at:g===at})).join('')||`<p class="mu">${S.qtd==='f'?'Nenhuma favorita aqui. Toque na estrela de uma granada pra guardar.':'Nenhuma essencial aqui com esse filtro.'}</p>`}
 ${S.qtd!=='t'&&todas>l.length?`<button class="b2" data-qtd="t">Ver todas daqui (${todas})</button>`:S.qtd==='t'?'<button class="b2" data-qtd="e">Só as essenciais</button>':''}<button class="lk" data-e="novag">${ic('plus')}Adicionar granada</button></div>`}
function esqT(){const l=tatsDe(S.mapa).filter(t=>t.s===S.lado);if(!l.some(t=>t.id===tsel))tsel=l[0].id;
 const np=noPlano(S.mapa,S.lado).length;return`<div class="lis"><div class="mn">${noMenu('clipboard-list',`Plano de jogo${np?`: ${np} ${np===1?'tática':'táticas'}`:''}`,'data-ir="plano"')}</div>${l.map(t=>cartT(t,txtPlacar(naTat(S.mapa,t.id)),`data-t="${esc(t.id)}"`,!FONE.matches&&t.id===tsel)).join('')}<button class="b2" data-s="nova">${ic('plus')}Criar tática</button></div>`}
let detAtual='';
// A ficha da direita só é refeita quando muda a granada, pra o vídeo não recomeçar
function pintaMapa(){gravar('estado',S);const G=tela==='granadas',e=$('#esq'),d=$('#dir'),y=e.scrollTop;e.innerHTML=G?esqG():esqT();e.scrollTop=y;
 if(FONE.matches){d.innerHTML='';return}
 const k=G?'g'+(sel?ch(sel):''):'t'+S.mapa+tsel+podeUsar();if(d.dataset.k===k&&!(!G))return;d.dataset.k=k;d.innerHTML=G?(sel?ficha(sel):''):tatica(tat(S.mapa,tsel));d.scrollTop=0;if(G&&sel)ligar(d,sel)}
P.granadas=()=>`${cab('g')}<div class="d3"><div id="esq"></div><div id="dir" data-cx></div></div>`;
P.taticas=()=>`${cab('t')}<div class="d3"><div id="esq"></div><div id="dir"></div></div>`;
P.mapas=()=>{if(mapaFixo())return P.granadas();return topoPag('Mapas')+`<div class="mapoes">${Object.entries(D).map(([k,x])=>{const e=essDe(k),q=e.filter(g=>sei.has(ch(g))).length;return`<button data-ver="${k}" style="--c:${x.cor}"><img src="radars/${k}.webp" alt=""><b>${x.nome}</b><span>${q} de ${e.length} essenciais</span></button>`}).join('')}</div>`};
function verMapa(m,p='granadas'){if(S.mapa!==m){S.mapa=m;S.area='A';sel=null;tsel='';andar=null}ir(p)}
function abre(id,m){const g=ach(id,m),x=$('#dlg');x.innerHTML=ficha(g,1);if(!x.open)x.showModal();x.scrollTop=0;ligar(x,g);x.focus()}
$('#dlg').addEventListener('close',()=>{$('#dlg').innerHTML='';if(['granadas','mapas'].includes(tela)&&$('#esq'))pintaMapa();else if(['inicio','treino','time','treinotime'].includes(tela))fica()});
function pintaFiltro(){$('#filt').innerHTML=`<div class="topo"><h1>Filtrar</h1><button class="bt" data-fecha>Pronto</button></div><h2>Tipo</h2><div class="chips">${[['','Todos'],...Object.entries(TIPO)].map(([k,n])=>`<button data-tipo="${k}" aria-pressed="${S.tipo===k}">${n}</button>`).join('')}</div><h2>Mostrar</h2><div class="chips">${[['e','Essenciais'],['t','Todas'],['f','Favoritas']].map(([k,n])=>`<button data-qtd="${k}" aria-pressed="${S.qtd===k}">${n}</button>`).join('')}</div><h2>Lugar</h2><div class="chips">${['',...areasDe()].map(a=>`<button data-area="${a}" aria-pressed="${S.area===a}">${noArea(a)}</button>`).join('')}</div>`}
async function copia(txt,b){const a=b.innerHTML;try{await navigator.clipboard.writeText(txt);b.textContent='Copiado'}catch{const p=document.createElement('pre');p.textContent=txt;if(b.nextElementSibling?.tagName!=='PRE')b.after(p);b.textContent='Selecione e copie'}setTimeout(()=>b.innerHTML=a,1800)}

document.addEventListener('error',e=>{if(e.target.matches?.('.th img,.tc img,.hero img,.lu img'))e.target.style.visibility='hidden'},true);

/* ---------- Toques ---------- */
document.addEventListener('click',e=>{
 for(const x of document.querySelectorAll('details.mais[open]'))if(!x.contains(e.target)||e.target.closest('.mais>div'))setTimeout(()=>x.open=false,e.target.closest('[data-act=pos],[data-s=apagar],[data-e=apagag]')?1900:0);
 const b=e.target.closest('button,.pt,.ar,[data-act]');if(!b)return;const d=b.dataset,cx=b.closest('dialog,[data-cx]'),v=cx?.querySelector('video');
 if(d.g){const g=ach(d.g,d.m);if(tela==='granadas'&&$p.contains(b)&&!FONE.matches){sel=g;return pintaMapa()}if(d.tr!==undefined||tela==='treinotime'||hojeTem(g))marcaDia();return abre(d.g,d.m||S.mapa)}
 if(d.t){tsel=d.t;if(FONE.matches){const x=$('#tdlg');x.innerHTML=tatica(tat(S.mapa,tsel),1);x.showModal();x.scrollTop=0;x.focus();return}$('#dir').dataset.k='';return pintaMapa()}
 if(d.ver)return verMapa(d.ver);
 if(d.ladog){S.lado=d.ladog;sel=null;tsel='';andar=null;gravar('estado',S);return fica()}
 if(d.area!==undefined||d.tipo!==undefined||d.qtd){if(d.area!==undefined)S.area=b.matches('.ar')&&S.area===d.area?'':d.area;if(d.tipo!==undefined)S.tipo=d.tipo;if(d.qtd)S.qtd=d.qtd;andar=null;if($('#filt').open)pintaFiltro();pintaMapa();return}
 if(d.andar){andar=+d.andar;return pintaMapa()}
 if('fecha'in d)return b.closest('dialog').close();
 if(d.copia)return copia($('#'+d.copia).textContent,b);
 if(d.seek!==undefined&&v){mostraFoto(cx,false);v.currentTime=+d.seek;v.play().catch(()=>{});return}
 switch(d.act){
  case'pausa':if(cx.querySelector('.foto').hidden)v.paused?v.play().catch(()=>{}):v.pause();else mostraFoto(cx,false);return;
  case'lento':lento=!lento;v.playbackRate=lento?.5:1;return b.setAttribute('aria-pressed',lento);
  case'foto':mostraFoto(cx,cx.querySelector('.foto').hidden);if(b.matches('.lu'))cx.scrollTop=0;return;
  case'ampliar':{const on=cx.querySelector('.vd').classList.toggle('grande');b.innerHTML=ic(on?'minimize':'maximize');b.setAttribute('aria-label',on?'Sair da tela cheia':'Tela cheia');return}
  case'denovo':cx.querySelector('.msg').hidden=true;v.load();v.play().catch(()=>{});return;
  case'pos':return copia(cx._g.pos,b);
  case'sei':{const on=marcaSei(ch(cx._g));b.innerHTML=txSei(cx._g);b.setAttribute('aria-pressed',on);if($('#esq')&&tela==='granadas')pintaMapa();return}
  case'fav':{const k=ch(cx._g);fav.has(k)?fav.delete(k):fav.add(k);gravar('fav',[...fav]);b.setAttribute('aria-pressed',fav.has(k));if($('#esq')&&tela==='granadas')pintaMapa()}}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches?.('.ar')){e.preventDefault();e.target.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
$('#nomes').addEventListener('input',e=>{nomes[+e.target.id[1]]=e.target.value.trim();gravar('nomes',nomes)});
$('#meunome').addEventListener('change',e=>mudaNome(e.target.value));
$('#cfg').addEventListener('close',()=>{pintaNav();if(tela==='taticas')pintaMapa();else if(tela==='inicio'||tela==='time'&&sala)fica()});
$('#tela').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};if(!document.documentElement.requestFullscreen)$('#tela').hidden=true;
FONE.addEventListener('change',()=>{fechaDlg();mostra()});
// Mantém a tela acesa enquanto o site estiver aberto (precisa de https)
let trava;const acende=async()=>{try{if(!document.hidden&&(!trava||trava.released))trava=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',acende);document.addEventListener('pointerdown',acende);acende();
