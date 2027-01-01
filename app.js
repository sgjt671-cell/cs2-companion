// Granadas e táticas: listas, ficha com vídeo e radar
const D=window.DADOS,$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const TIPO={smoke:'Smoke',flash:'Flash',molotov:'Molotov',he:'HE'},EF={smoke:'Smoke',flash:'Flash',molotov:'Molotov',he:'HE'};
const FUN=['Entry','Trade','Suporte','Lurker','AWP'],DIF={easy:'fácil',medium:'média',hard:'difícil'};
const ler=(k,d)=>{try{return JSON.parse(localStorage.getItem('cs2-'+k))??d}catch{return d}},gravar=(k,v)=>{try{localStorage.setItem('cs2-'+k,JSON.stringify(v))}catch{}};
for(const [m,x] of Object.entries(D))for(const g of x.g)g.m=m;
let S={mapa:'mirage',modo:'g',lado:'t',area:'',tipo:'',qtd:'e',vista:'v',...ler('estado',{})};
if(!D[S.mapa])S.mapa='mirage';
let fav=new Set(ler('fav',[])),sei=new Set(ler('sei',[])),nomes=ler('nomes',['','','','','']),sel=null,tsel='',lento=false;
const FONE=matchMedia('(max-width:700px),(max-height:480px)');
const M=()=>D[S.mapa],ch=g=>g.m+'/'+g.id,ach=(id,m=S.mapa)=>D[m].g.find(g=>g.id===id);
const bts=(el,itens,v)=>{el.innerHTML=itens.map(([k,n])=>`<button data-v="${esc(k)}" aria-pressed="${k===v}">${esc(n)}</button>`).join('')};
function filtradas(){
 let l=M().g.filter(g=>(g.s===S.lado||g.s==='both')&&(!S.area||g.a===S.area)&&(!S.tipo||g.t===S.tipo));
 if(S.qtd==='e')l=l.filter(g=>g.e);if(S.qtd==='f')l=l.filter(g=>fav.has(ch(g)));
 const o=['A','Meio','Fora','Rampa','B'];
 return l.sort((a,b)=>a.velho-b.velho||o.indexOf(a.a)-o.indexOf(b.a)||b.e-a.e||Object.keys(TIPO).indexOf(a.t)-Object.keys(TIPO).indexOf(b.t))}
const item=g=>`<button class="it" data-g="${esc(g.id)}" aria-pressed="${g===sel}" style="--c:var(--${g.t})"><i></i><span><b>${esc(EF[g.t])} ${esc(g.alvo)}</b><small>de ${esc(g.de)} · ${esc(g.a)}</small></span><span class="st">${fav.has(ch(g))?'★':''}</span></button>`;
function midia(g){
 if(!g.v.length)return radar([g],g,g.low);
 return `<div class="midia" data-toque><video autoplay muted loop playsinline preload="auto">${g.v.map(u=>`<source src="${esc(u)}" type="video/${u.includes('.webm')?'webm':'mp4'}">`).join('')}</video><img class="foto" alt="Foto da mira" hidden><svg class="mira" viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4v11M20 25v11M4 20h11M25 20h11" stroke="#000" stroke-width="5"/><path d="M20 4v11M20 25v11M4 20h11M25 20h11" stroke="#3dff6e" stroke-width="2.5"/></svg><div class="msg" hidden><b>O vídeo não carregou.</b><span>Confira a internet do tablet ou abra na página original.</span><a href="${esc(g.url)}" target="_blank" rel="noopener">Abrir no ${esc(g.src)}</a><button data-act="denovo">Tentar de novo</button></div></div>
 <div class="ctl">${g.c?[['start','1 Posição'],['aim','2 Mira'],['throw','3 Arremesso'],['result','4 Resultado']].map(([k,n])=>`<button data-seek="${+g.c[k]}">${n}</button>`).join(''):'<button data-seek="0">Do começo</button>'}<button data-act="pausa">Pausar</button><button data-act="lento" aria-pressed="${lento}">Lento 0,5x</button><button data-act="foto" aria-pressed="false">Foto da mira</button><button data-act="ampliar">Ampliar</button></div>`}
