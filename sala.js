// Hub, sala do time, táticas do IGL, treino e números
const COR='#e3b04b',ESC='#14181a',SEMTXT='<span class="mut">Sem instrução. Combine com o IGL.</span>',$p=$('#pag'),$r=$('#rod');
// As cinco cores de jogador do CS
const CORES=[['#f0dc4e','Amarelo'],['#c39bf0','Roxo'],['#55cf92','Verde'],['#7dbdf7','Azul'],['#f79d45','Laranja']];
const TIPOS=['Pistol','Eco','Forçado','Exec','Split','Fake','Padrão','Agressiva','Retake'];
let rede=null,sala=null,eu=null,codigo=null,ligado=false,tela='inicio',E={mapa:null,lado:null,tat:null,f:{}},gsel=0,erroSala='',entrando=false,convite=null,verTudo=false;
let minhaCor=ler('cor',0);if(!CORES[minhaCor])minhaCor=0;
const souIGL=()=>!!sala&&sala.igl===eu;
const jogo=()=>D[sala?.jogo?.mapa]?sala.jogo:null,mapaFixo=()=>jogo()?.mapa||null,podeUsar=()=>souIGL()&&!!jogo();
const gente=()=>Object.entries(sala?.jogadores||{}).map(([id,j])=>({id,...j})).sort((a,b)=>(a.ts||0)-(b.ts||0));
const nomeDe=id=>sala?.jogadores?.[id]?.nome||'Alguém que saiu';
const corDe=id=>CORES[sala?.jogadores?.[id]?.cor??Math.max(0,gente().findIndex(j=>j.id===id))%5]?.[0]||CORES[0][0];
const ocupadas=()=>gente().filter(j=>j.id!==eu).map(j=>j.cor);
const ir=t=>{if(location.hash==='#'+t){mostra();$p.scrollTop=0}else location.hash=t};
function aviso(t){$('#aviso')?.remove();const d=document.createElement('div');d.id='aviso';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),4200)}

/* ---------- Partida ---------- */
const nr=k=>+k.slice(1);
const histL=()=>Object.entries(sala?.hist||{}).map(([k,h])=>({k:nr(k),...h})).sort((a,b)=>a.k-b.k),hist=histL;
const partida=()=>jogo()?histL().filter(h=>h.k>jogo().n):[];
// A tática vale até alguém marcar o resultado, cancelar ou trocar o mapa
const ativa=(s=sala)=>{const r=s?.round;return r&&!r.x&&!s.hist?.['r'+r.n]&&s.jogo&&r.n>s.jogo.n?r:null};
const placar=l=>[l.filter(h=>h.g).length,l.length],txtPlacar=([g,n])=>n?`${g} de ${n} ${n===1?'round ganho':'rounds ganhos'}`:'';
const naTat=(m,id)=>placar(hist().filter(h=>h.mapa===m&&h.tat===id));
const ESS=Object.values(D).flatMap(x=>x.g.filter(g=>g.e&&!g.velho)),essDe=m=>m?ESS.filter(g=>g.m===m):ESS;

/* ---------- Minhas táticas: ficam no aparelho e numa chave secreta no Firebase, pra usar em outro aparelho ---------- */
let meu=ler('minhas',{}),livro=ler('livro',null),refLivro=null,nuvem=false;
const corta=(v,n)=>String(v??'').slice(0,n);
function limpaTat(o,id){if(!o||!D[o.m])return null;
 return{id,meu:true,m:o.m,s:o.s==='ct'?'ct':'t',k:TIPOS.includes(o.k)?o.k:'Exec',n:corta(o.n,40)||'Sem nome',call:corta(o.call,120),b:corta(o.b,160),pro:'',
  f:FUN.map((_,i)=>({x:corta(o.f?.[i]?.x,160),g:(Array.isArray(o.f?.[i]?.g)?o.f[i].g:[]).filter(g=>ach(g,o.m)).slice(0,4)}))}}
const texto=t=>JSON.stringify({m:t.m,s:t.s,k:t.k,n:t.n,call:t.call,b:t.b,f:t.f});
const deTexto=(j,id)=>{try{return limpaTat(JSON.parse(j),id)}catch{return null}};
const minhas=m=>Object.entries(meu).filter(([,v])=>v.j).sort((a,b)=>b[1].ts-a[1].ts).map(([id,v])=>deTexto(v.j,id)).filter(t=>t&&(!m||t.m===m));
const tatsDe=m=>[...minhas(m),...D[m].t];
const tat=(m,id)=>D[m]?.t.find(t=>t.id===id)||minhas(m).find(t=>t.id===id);
const tatR=r=>r.t?deTexto(r.t,r.tat):tat(r.mapa,r.tat);
const sorteia=(n,a)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>a[x%a.length]).join('');
function guarda(id,j){meu[id]={j,ts:Date.now()};gravar('minhas',meu);if(!livro){livro=sorteia(20,'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789');gravar('livro',livro)}
 if(refLivro)refLivro.child(id).set(meu[id]).catch(e=>{nuvem=false;console.warn(e)});else ligaLivro()}
async function ligaLivro(){if(!livro||refLivro||!window.FIREBASE_CONFIG)return;const k=livro;
 try{await ligaFb();if(refLivro||livro!==k)return;const ref=refLivro=fb.db.ref('livros/'+k);
  ref.on('value',s=>{nuvem=true;const v=s.val()||{};let mudou=false;
   for(const id of new Set([...Object.keys(v),...Object.keys(meu)])){const a=v[id],b=meu[id];
    if(a&&(!b||a.ts>b.ts)){meu[id]=a;mudou=true}else if(b&&(!a||b.ts>a.ts))ref.child(id).set(b).catch(()=>{})}
   if(mudou){gravar('minhas',meu);if(tela==='taticas')desenha();else if(tela==='escolha')mostra()}
   if($('#cfg').open)pintaAjustes()},e=>{console.warn(e);nuvem=false;refLivro=null})
 }catch(e){console.warn(e)}}