function radar(l,alvo,low,mapa=S.mapa){
 const mp=alvo?alvo.m:mapa,src=`radars/${mp}${low?'-lower':''}.webp`,z=alvo?1.5:1;
 const linhas=l.map(g=>{const [x,y]=g.p,[u,v]=g.q;return `<g class="pt" data-g="${esc(g.id)}" style="color:var(--${g.t})"><line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="currentColor" stroke-width="${3*z}" stroke-dasharray="9 7" opacity=".6"/><circle cx="${u}" cy="${v}" r="${alvo?30:17}" fill="currentColor" opacity=".75"/><circle cx="${x}" cy="${y}" r="${alvo?11:9}" fill="#12171a" stroke="currentColor" stroke-width="5"/><circle cx="${u}" cy="${v}" r="34" fill="transparent"/></g>`}).join('');
 return `<div class="radar"><svg viewBox="${D[mp].vb}" role="img" aria-label="Radar de ${esc(D[mp].nome)}"><image href="${src}" width="1024" height="1024"/>${linhas}</svg></div>`}
function ficha(g,fechar){return `<div class="cab"><div><h2>${esc(EF[g.t])} ${esc(g.alvo)}</h2><p>de ${esc(g.de)}${g.alvoEn!==g.alvo||(g.deEn&&g.deEn!==g.de)?` · no jogo: ${esc(g.alvoEn)}${g.deEn?` from ${esc(g.deEn)}`:''}`:''} · ${DIF[g.d]} · ${g.v.length?'':'sem vídeo · '}<a href="${esc(g.url)}" target="_blank" rel="noopener">${esc(g.src)}</a>${g.ano?` ${esc(g.ano)}`:''}</p></div>
 <button data-act="pos" data-id="${esc(g.id)}">Copiar posição</button><button data-act="fav" data-id="${esc(g.id)}" aria-pressed="${fav.has(ch(g))}">${fav.has(ch(g))?'★ Favorita':'☆ Favoritar'}</button><button data-act="sei" aria-pressed="${sei.has(ch(g))}">${sei.has(ch(g))?'✓ Já acerto':'Já acerto'}</button>${fechar?'<button data-fecha>Fechar</button>':''}</div>${corpo(g)}`}
function corpo(g){
 const arr=[g.mov,g.tec].filter(Boolean).join(', ');
 return `${g.velho?'<div class="av">O mapa mudou nesta área depois do vídeo. Teste no treino antes de usar.</div>':''}
 ${midia(g)}
 <ol class="pas"><li><span>Onde ficar</span>${g.prep?`<em>${esc(g.prep)}</em>`:''}${esc(g.onde)}</li><li><span>Onde mirar</span>${esc(g.mira)}</li><li><span>Como jogar</span>${esc(arr)}${g.det?`<em>${esc(g.det)}</em>`:''}</li></ol>`}
function ligar(cx,g){cx._g=g;const v=cx.querySelector('video');if(!v)return;v.muted=true;v.playbackRate=lento?.5:1;const msg=cx.querySelector('.msg'); // guarda o aviso deste vídeo, não o do próximo
 const falha=()=>{msg.hidden=false};
 v.addEventListener('error',falha);const u=v.querySelector('source:last-of-type');u&&u.addEventListener('error',falha);
 v.addEventListener('loadeddata',()=>{msg.hidden=true;v.playbackRate=lento?.5:1})}
function tatica(t,fechar){return `<div class="cab"><div><h2>${esc(t.n)}</h2><p>${esc(t.k)} · ${t.s==='t'?'TR':'CT'}${t.pro?` · parecida com a da ${esc(t.pro)}`:''}</p></div>${fechar?'<button data-fecha>Fechar</button>':''}</div>
 <div class="linha">${podeUsar()?`<button class="forte" data-usar="${esc(t.id)}">Usar neste round</button>`:''}${t.meu?`<button data-s="editar" data-id="${esc(t.id)}">Editar</button><button data-s="apagar" data-id="${esc(t.id)}">Apagar</button>`:`<button data-s="copiar" data-id="${esc(t.id)}">Copiar e ajustar</button>`}</div>
 <div class="call">“${esc(t.call)}”</div>
 ${t.f.map((f,k)=>`<div class="fn"><h3>${esc(nomes[k]||FUN[k])}${nomes[k]?`<small>${FUN[k]}</small>`:''}</h3><div><p>${esc(f.x)||SEMTXT}</p>${f.g.length?`<div class="gr">${f.g.map(id=>{const g=ach(id);return `<button data-abre="${esc(id)}" data-m="${S.mapa}" style="--c:var(--${g.t})"><i></i>${esc(EF[g.t])} ${esc(g.alvo)}</button>`}).join('')}</div>`:''}</div></div>`).join('')}
 ${t.b?`<div class="tat"><b>Plano B:</b> ${esc(t.b)}</div>`:''}`}