/* ---------- Rede: Firebase de verdade ou time de exemplo, com as mesmas funções ---------- */
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('sem-internet'))};document.head.append(s)});
let fb=null,fbp=null;
// Um login só, mesmo se a sala e as táticas pedirem ao mesmo tempo
const ligaFb=()=>fbp||=(async()=>{const c=window.FIREBASE_CONFIG;
 if(!fb){for(const n of['app','auth','database'])await script(`lib/firebase-${n}-compat.js`);
  if(!firebase.apps.length)firebase.initializeApp(c);fb={db:firebase.database(),au:firebase.auth()};
  if(c.emu){fb.db.useEmulator('127.0.0.1',9000);fb.au.useEmulator('http://127.0.0.1:9099',{disableWarnings:true})}}
 return fb.au.currentUser||await new Promise(r=>{const f=fb.au.onAuthStateChanged(x=>{f();r(x)})})||(await fb.au.signInAnonymously()).user
})().catch(e=>{fbp=null;throw e});
async function firebaseRede(){
 const u=await ligaFb();let ref,con,sai;
 return{uid:u.uid,
  le:async c=>(await fb.db.ref('salas/'+c).once('value')).val(),
  abre(c,nome,ts,cb,on){ref=fb.db.ref('salas/'+c);const eu=ref.child('jogadores/'+u.uid);con=fb.db.ref('.info/connected');sai=eu.child('on').onDisconnect();
   con.on('value',async s=>{on(!!s.val());if(s.val()){await sai.set(false);if(ref)eu.update({nome:ler('nome',nome),cor:minhaCor,on:true,ts}).catch(()=>{})}});
   ref.on('value',s=>cb(s.val()),()=>cb(null))},
  poe:(p,v,c)=>fb.db.ref('salas/'+(c||codigo)+'/'+p).set(v),
  junta:v=>ref.update(v),
  fecha(){sai?.cancel();con?.off();ref?.off();ref=null}}}
function exemploRede(){
 const c=[0,1,2,3,4].filter(x=>x!==minhaCor);
 let d={jogadores:Object.fromEntries(['Bia','Rafa','Teco','Ju'].map((n,i)=>['x'+i,{nome:n,cor:c[i],on:true,ts:i+2}])),hist:{}},cb;const avisa=()=>cb?.(structuredClone(d));
 const por=(p,v)=>{const k=p.split('/'),u=k.pop();let o=d;for(const x of k)o=o[x]??={};v===null?delete o[u]:o[u]=v};
 return{uid:'eu',exemplo:true,le:async()=>d,
  abre(c,nome,ts,f,on){cb=f;on(true);avisa()},poe:async(p,v)=>{por(p,v);avisa()},
  junta:async v=>{for(const[p,x]of Object.entries(v))por(p,x);avisa();if(v.round)[0,1,2,3].forEach(i=>setTimeout(()=>{if(d.round?.n===v.round.n){por('ok/x'+i,v.round.n);avisa()}},1900+i*700))},
  fecha(){cb=null}}}

/* ---------- Entrar, criar e sair ---------- */
const novoCodigo=()=>sorteia(6,'ABCDEFGHJKLMNPQRSTUVWXYZ23456789');
// Sem internet o Firebase espera pra sempre; aqui desiste depois de 12 segundos
const prazo=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('demorou')),12000))]);
const negado=e=>/permission/i.test(e?.code||e?.message||'');
const ERROS={nao:'Não achei essa sala. Confira o código com quem criou.',regras:'O Firebase recusou a entrada. Falta colar as regras novas em Realtime Database > Regras.',net:'Não consegui ligar a sala. Confira a internet e tente de novo.'};
async function entra(c,{criar=false,exemplo=false}={}){
 const nome=ler('nome','');if(!nome||entrando)return;entrando=true;erroSala='';mostra();
 try{
  const rd=exemplo?exemploRede():await prazo(firebaseRede()),ja=criar||exemplo?null:await prazo(rd.le(c));
  if(!criar&&!exemplo&&!ja?.jogadores)throw new Error('nao-achei');
  const ts=ja?.jogadores?.[rd.uid]?.ts||Date.now(),ps=Object.entries(ja?.jogadores||{}).filter(([k])=>k!==rd.uid).map(([,j])=>j);
  // Cor repetida: quem chega depois fica com a próxima livre
  const dono=ps.find(j=>j.cor===minhaCor),livre=CORES.findIndex((_,i)=>!ps.some(j=>j.cor===i));
  if(dono&&livre>=0){minhaCor=livre;gravar('cor',livre);aviso(`${dono.nome} já usa essa cor. Você ficou com ${CORES[livre][1].toLowerCase()}.`)}
  rede=rd;eu=rd.uid;codigo=c;
  await prazo(rd.poe('jogadores/'+eu,{nome,cor:minhaCor,on:true,ts:exemplo?1:ts},c));
  if(criar||exemplo)await prazo(rd.poe('igl',eu,c));
  if(!exemplo)gravar('sala',c);
  rd.abre(c,nome,ts,chegou,on=>{if(ligado!==on){ligado=on;if(sala)pinta()}});
 }catch(e){rede=null;codigo=null;console.warn(e);
  if(e.message==='nao-achei')gravar('sala',null);
  erroSala=e.message==='nao-achei'?ERROS.nao:negado(e)?ERROS.regras:ERROS.net}
 entrando=false;if(!sala)mostra()}
function larga(msg){rede?.fecha();rede=null;sala=null;codigo=null;ligado=false;E={mapa:null,lado:null,tat:null,f:{}};gravar('sala',null);if(msg)aviso(msg);ir('inicio')}
async function sair(){const r=rede,i=souIGL();r.fecha();try{if(i)await r.poe('igl',null);await r.poe('jogadores/'+eu,null)}catch{}larga()}
const fechaDlg=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
function chegou(v){
 if(!rede)return;if(!v?.jogadores?.[eu])return sala?larga('Você saiu da sala.'):undefined;
 const antes=sala,r0=ativa(antes),j0=antes?.jogo;sala=v;const r1=ativa(),j1=jogo();
 if(j1)S.mapa=j1.mapa;
 if(j1&&(!j0||j0.ts!==j1.ts)){E={mapa:j1.mapa,lado:null,tat:null,f:{}};S.area='';sel=null;tsel='';verTudo=false}
 if(r1&&r1.n!==r0?.n){gsel=0;fechaDlg();const m=meus(r1),t=tatR(r1);
  momento({cor:corDe(eu),peq:m.length?`${nomeDe(eu)}, você é`:`${nomeDe(eu)}, você está sem função`,gde:m.length?m.map(k=>FUN[k]).join(' + '):t?.n||'Nova tática',som:'tatica'});return ir('round')}
 if(!antes)return ir('inicio');
 if(j1&&j0?.ts!==j1.ts){fechaDlg();momento({cor:D[j1.mapa].cor,gde:D[j1.mapa].nome,radar:j1.mapa});return ir('inicio')}
 if(r0&&!r1){fechaDlg();const h=v.hist?.['r'+r0.n];if(h){const[g,n]=placar(partida());momento({cor:h.g?'#8fd18a':'#ff8a5c',gde:h.g?'GANHAMOS':'PERDEMOS',fim:`${g} x ${n-g}`,som:h.g?'ganhou':'perdeu'})}else aviso('O IGL cancelou a tática.');return ir('inicio')}
 pinta()}
function mudaNome(v){v=v.trim().slice(0,16);if(!v)return;gravar('nome',v);if(rede)rede.poe('jogadores/'+eu+'/nome',v).catch(()=>{});else mostra()}
function mudaCor(i){if(!CORES[i]||(sala&&ocupadas().includes(i)))return;minhaCor=i;gravar('cor',i);if(rede)rede.poe('jogadores/'+eu+'/cor',i).catch(()=>aviso(ERROS.regras))}

/* ---------- Momentos: tela cheia rápida, som e vibração ---------- */
let som=ler('som',true),au=null,tmom;
document.addEventListener('pointerdown',()=>{try{au||=new(window.AudioContext||window.webkitAudioContext)();if(au.state==='suspended')au.resume()}catch{}});
const NOTAS={tatica:[[392,0],[587,.11],[784,.22]],ganhou:[[523,0],[659,.12],[784,.24],[1047,.36]],perdeu:[[330,0],[247,.18]]};
function toca(q){if(!som||!au||au.state!=='running')return;for(const[f,t]of NOTAS[q]){const o=au.createOscillator(),g=au.createGain(),x=au.currentTime+t;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,x);g.gain.linearRampToValueAtTime(.22,x+.015);g.gain.exponentialRampToValueAtTime(.001,x+.28);o.connect(g).connect(au.destination);o.start(x);o.stop(x+.3)}}
function momento({cor,peq='',gde,fim='',radar:m,som:q}){clearTimeout(tmom);$('#mom')?.remove();const d=document.createElement('div');d.id='mom';d.setAttribute('role','status');d.style.setProperty('--mc',cor);
 d.innerHTML=`${m?`<img src="radars/${m}.webp" alt="">`:''}<div>${peq?`<p>${esc(peq)}</p>`:''}<b>${esc(gde)}</b>${fim?`<strong>${esc(fim)}</strong>`:''}</div>`;d.onclick=()=>d.remove();document.body.append(d);tmom=setTimeout(()=>d.remove(),1900);
 if(q){toca(q);try{navigator.vibrate?.(q==='tatica'?[120,60,120]:200)}catch{}}}

/* ---------- Escalação ---------- */
const LIM={smoke:1,molotov:1,he:1,flash:2},PLU={smoke:'smokes',molotov:'molotovs',he:'HEs',flash:'flashes'};
function problemas(){const t=tat(E.mapa,E.tat),l=[],vazias=t.f.map((_,k)=>k).filter(k=>!E.f['f'+k]);
 if(vazias.length){const c=vazias.filter(k=>t.f[k].g.length);l.push(`Sem ninguém: ${vazias.map(k=>FUN[k]).join(', ')}.${c.length?' Passe as granadas pra outro: a mesma pessoa pode ter duas funções.':''}`)}
 const sobra=gente().filter(j=>j.on&&!Object.values(E.f).includes(j.id));if(sobra.length)l.push(`Sem função: ${sobra.map(j=>j.nome).join(', ')}.`);
 for(const j of gente()){const c={};t.f.forEach((f,k)=>{if(E.f['f'+k]===j.id)f.g.forEach(id=>{const x=ach(id,E.mapa).t;c[x]=(c[x]||0)+1})});
  const q=Object.keys(c).find(x=>c[x]>LIM[x]);if(q)l.push(`${j.nome} ficou com ${c[q]} ${PLU[q]}, e só dá pra levar ${LIM[q]}.`);
  else if(Object.values(c).reduce((a,b)=>a+b,0)>4)l.push(`${j.nome} ficou com mais de 4 granadas, e só dá pra levar 4.`)}
 return l}
function escala(m,id){const t=tat(m,id),ids=gente().filter(j=>j.on).map(j=>j.id),ant=sala.escala||{};E={mapa:m,lado:t.s,tat:id,f:{}};
 t.f.forEach((_,k)=>{const u=ant['f'+k];if(ids.includes(u))E.f['f'+k]=u});
 const livres=ids.filter(u=>!Object.values(E.f).includes(u));t.f.forEach((_,k)=>{if(!E.f['f'+k]&&livres.length)E.f['f'+k]=livres.shift()});ir('escala')}
async function manda(x){const n=(sala.round?.n||0)+1,t=x.t||(tat(x.mapa,x.tat)?.meu?texto(tat(x.mapa,x.tat)):null);
 try{await rede.junta({round:{n,mapa:x.mapa,lado:x.lado,tat:x.tat,f:x.f,b:false,...(t?{t}:{})},escala:x.f,['ok/'+eu]:n})}catch(e){console.warn(e);aviso(negado(e)?(souIGL()?ERROS.regras:'Você não é mais o IGL.'):'Não consegui mandar. Confira a internet.')}}
const poe=(p,v)=>rede.poe(p,v).catch(e=>{console.warn(e);aviso(negado(e)?ERROS.regras:'Não consegui salvar. Confira a internet.')});
const meus=r=>FUN.map((_,k)=>k).filter(k=>r.f?.['f'+k]===eu);
// Última tática já encerrada nesta partida, com quem ainda está na sala
function ultima(){const r=sala?.round;if(!r||ativa()||!jogo()||r.n<=jogo().n||!tatR(r))return null;const f=Object.fromEntries(Object.entries(r.f||{}).filter(([,u])=>sala.jogadores[u]));return Object.keys(f).length?{...r,f}:null}

/* ---------- Criar tática ---------- */
let R=ler('rasc',null);
const vazia=()=>({id:null,m:mapaFixo()||S.mapa,s:E.lado||S.lado,k:'Exec',n:'',call:'',b:'',f:FUN.map(()=>({x:'',g:[]}))});
const temRasc=()=>R&&(R.n||R.call||R.b||R.f.some(f=>f.x||f.g.length));
const gR=()=>gravar('rasc',R);
const fica=()=>{const y=$p.scrollTop;mostra();$p.scrollTop=y};
function salvaTat(){R.n=R.n.trim();if(!R.n){aviso('Dê um nome pra tática.');$('#rn').focus();return}
 if(!R.f.some(f=>f.x.trim()||f.g.length)){aviso('Escreva o que pelo menos uma função faz.');$p.querySelector('textarea').focus();return}
 const id=R.id||'m-'+sorteia(8,'abcdefghijkmnpqrstuvwxyz23456789'),t=limpaTat({...R,call:R.call.trim()||R.n},id);guarda(id,texto(t));
 S.mapa=t.m;S.lado=t.s;E.lado=t.s;tsel=id;R=null;gR();aviso('Tática salva.');ir(podeUsar()?'escolha':'taticas')}