function desenha(){
 gravar('estado',S);const m=M();document.body.dataset.vista=S.modo==='g'?S.vista:'';document.documentElement.style.setProperty('--ac',m.cor);
 $('#mapas').innerHTML=mapaFixo()?`<h2>${m.nome}</h2>`:Object.entries(D).map(([k,x])=>`<button data-v="${k}" aria-pressed="${k===S.mapa}">${x.nome}</button>`).join('');
 for(const k of['modo','lado','vista'])document.querySelectorAll(`#${k} button`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===S[k]));
 const G=S.modo==='g';for(const k of['area','tipo','qtd','vista'])$('#'+k).hidden=!G;
 if(!G){const l=tatsDe(S.mapa).filter(t=>t.s===S.lado);if(!l.some(t=>t.id===tsel))tsel=l[0].id;
  $('#lista').innerHTML='<button class="nova" data-s="nova">Criar tática</button>'+l.map(t=>`<button class="it" data-t="${esc(t.id)}" aria-pressed="${t.id===tsel}" style="--c:var(--ac)"><i></i><span><b>${esc(t.n)}</b><small>${esc(t.k)}</small></span>${t.meu?'<span class="minha">Minha</span>':'<span></span>'}</button>`).join('');
  $('#det').innerHTML=FONE.matches?'':tatica(tat(S.mapa,tsel));return}
 const ar=[...new Set(m.g.filter(g=>g.s===S.lado||g.s==='both').map(g=>g.a))],od=['A','Meio','B','Fora','Rampa'].filter(a=>ar.includes(a));
 if(S.area&&!od.includes(S.area))S.area='';
 bts($('#area'),[['','Tudo'],...od.map(a=>[a,a])],S.area);
 bts($('#tipo'),[['','Todas'],...Object.entries(TIPO)],S.tipo);
 bts($('#qtd'),[['e','Essenciais'],['t','Completo'],['f','★']],S.qtd);
 const l=filtradas();if(!l.includes(sel))sel=l[0]||null;
 $('#lista').innerHTML=l.length?l.map(item).join(''):`<p class="vazio">${S.qtd==='f'?'Nenhuma favorita aqui. Toque em Favoritar numa granada pra ela aparecer nesta lista.':'Nenhuma essencial com esse filtro.'}</p>${S.qtd==='e'?'<button data-completo>Ver o mapa completo</button>':''}`;
 const d=$('#det');
 if(S.vista==='r'){const up=l.filter(g=>!g.low),lo=l.filter(g=>g.low&&g.low===1);d.innerHTML=(l.length?'<p style="margin:0;color:var(--mut)">Círculo cheio: onde a granada cai. Anel: onde você fica. Toque pra abrir.</p>':'')+radar(up,null,0)+(m.low&&lo.length?'<p style="margin:0;color:var(--mut)">Andar de baixo</p>'+radar(lo,null,1):'')}
 else if(FONE.matches)d.innerHTML='';
 else{d.innerHTML=sel?ficha(sel):'';ligar(d,sel)}
 d.scrollTop=0}