let pg={k:0,t:'',a:''};
function pintaPega(){const x=$('#pega'),l=D[R.m].g.filter(g=>(g.s===R.s||g.s==='both')&&(!pg.t||g.t===pg.t)&&(!pg.a||g.a===pg.a)).sort((a,b)=>a.velho-b.velho||b.e-a.e||a.alvo.localeCompare(b.alvo)),as=[...new Set(D[R.m].g.filter(g=>g.s===R.s||g.s==='both').map(g=>g.a))],q=R.f[pg.k].g;
 const y=x.querySelector('.rola')?.scrollTop||0;
 x.innerHTML=`<div class="cab"><div><h2>Granadas: ${FUN[pg.k]}</h2><p>${q.length} de 4 escolhidas</p></div><button data-fecha class="forte">Pronto</button></div>
 <div class="chips">${[['','Todas'],...Object.entries(TIPO)].map(([k,n])=>`<button data-pt="${k}" aria-pressed="${pg.t===k}">${n}</button>`).join('')}</div>
 <div class="chips">${[['','Mapa todo'],...as.map(a=>[a,a])].map(([k,n])=>`<button data-pa="${esc(k)}" aria-pressed="${pg.a===k}">${esc(n)}</button>`).join('')}</div>
 <div class="rola">${l.map(g=>`<div class="par"><button class="it" data-pega="${esc(g.id)}" aria-pressed="${q.includes(g.id)}" style="--c:var(--${g.t})"><i></i><span><b>${TIPO[g.t]} ${esc(g.alvo)}</b><small>de ${esc(g.de)} · ${esc(g.a)}</small></span><span class="st">${q.includes(g.id)?'✓':''}</span></button><button data-abre="${esc(g.id)}" data-m="${R.m}">Ver</button></div>`).join('')||'<p class="vazio">Nenhuma granada com esse filtro.</p>'}</div>`;x.querySelector('.rola').scrollTop=y}

/* ---------- Pedaços ---------- */
const volta=(t,p='inicio',extra='')=>`<div class="topo"><button data-ir="${p}">Voltar</button><h1>${t}</h1>${extra}</div>`;
const inicial=n=>esc([...(n||'?')][0].toUpperCase());
const cores=(pego=[])=>`<div class="cores" role="group" aria-label="Sua cor">${CORES.map(([c,n],i)=>`<button data-cor="${i}" style="--c:${c}" aria-pressed="${i===minhaCor}" aria-label="${n}${pego.includes(i)?', já usada':''}" ${pego.includes(i)?'disabled':''}></button>`).join('')}</div>`;
const pintaGente=()=>`<div class="gente">${gente().map(j=>`<div class="${j.on?'':'off'}" style="--c:${corDe(j.id)}"><i>${inicial(j.nome)}</i><b>${esc(j.nome)}</b><span>${!j.on?'saiu':j.id===sala.igl?'IGL':'na sala'}</span></div>`).join('')}${'<div class="vaga"><i></i><b>Livre</b></div>'.repeat(Math.max(0,5-gente().length))}</div>`;
const tiles=m=>{const f=essDe(m),q=f.filter(g=>sei.has(ch(g))).length,h=m?hist().filter(x=>x.mapa===m):hist(),[g,n]=placar(h),mi=minhas(m).length,pr=m?D[m].t.length:Object.values(D).reduce((a,x)=>a+x.t.length,0),rm=m||S.mapa;
 return`<div class="tiles"><button data-ir="granadas" class="tg"><div class="mini" aria-hidden="true">${radar(D[rm].g.filter(g=>g.e&&!g.low),null,0,rm)}</div><b>Granadas</b><span>${m?`${D[m].g.length} no mapa`:'6 mapas'}</span></button>
 <button data-ir="taticas"><strong>${pr+mi}</strong><b>Táticas</b><span>${mi?`${pr} prontas, ${mi} ${mi===1?'sua':'suas'}`:'Prontas pra usar'}</span></button>
 <button data-ir="treino"><strong>${q}<small> de ${f.length}</small></strong><div class="pbar"><i style="width:${f.length?q/f.length*100:0}%"></i></div><b>Treino</b><span>Essenciais que você já acerta</span></button>
 <button data-ir="numeros"><strong>${n?`${g}<small> de ${n}</small>`:'0'}</strong>${n?`<div class="pbar"><i style="width:${g/n*100}%"></i></div>`:''}<b>Estatísticas</b><span>${n?'Rounds ganhos':'Nenhum round marcado'}</span></button></div>`};
function heroi(){const m=mapaFixo(),l=partida(),[g,n]=placar(l);
 return`<header class="hero"><img src="radars/${m}.webp" alt=""><h1>${D[m].nome}</h1><div class="pla" aria-label="Placar: ${g} a ${n-g}">${g}<small>x</small>${n-g}</div>${n?`<div class="seq">${l.slice(-12).map(h=>`<i class="${h.g?'g':''}" title="${h.g?'Ganho':'Perdido'}"></i>`).join('')}</div>`:'<p>Nenhum round marcado ainda</p>'}</header>`}
function cartaoTime(){const j=jogo(),l=partida(),u=l[l.length-1],ult=ultima(),ig=sala.igl&&sala.jogadores[sala.igl];
 return`<div class="cx"><div class="topo"><h2 style="flex:1">${rede.exemplo?'Time de exemplo':`Sala <span class="cod">${esc(codigo)}</span>`}</h2>${rede.exemplo?'':'<button data-s="link">Mandar link</button>'}</div>
 ${ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>'}${pintaGente()}
 ${souIGL()?`<button class="forte" data-s="round">Escolher round</button>${ult?`<button data-s="repetir">Repetir ${esc(tatR(ult).n)}</button>`:''}`:`<p>${!j?`Esperando ${ig?esc(nomeDe(sala.igl)):'o IGL'} escolher o mapa.`:ig?`${esc(nomeDe(sala.igl))} é o IGL. A tática aparece aqui sozinha.`:'Ninguém é o IGL ainda.'}</p>${ig?'':'<button class="forte" data-s="igl">Virar IGL</button>'}`}
 ${u&&souIGL()?`<div class="ln"><b>Último round: ${u.g?'ganho':'perdido'}</b><button data-s="corrige" data-k="${u.k}">Marcar como ${u.g?'perdido':'ganho'}</button></div>`:''}
 <div class="seg2"><button data-ir="time">Arrumar time</button>${souIGL()?'<button data-ir="mapas">Trocar mapa</button>':''}<button data-s="sair">Sair da sala</button></div></div>`}