function abre(id,m){const g=ach(id,m),x=$('#dlg');x.innerHTML=ficha(g,1);if(!x.open)x.showModal();x.scrollTop=0;ligar(x,g)}
$('#dlg').addEventListener('close',()=>{$('#dlg').innerHTML=''});
async function copia(txt,b){const a=b.textContent;try{await navigator.clipboard.writeText(txt);b.textContent='Copiado'}catch{const p=document.createElement('pre');p.textContent=txt;if(b.nextElementSibling?.tagName!=='PRE')b.after(p);b.textContent='Selecione e copie'}setTimeout(()=>b.textContent=a,1800)}
document.addEventListener('click',e=>{
 const mi=e.target.closest('[data-toque]');if(mi&&!e.target.closest('.msg'))return amplia(mi);
 const b=e.target.closest('button,.pt');if(!b)return;const d=b.dataset,cx=b.closest('dialog,[data-cx]')||$('#det'),v=cx.querySelector('video');
 const pai=b.parentElement?.id;
 if(pai==='modo'){location.hash=d.v==='t'?'taticas':'granadas';return}
 if(['lado','area','tipo','qtd','vista'].includes(pai)){S[pai]=d.v;desenha();if(pai!=='vista')$('#lista').scrollTop=0;return}
 if(pai==='mapas'){S.mapa=d.v;S.area='';sel=null;tsel='';desenha();$('#lista').scrollTop=0;return}
 if(d.g){if(b.matches('.pt')){if(!b.closest('dialog')&&S.vista==='r')abre(d.g);return}
  sel=ach(d.g);const y=$('#lista').scrollTop;if(S.vista==='r'||FONE.matches){abre(d.g);return}desenha();$('#lista').scrollTop=y;if(innerWidth<=820||innerHeight>innerWidth)$('#det').scrollIntoView();return}
 if(d.t){tsel=d.t;if(FONE.matches){const x=$('#tdlg');x.innerHTML=tatica(tat(S.mapa,tsel),1);x.showModal();x.scrollTop=0;return}
  const y=$('#lista').scrollTop;desenha();$('#lista').scrollTop=y;$('#det').scrollTop=0;return}
 if('completo' in d){S.qtd='t';desenha();return}
 if(d.abre)return abre(d.abre,d.m);
 if('fecha' in d)return b.closest('dialog').close();
 if(d.copia)return copia($('#'+d.copia).textContent,b);
 if(d.seek!==undefined&&v){mostraFoto(cx,false);v.currentTime=+d.seek;v.play().catch(()=>{});cx.querySelector('[data-act=pausa]').textContent='Pausar';return}
 if(d.act==='pausa'){if(v.paused){v.play().catch(()=>{});b.textContent='Pausar'}else{v.pause();b.textContent='Tocar'}}
 if(d.act==='lento'){lento=!lento;v.playbackRate=lento?.5:1;b.setAttribute('aria-pressed',lento)}
 if(d.act==='foto')mostraFoto(cx,cx.querySelector('.foto').hidden);
 if(d.act==='sei'){const on=marcaSei(ch(cx._g));b.textContent=on?'✓ Já acerto':'Já acerto';b.setAttribute('aria-pressed',on)}
 if(d.act==='ampliar')amplia(cx.querySelector('.midia'));
 if(d.act==='denovo'){cx.querySelector('.msg').hidden=true;v.load();v.play().catch(()=>{})}
 if(d.act==='pos')copia(cx._g.pos,b);
 if(d.act==='fav'){const k=ch(cx._g);fav.has(k)?fav.delete(k):fav.add(k);gravar('fav',[...fav]);const on=fav.has(k);b.textContent=on?'★ Favorita':'☆ Favoritar';b.setAttribute('aria-pressed',on);const s=$(`#lista [data-g="${d.id}"] .st`);if(s)s.textContent=on?'★':''}
});
const marcaSei=k=>{sei.has(k)?sei.delete(k):sei.add(k);gravar('sei',[...sei]);return sei.has(k)};
// Em tela cheia, tocar de novo no vídeo volta pra ficha
const amplia=m=>m.classList.toggle('grande');
function mostraFoto(cx,on){const f=cx.querySelector('.foto');if(!f)return;const g=cx._g;if(on&&!f.src)f.src=g.f;f.hidden=!on;cx.querySelector('[data-act=foto]').setAttribute('aria-pressed',on);cx.querySelector('video').style.visibility=on?'hidden':''}
$('#abrecfg').onclick=()=>{$('#meunome').value=ler('nome','');pintaAjustes();$('#nomes').innerHTML=FUN.map((f,i)=>`<label for="n${i}">${f}<input id="n${i}" value="${esc(nomes[i])}" maxlength="16" autocomplete="off"></label>`).join('');$('#cfg').showModal()};
$('#nomes').addEventListener('input',e=>{nomes[+e.target.id[1]]=e.target.value.trim();gravar('nomes',nomes)});
$('#meunome').addEventListener('change',e=>mudaNome(e.target.value));
$('#cfg').addEventListener('close',()=>{if(S.modo==='t')desenha()});
$('#tela').onclick=()=>{document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.().catch(()=>{})};
FONE.addEventListener('change',()=>mostra());if(!document.documentElement.requestFullscreen)$('#tela').hidden=true;
// Mantém a tela do tablet acesa enquanto o site estiver aberto (precisa de https)
let trava;const acende=async()=>{try{if(!document.hidden&&(!trava||trava.released))trava=await navigator.wakeLock?.request('screen')}catch{}};
document.addEventListener('visibilitychange',acende);document.addEventListener('pointerdown',acende);acende();