function entrada(){
 if(entrando)return'<div class="cx"><h2>Ligando a sala…</h2></div>';
 const nome=ler('nome',''),tem=!!window.FIREBASE_CONFIG,c=ler('sala',null);
 return`<div class="cx ent"><div class="eu" id="eu" style="--c:${CORES[minhaCor][0]}"><i>${inicial(nome)}</i><b>${esc(nome)||'Seu nome'}</b></div>
 <h2>${convite?`Entrar na sala ${esc(convite)}`:'Sala do time'}</h2>${erroSala?`<div class="av">${esc(erroSala)}</div>`:''}
 <label class="campo">Seu nome<input id="nm" maxlength="16" autocomplete="off" value="${esc(nome)}"></label><div class="campo">Sua cor${cores()}</div>
 ${!tem?'':convite?'<button class="forte" data-s="entrar">Entrar</button><button data-s="semconvite">Usar outra sala</button>':
 '<button class="forte" data-s="criar">Criar sala</button><div class="linha"><input id="cd" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="Código" aria-label="Código da sala" style="flex:1"><button data-s="entrar">Entrar</button></div>'}
 ${erroSala&&!convite&&c?`<button data-s="denovo">Tentar a sala ${esc(c)} de novo</button>`:''}<button data-s="exemplo">Testar com time de exemplo</button></div>`}
const barra=(a,[x,y])=>`<div class="num"><span>${a}</span><div class="pbar"><i style="width:${y?x/y*100:0}%"></i></div><b>${x} de ${y}</b></div>`;

/* ---------- Telas ---------- */
const P={
 inicio(){
  if(!sala)return`<div class="topo"><h1>CS2 Companion</h1><button data-s="cfg">Ajustes</button></div><div class="duas">${entrada()}${tiles(null)}</div>`;
  const j=jogo();if(!j)return souIGL()?P.mapas():`<div class="topo"><h1>${esc(nomeDe(eu))}</h1><button data-s="cfg">Ajustes</button></div>${cartaoTime()}`;
  const r=ativa(),m=r?meus(r):[];
  return`${heroi()}${r?`<button class="voce" data-ir="round" style="--c:${corDe(eu)}">${m.length?`Round em andamento. Você é ${esc(m.map(k=>FUN[k]).join(' + '))}`:'Round em andamento'}<br>Voltar pra ${esc(tatR(r)?.n||'tática')}</button>`:''}
  <div class="duas">${cartaoTime()}<div class="col">${tiles(j.mapa)}<button data-s="cfg">Ajustes</button></div></div>`},
 time(){if(!sala)return P.inicio();return volta('Time')+`<div class="cx"><div class="lst">${gente().map(j=>`<div class="ln"><i class="bol" style="--c:${corDe(j.id)}">${inicial(j.nome)}</i><b>${esc(j.nome)} <small>${j.id===sala.igl?'IGL':j.on?'na sala':'saiu'}</small></b>${souIGL()&&j.id!==eu?`<button data-s="tirar" data-u="${esc(j.id)}">Tirar</button>`:''}</div>`).join('')}</div></div>
  <div class="cx"><h2>Sua cor</h2>${cores(ocupadas())}</div><div class="cx">${souIGL()?'<p class="mut">Pra passar o comando, a outra pessoa toca em Virar IGL nesta mesma tela.</p>':'<button data-s="igl">Virar IGL</button>'}</div>`},
 mapas(){if(!souIGL())return P.inicio();const j=jogo(),t='Qual mapa vai ser jogado?';
  return(j?volta(t)+'<p class="mut">Escolher um mapa começa outra partida: o placar volta pra 0 x 0. Os rounds antigos continuam nas estatísticas.</p>':`<div class="topo"><h1>${t}</h1><button data-s="sair">Sair da sala</button></div>`)+`<div class="mapoes">${Object.entries(D).map(([k,x])=>`<button data-mapao="${k}" style="--c:${x.cor}"><img src="radars/${k}.webp" alt=""><b>${x.nome}</b><span>${txtPlacar(placar(hist().filter(h=>h.mapa===k)))||tatsDe(k).length+' táticas'}</span></button>`).join('')}</div>`},
 escolha(){if(!podeUsar())return P.inicio();const m=E.mapa=mapaFixo();E.lado||=partida().slice(-1)[0]?.lado||'t';
  const it=t=>`<button class="it" data-usar="${esc(t.id)}" style="--c:var(--ac)"><i></i><span><b>${esc(t.n)}</b><small>${esc([t.k,txtPlacar(naTat(m,t.id))].filter(Boolean).join(' · '))}</small></span><span></span></button>`,mi=minhas(m).filter(t=>t.s===E.lado);
  return volta('Escolher round')+`<div class="seg2 ld"><button data-lado="t" aria-pressed="${E.lado==='t'}">TR</button><button data-lado="ct" aria-pressed="${E.lado==='ct'}">CT</button></div>
  <div class="topo"><h2 style="flex:1">Minhas táticas</h2><button data-s="nova">Criar tática</button></div>${mi.length?`<div class="lst2">${mi.map(it).join('')}</div>`:`<p class="mut">Nenhuma sua de ${E.lado==='t'?'TR':'CT'} neste mapa.</p>`}
  <h2>Táticas prontas</h2><div class="lst2">${D[m].t.filter(t=>t.s===E.lado).map(it).join('')}</div>`},
 escala(){if(!podeUsar()||!E.tat||!tat(E.mapa,E.tat))return P.inicio();const t=tat(E.mapa,E.tat),pr=problemas();
  return volta(esc(t.n),'escolha')+`<p class="mut">${E.lado==='t'?'TR':'CT'} · ${esc(t.k)}. Toque no nome de quem faz cada função.</p>${pr.length?`<div class="av">${pr.map(esc).join('<br>')}</div>`:''}
  <div class="fxs">${t.f.map((f,k)=>`<div class="fx"><div><h3>${FUN[k]}</h3><p>${esc(f.x)||SEMTXT}</p></div>${f.g.length?`<div class="gr">${f.g.map(id=>{const g=ach(id,E.mapa);return`<button data-abre="${esc(id)}" data-m="${E.mapa}" style="--c:var(--${g.t})"><i></i>${TIPO[g.t]} ${esc(g.alvo)}</button>`}).join('')}</div>`:''}
  <div class="quem">${gente().map(j=>`<button data-f="${k}" data-u="${esc(j.id)}" style="--c:${corDe(j.id)}" aria-pressed="${E.f['f'+k]===j.id}">${esc(j.nome)}${j.on?'':' (saiu)'}</button>`).join('')}</div></div>`).join('')}</div>`},
 round(){const r=ativa(),t=r&&tatR(r);if(!t)return volta('Round')+`<div class="cx"><p>${r?'Não consegui abrir esta tática. Recarregue a página.':'Nenhuma tática agora. Quando o IGL mandar, ela aparece aqui sozinha.'}</p></div>`;
  return`<div class="topo"><button data-ir="inicio">Início</button><p class="mut" style="flex:1">${D[r.mapa].nome} · ${r.lado==='t'?'TR':'CT'} · ${esc(t.k)}</p></div><div class="duas rd"><div class="col"><div id="voce"></div><div id="gran" data-cx class="col"></div></div><div id="equipe" class="col"></div></div>`},
 editar(){if(!R){R=vazia();gR()}const c=(k,n,v,mx,tag='input',dica='')=>`<label class="campo">${n}${tag==='input'?`<input id="r${k}" data-r="${k}" maxlength="${mx}" autocomplete="off" placeholder="${dica}" value="${esc(v)}">`:`<textarea data-r="${k}" maxlength="${mx}" rows="2" placeholder="${dica}">${esc(v)}</textarea>`}</label>`;
  return volta(R.id?'Editar tática':'Criar tática',podeUsar()?'escolha':'taticas',!R.id&&temRasc()?'<button data-s="zera">Limpar</button>':'')+`<div class="duas"><div class="cx">${c('n','Nome da tática',R.n,40)}
  ${mapaFixo()||R.id?`<p class="mut">Mapa: ${D[R.m].nome}</p>`:`<div class="campo">Mapa<div class="chips">${Object.entries(D).map(([k,x])=>`<button data-rm="${k}" aria-pressed="${R.m===k}">${x.nome}</button>`).join('')}</div></div>`}
  <div class="campo">Lado<div class="seg2 ld"><button data-rs="t" aria-pressed="${R.s==='t'}">TR</button><button data-rs="ct" aria-pressed="${R.s==='ct'}">CT</button></div></div>
  <div class="campo">Tipo<div class="chips">${TIPOS.map(k=>`<button data-rk="${k}" aria-pressed="${R.k===k}">${k}</button>`).join('')}</div></div>
  ${c('call','A call que você fala',R.call,120,'area','Ex.: Exec A, espera as três smokes e sai junto.')}${c('b','Plano B, se der errado',R.b,160,'area','Ex.: Faltou smoke? Volta e entra pelo Palácio.')}</div>
  <div class="col">${FUN.map((f,k)=>`<div class="fx"><h3>${f}</h3>${c('x'+k,'O que faz',R.f[k].x,160,'area')}<div class="gr">${R.f[k].g.map(id=>{const g=ach(id,R.m);return`<button data-tira="${esc(id)}" data-k="${k}" aria-label="Tirar ${TIPO[g.t]} ${esc(g.alvo)}" style="--c:var(--${g.t})"><i></i>${TIPO[g.t]} ${esc(g.alvo)} <b aria-hidden="true">×</b></button>`}).join('')}<button data-mais="${k}">${R.f[k].g.length?'Mudar granadas':'Escolher granadas'}</button></div></div>`).join('')}</div></div>`},
 treino(){const m=mapaFixo(),todas=essDe(m),fal=todas.filter(g=>!sei.has(ch(g))&&g.v.length),h=new Date(),dia=Math.floor((h-h.getTimezoneOffset()*6e4)/864e5);
  const guardado=ler('treino',{}),ck=m||'todos';let hoje=guardado.dia===dia?guardado:{dia};
  if(!hoje[ck]){hoje[ck]=[0,1,2].map(i=>fal.length?ch(fal[(dia*7+i*13)%fal.length]):null).filter((x,i,a)=>x&&a.indexOf(x)===i);for(const g of fal)if(hoje[ck].length<3&&!hoje[ck].includes(ch(g)))hoje[ck].push(ch(g));gravar('treino',hoje)}
  const l=hoje[ck].map(k=>ESS.find(g=>ch(g)===k)).filter(Boolean),f=todas.filter(g=>sei.has(ch(g))).length;
  return volta(m?`Treino de ${D[m].nome}`:'Treino')+`<div class="cheio"><div class="gran">${f} de ${todas.length}</div><b>granadas essenciais que você já acerta</b><div class="pbar"><i style="width:${todas.length?f/todas.length*100:0}%"></i></div></div>
  <div class="cx"><h2>Treino de hoje</h2>${l.length?`<div class="lst">${l.map(g=>`<div class="ln"><button style="flex:1;text-align:left;padding:8px 14px" data-abre="${esc(g.id)}" data-m="${g.m}">${TIPO[g.t]} ${esc(g.alvo)}<br><span class="mut" style="font-weight:400">${m?'':D[g.m].nome+', '}de ${esc(g.de)}</span></button><button data-sei="${esc(ch(g))}" aria-pressed="${sei.has(ch(g))}" ${sei.has(ch(g))?'class="forte"':''}>${sei.has(ch(g))?'✓ Já acerto':'Já acerto'}</button></div>`).join('')}</div><p class="mut">Amanhã a lista muda. Os comandos do servidor de treino estão em Ajustes.</p>`:'<p>Você já acerta todas as essenciais com vídeo.</p>'}</div>
  ${m?'':`<div class="cx"><h2>Por mapa</h2>${Object.entries(D).map(([k,x])=>{const e=essDe(k);return barra(x.nome,[e.filter(g=>sei.has(ch(g))).length,e.length])}).join('')}</div>`}`},
 numeros(){const m=verTudo?null:mapaFixo(),h=hist().filter(x=>!m||x.mapa===m),tr=mapaFixo()?`<button data-s="tudo">${verTudo?`Só ${D[mapaFixo()].nome}`:'Todos os mapas'}</button>`:'',tt=volta(m?`Estatísticas de ${D[m].nome}`:'Estatísticas','inicio',tr);
  if(!h.length)return tt+`<div class="cx"><p>${sala?'Ainda não tem round marcado. Depois de cada tática, o IGL toca em Ganhamos ou Perdemos, e a conta aparece aqui.':'Entre numa sala pra ver os rounds do time.'}</p></div>`;
  const[g,n]=placar(h),mp=Object.keys(D).map(k=>[D[k].nome,placar(h.filter(x=>x.mapa===k))]).filter(x=>x[1][1]),ld=[['TR','t'],['CT','ct']].map(([a,k])=>[a,placar(h.filter(x=>x.lado===k))]).filter(x=>x[1][1]);
  const ts=[...new Set(h.map(x=>x.mapa+'|'+x.tat))].map(k=>{const[q,i]=k.split('|');return[h.filter(x=>x.tat===i).slice(-1)[0].nome||tat(q,i)?.n||'Tática apagada',D[q]?.nome||q,naTat(q,i)]}).sort((a,b)=>b[2][1]-a[2][1]||b[2][0]-a[2][0]);
  return tt+`<div class="cheio"><div class="gran">${g} de ${n}</div><b>rounds ganhos com tática mandada pela sala</b></div><div class="duas"><div class="cx"><h2>Por lado</h2>${ld.map(x=>barra(...x)).join('')}${m?'':`<h2>Por mapa</h2>${mp.map(x=>barra(...x)).join('')}`}</div>
  <div class="cx"><h2>Por tática</h2><div class="lst">${ts.map(([a,q,[x,y]])=>`<div class="ln"><b>${esc(a)}${m?'':` <small>${esc(q)}</small>`}</b><span>${x} de ${y}</span></div>`).join('')}</div></div></div>`}
};
let chaveG='';
// Só o que mudou é redesenhado, pra o vídeo não recomeçar quando alguém toca em Entendi
function pintaRound(){const r=ativa(),t=r&&tatR(r);if(!t||!$('#voce'))return;
 const m=meus(r),ids=m.flatMap(k=>t.f[k].g),n=nomeDe(eu);
 $('#voce').innerHTML=`${r.b?`<div class="voce pb"><h1>Plano B</h1>${esc(t.b)||'O IGL mudou o plano. Ouça a call.'}</div>`:''}<div class="voce" style="--c:${corDe(eu)}">${m.length?`${esc(n)}, você é<h1>${esc(m.map(k=>FUN[k]).join(' + '))}</h1>${m.map(k=>esc(t.f[k].x)).filter(Boolean).join('<br>')||'Combine o seu papel com o IGL.'}`:`${esc(n)}, você está sem função<h1>${esc(t.n)}</h1>Combine com o IGL e ajude o Entry.`}</div>`;
 const k=[codigo,r.n,r.mapa,ids.join(),gsel].join('|');if(k!==chaveG||!$('#gran').dataset.ok){chaveG=k;const x=$('#gran');x.dataset.ok=1;const g=ids.length?ach(ids[gsel]||ids[0],r.mapa):null,todas=t.f.flatMap(f=>f.g).map(id=>ach(id,r.mapa)).filter(q=>!q.low);
  x.innerHTML=g?`${ids.length>1?`<div class="gtab">${ids.map((id,i)=>{const q=ach(id,r.mapa);return`<button data-gs="${i}" aria-pressed="${i===gsel}">${i+1}. ${TIPO[q.t]} ${esc(q.alvo)}</button>`}).join('')}</div>`:`<h2>${TIPO[g.t]} ${esc(g.alvo)}</h2>`}<p class="mut">de ${esc(g.de)}</p>${corpo(g)}`:todas.length?`<h2>Granadas do time</h2><p class="mut">Círculo cheio: onde cai. Entre depois delas.</p>${radar(todas,null,0,r.mapa)}`:'';if(g)ligar(x,g)}
 const st=u=>u===sala.igl?'IGL':!sala.jogadores[u]?.on?'saiu':sala.ok?.[u]===r.n?'Entendi':'<span style="color:var(--ac)">lendo…</span>',pl=naTat(r.mapa,r.tat);
 const sem=gente().filter(j=>j.on&&!Object.values(r.f||{}).includes(j.id)),ln=(u,nome,f)=>`<div class="ln">${u?`<i class="bol" style="--c:${corDe(u)}">${inicial(nome)}</i>`:'<i class="bol vz"></i>'}<b>${esc(nome)} <small>${f}</small></b><span>${u?st(u):''}</span></div>`;
 $('#equipe').innerHTML=`${ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>'}<div class="call">“${esc(t.call)}”</div>${r.b||!t.b?'':`<div class="tat"><b>Se der errado:</b> ${esc(t.b)}</div>`}
 <div class="cx"><h2>${esc(t.n)}</h2><div class="lst">${FUN.map((f,k)=>{const u=r.f?.['f'+k];return ln(u,u?nomeDe(u):'Ninguém',f)}).join('')}${sem.map(j=>ln(j.id,j.nome,'sem função')).join('')}</div>
 ${pl[1]?`<p class="mut">Com o time: ${txtPlacar(pl)}.</p>`:''}${souIGL()?'<div class="seg2"><button data-s="round">Trocar tática</button><button data-s="cancela">Cancelar tática</button></div>':''}</div>`}
function rodape(){const r=ativa();let h='';
 if(tela==='escala'&&podeUsar()&&E.tat)h=`<button class="forte" data-s="mandar" ${Object.keys(E.f).length?'':'disabled'}>Mandar pro time</button>`;
 if(tela==='editar')h='<button class="forte" data-s="salvar">Salvar tática</button>';
 if(tela==='round'&&r)h=souIGL()?`<button class="g" data-s="ganhou">Ganhamos</button><button class="p" data-s="perdeu">Perdemos</button><button data-s="planob" aria-pressed="${!!r.b}">${r.b?'Cancelar plano B':'Plano B'}</button>`:sala.ok?.[eu]===r.n?'':'<button class="forte" data-s="entendi">Entendi</button>';
 if($r._h!==h){$r._h=h;$r.innerHTML=h}}
function pinta(){ // chegou coisa nova da rede
 if(tela==='round'&&$('#voce')&&ativa()){pintaRound();rodape();return}
 if(['granadas','taticas','treino','editar'].includes(tela))return;
 if($p.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;
 fica()}
function mostra(){
 const h=location.hash.slice(1),app=h==='granadas'||h==='taticas';tela=app||P[h]?h:'inicio';
 document.body.classList.toggle('app',app);const mp=mapaFixo();document.body.classList.toggle('fixo',!!mp);
 const rs=document.documentElement.style;rs.setProperty('--rad',mp?`url(radars/${mp}.webp)`:'none');
 if(app){$p.innerHTML='';$('#voce')?.remove();S.modo=h==='taticas'?'t':'g';desenha();return}
 $('#det').innerHTML=''; // para o vídeo que ficou aberto
 rs.setProperty('--ac',mp?D[mp].cor:COR);
 $p.innerHTML=`<div class="pg">${P[tela]()}</div>`;if(tela==='round')pintaRound();rodape()}
addEventListener('hashchange',()=>{fechaDlg();mostra();$p.scrollTop=0});

/* ---------- Ajustes ---------- */
function pintaAjustes(){$('#mincor').innerHTML=cores(sala?ocupadas():[]);const s=$('#som');s.setAttribute('aria-pressed',som);s.textContent=som?'Som ligado':'Som desligado';
 const n=minhas().length;$('#txlivro').textContent=!n?'Você ainda não criou nenhuma. Toque em Criar tática na tela de Táticas.':nuvem?`${n} ${n===1?'tática guardada':'táticas guardadas'} neste aparelho e na nuvem. Abra o link no outro aparelho pra usar lá também. Quem abrir esse link pode editar, então mande só pra você.`:`${n} ${n===1?'tática guardada':'táticas guardadas'} só neste aparelho por enquanto. A cópia na nuvem ainda não conectou.`;$('#lklivro').hidden=!n||!nuvem}

/* ---------- Toques ---------- */
$p.addEventListener('input',e=>{const k=e.target.dataset.r;if(k&&R){if(k[0]==='x')R.f[+k[1]].x=e.target.value;else R[k]=e.target.value;gR()}
 if(e.target.id==='nm'){const v=e.target.value.trim();$('#eu i').textContent=[...(v||'?')][0].toUpperCase();$('#eu b').textContent=v||'Seu nome'}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ir)return ir(d.ir);
 if(d.cor!==undefined){const n=$('#nm')?.value;if(n)gravar('nome',n.trim().slice(0,16));mudaCor(+d.cor);if($('#cfg').open)pintaAjustes();if(!sala||tela==='time')fica();return}
 if(d.mapao){b.disabled=true;if(jogo()&&d.mapao===mapaFixo()&&!partida().length)return ir('inicio');return poe('jogo',{mapa:d.mapao,n:sala.round?.n||0,ts:Date.now()}).then(()=>{b.disabled=false})}
 if(d.lado){E.lado=d.lado;return mostra()}
 if(d.usar){b.closest('dialog')?.close();return escala(mapaFixo(),d.usar)}
 if(d.f!==undefined&&d.u){const k='f'+d.f;E.f[k]===d.u?delete E.f[k]:E.f[k]=d.u;return fica()}
 if(d.gs!==undefined){gsel=+d.gs;return pintaRound()}
 if(d.sei){marcaSei(d.sei);return fica()}
 // criar tática
 if(d.rm||d.rs){const o=R.m+R.s;if(d.rm)R.m=d.rm;if(d.rs)R.s=d.rs;if(o!==R.m+R.s){let t=0;for(const f of R.f){const n=f.g.length;f.g=f.g.filter(id=>{const g=ach(id,R.m);return g&&(g.s===R.s||g.s==='both')});t+=n-f.g.length}if(t)aviso(`${t===1?'Tirei 1 granada que não serve':`Tirei ${t} granadas que não servem`} aí.`)}gR();return fica()}
 if(d.rk){R.k=d.rk;gR();return fica()}
 if(d.tira){const f=R.f[+d.k];f.g=f.g.filter(x=>x!==d.tira);gR();return fica()}
 if(d.mais!==undefined){pg={k:+d.mais,t:'',a:''};pintaPega();return $('#pega').showModal()}
 if(d.pt!==undefined){pg.t=d.pt;return pintaPega()}
 if(d.pa!==undefined){pg.a=d.pa;return pintaPega()}
 if(d.pega){const f=R.f[pg.k];if(f.g.includes(d.pega))f.g=f.g.filter(x=>x!==d.pega);else if(f.g.length>=4){b.querySelector('.st').textContent='Máximo 4';return}else f.g.push(d.pega);gR();return pintaPega()}
 const r=ativa();
 switch(d.s){
  case'cfg':return $('#abrecfg').click();
  case'criar':case'entrar':case'exemplo':{const n=$('#nm').value.trim();if(!n){erroSala='Coloque o seu nome primeiro.';mostra();return $('#nm').focus()}gravar('nome',n.slice(0,16));
   if(d.s==='exemplo')return entra('EXEMPLO',{exemplo:true});if(d.s==='criar')return entra(novoCodigo(),{criar:true});
   const c=(convite||$('#cd').value).trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(c)){erroSala='O código tem 6 letras e números.';return mostra()}await entra(c);if(sala||rede)convite=null;return}
  case'denovo':return entra(ler('sala',''));
  case'semconvite':convite=null;erroSala='';return mostra();
  case'link':{const u=location.origin+location.pathname+'?sala='+codigo;if(navigator.share&&FONE.matches)return navigator.share({title:'Sala de CS2',url:u}).catch(()=>{});return copia(u,b)}
  case'igl':await poe('igl',eu);return ir('inicio');
  case'sair':return sair();
  case'tirar':return poe('jogadores/'+d.u,null);
  case'round':E.lado=null;return ir('escolha');
  case'mandar':b.disabled=true;await manda(E);return rodape();
  case'repetir':{b.disabled=true;const u=ultima();if(u)await manda(u);return}
  case'entendi':return poe('ok/'+eu,r.n);
  case'planob':return poe('round/b',!r.b);
  case'cancela':return poe('round/x',true);
  case'ganhou':case'perdeu':return poe('hist/r'+r.n,{mapa:r.mapa,lado:r.lado,tat:r.tat,nome:tatR(r).n.slice(0,40),g:d.s==='ganhou',ts:Date.now()});
  case'corrige':return poe('hist/r'+d.k+'/g',!sala.hist['r'+d.k].g);
  case'tudo':verTudo=!verTudo;return mostra();
  case'nova':if(R?.id||!temRasc()||(mapaFixo()&&R.m!==mapaFixo()))R=vazia();gR();return ir('editar');
  case'editar':case'copiar':{const t=structuredClone(tat(S.mapa,d.id));R={id:d.s==='editar'?t.id:null,m:S.mapa,s:t.s,k:t.k,n:d.s==='editar'?t.n:(t.n+' (minha)').slice(0,40),call:t.call,b:t.b,f:t.f.map(f=>({x:f.x,g:[...f.g]}))};gR();return ir('editar')}
  case'zera':R=null;R=vazia();gR();return mostra();
  case'apagar':if(!b._c){b._c=1;b.textContent='Apagar mesmo?';setTimeout(()=>{b._c=0;b.textContent='Apagar'},3000);return}guarda(d.id,'');tsel='';b.closest('dialog')?.close();aviso('Tática apagada.');return desenha();
  case'salvar':return salvaTat();
  case'som':som=!som;gravar('som',som);pintaAjustes();if(som)toca('tatica');return;
  case'livro':return copia(location.origin+location.pathname+'?minhas='+livro,b)}
});
$('#dlg').addEventListener('close',()=>{if(tela==='treino')fica()});
$('#pega').addEventListener('close',()=>{if(tela==='editar')fica()});

/* ---------- Começo ---------- */
{const u=new URLSearchParams(location.search),q=u.get('sala')?.toUpperCase(),l=u.get('minhas');
 if(l&&/^[A-Za-z0-9]{20}$/.test(l)){livro=l;gravar('livro',l);aviso('Suas táticas vão aparecer neste aparelho.')}
 if(q){if(/^[A-HJ-NP-Z2-9]{6}$/.test(q))convite=q;else erroSala='Esse link de sala não está certo.'}
 if(q||l)history.replaceState(null,'',location.pathname+(q?'#inicio':'#taticas'));
 mostra();ligaLivro();const c=convite||ler('sala',null);if(c&&ler('nome','')&&window.FIREBASE_CONFIG)entra(c).then(()=>{if(rede)convite=null})}
