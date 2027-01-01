// Hub, sala do time, táticas do IGL, treino e números
const COR='#e3b04b',ESC='#14181a',SEMTXT='<span class="mu">Sem instrução. Combine com o IGL.</span>',$p=$('#pag'),$r=$('#rod');
// As cinco cores de jogador do CS
const CORES=[['#f0dc4e','Amarelo'],['#c39bf0','Roxo'],['#55cf92','Verde'],['#7dbdf7','Azul'],['#f79d45','Laranja']];
const TIPOS=['Pistol','Eco','Forçado','Exec','Split','Fake','Padrão','Agressiva','Retake'];
let rede=null,sala=null,eu=null,codigo=null,ligado=false,tela='inicio',E={mapa:null,lado:null,tat:null,f:{}},gsel=0,modo='',erroSala='',entrando=false,convite=null,verTudo=false;
let minhaCor=ler('cor',0);if(!CORES[minhaCor])minhaCor=0;
const souIGL=()=>!!sala&&sala.igl===eu;
const jogo=()=>D[sala?.jogo?.mapa]?sala.jogo:null,mapaFixo=()=>jogo()?.mapa||null,podeUsar=()=>souIGL()&&!!jogo();
const gente=()=>Object.entries(sala?.jogadores||{}).map(([id,j])=>({id,...j})).sort((a,b)=>(a.ts||0)-(b.ts||0));
const nomeDe=id=>sala?.jogadores?.[id]?.nome||'Alguém que saiu';
const corDe=id=>CORES[sala?.jogadores?.[id]?.cor??Math.max(0,gente().findIndex(j=>j.id===id))%5]?.[0]||CORES[0][0];
const ocupadas=()=>gente().filter(j=>j.id!==eu).map(j=>j.cor);
const fechaDlg=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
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
const tatsDe=m=>[...minhas(m),...doTime(m),...D[m].t];
const tat=(m,id)=>D[m]?.t.find(t=>t.id===id)||minhas(m).find(t=>t.id===id)||doTime(m).find(t=>t.id===id);
const tatR=r=>r.t?deTexto(r.t,r.tat):tat(r.mapa,r.tat);
const sorteia=(n,a)=>[...crypto.getRandomValues(new Uint8Array(n))].map(x=>a[x%a.length]).join('');
function guarda(id,j){meu[id]={j,ts:Date.now()};gravar('minhas',meu);if(!livro){livro=sorteia(20,'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789');gravar('livro',livro)}
 if(refLivro)refLivro.child(id).set(meu[id]).catch(e=>{nuvem=false;console.warn(e)});else ligaLivro()}
async function ligaLivro(){if(!livro||refLivro||!window.FIREBASE_CONFIG)return;const k=livro;
 try{await ligaFb();if(refLivro||livro!==k)return;const ref=refLivro=fb.db.ref('livros/'+k);
  ref.on('value',s=>{nuvem=true;const v=s.val()||{};let mudou=false;
   for(const id of new Set([...Object.keys(v),...Object.keys(meu)])){const a=v[id],b=meu[id];
    if(a&&/^m-[a-z0-9]{8}$/.test(id)&&typeof a.j==='string'&&(!b||a.ts>b.ts)){meu[id]=a;mudou=true}else if(b&&(!a||b.ts>a.ts))ref.child(id).set(b).catch(()=>{})}
   if(mudou){gravar('minhas',meu);registra();publica();if(['taticas','escolha','plano','granadas'].includes(tela)&&!document.querySelector('dialog[open]'))fica()}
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
 let d={jogadores:Object.fromEntries(['Bia','Rafa','Teco','Ju'].map((n,i)=>['x'+i,{nome:n,cor:c[i],on:true,ts:i+2}])),hist:{},treino:Object.fromEntries([0,1,2,3].map(i=>['x'+i,{s:ESS.filter((_,n)=>(n*7+i*3)%5>i%3).map(g=>g.id).join(' ')}]))},cb;const avisa=()=>cb?.(structuredClone(d));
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
function larga(msg){rede?.fecha();rede=null;sala=null;codigo=null;ligado=false;E={mapa:null,lado:null,tat:null,f:{}};modo='';registra();ultTr=ultPl='';gravar('sala',null);if(msg)aviso(msg);ir('inicio')}
async function sair(){const r=rede,i=souIGL();r.fecha();try{if(i)await r.poe('igl',null);await r.poe('treino/'+eu,null).catch(()=>{});await r.poe('jogadores/'+eu,null)}catch{}larga()}
function chegou(v){
 if(!rede)return;if(!v?.jogadores?.[eu])return sala?larga('Você saiu da sala.'):undefined;
 const antes=sala,r0=ativa(antes),j0=antes?.jogo;sala=v;const r1=ativa(),j1=jogo();
 if(j1)S.mapa=j1.mapa;const gn=registra();publica();
 if(j1&&(!j0||j0.ts!==j1.ts)){E={mapa:j1.mapa,lado:null,tat:null,f:{}};S.area='A';sel=null;tsel='';andar=null;verTudo=todasT=false}
 if(r1&&r1.n!==r0?.n){gsel=0;fechaDlg();const m=meus(r1),t=tatR(r1);
  momento({cor:corDe(eu),peq:m.length?`${nomeDe(eu)}, você é`:`${nomeDe(eu)}, você está sem função`,gde:m.length?m.map(k=>FUN[k]).join(' + '):t?.n||'Nova tática',som:'tatica'});return ir('round')}
 if(!antes)return ir('time');
 if(j1&&j0?.ts!==j1.ts){fechaDlg();momento({cor:D[j1.mapa].cor,gde:D[j1.mapa].nome,radar:j1.mapa});return ir('time')}
 if(r0&&!r1){fechaDlg();const h=v.hist?.['r'+r0.n];if(h){const[g,n]=placar(partida());momento({cor:h.g?'#8fd18a':'#ff8a5c',gde:h.g?'GANHAMOS':'PERDEMOS',fim:`${g} x ${n-g}`})}else aviso('O IGL cancelou a tática.');return ir('time')}
 if(gn&&tela==='granadas'&&!document.querySelector('dialog[open]'))return fica();pinta()}
function mudaNome(v){v=v.trim().slice(0,16);if(!v)return;gravar('nome',v);if(rede)rede.poe('jogadores/'+eu+'/nome',v).catch(()=>{});else mostra()}
function mudaCor(i){if(!CORES[i]||(sala&&ocupadas().includes(i)))return;minhaCor=i;gravar('cor',i);if(rede)rede.poe('jogadores/'+eu+'/cor',i).catch(()=>aviso(ERROS.regras))}

/* ---------- Momentos: tela cheia rápida, som e vibração ---------- */
let som=ler('som',true),au=null,tmom;
document.addEventListener('pointerdown',()=>{try{au||=new(window.AudioContext||window.webkitAudioContext)();if(au.state==='suspended')au.resume()}catch{}});
const NOTAS={tatica:[[392,0],[587,.11],[784,.22]]};
function toca(q){if(!som||!au||au.state!=='running')return;for(const[f,t]of NOTAS[q]){const o=au.createOscillator(),g=au.createGain(),x=au.currentTime+t;o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,x);g.gain.linearRampToValueAtTime(.22,x+.015);g.gain.exponentialRampToValueAtTime(.001,x+.28);o.connect(g).connect(au.destination);o.start(x);o.stop(x+.3)}}
function momento({cor,peq='',gde,fim='',radar:m,som:q}){clearTimeout(tmom);$('#mom')?.remove();const d=document.createElement('div');d.id='mom';d.setAttribute('role','status');d.style.setProperty('--mc',cor);
 d.innerHTML=`${m?`<img src="radars/${m}.webp" alt="">`:''}<div>${peq?`<p>${esc(peq)}</p>`:''}<b>${esc(gde)}</b>${fim?`<strong>${esc(fim)}</strong>`:''}</div>`;d.onclick=()=>d.remove();document.body.append(d);tmom=setTimeout(()=>d.remove(),1900);
 if(q){toca(q);try{navigator.vibrate?.([120,60,120])}catch{}}}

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
 S.mapa=t.m;S.lado=t.s;E.lado=t.s;tsel=id;R=null;gR();publica();aviso('Tática salva.');ir(podeUsar()?'escolha':'taticas')}
let pg={k:0,t:'',a:''};
function pintaPega(){const x=$('#pega'),l=D[R.m].g.filter(g=>(g.s===R.s||g.s==='both')&&(!pg.t||g.t===pg.t)&&(!pg.a||g.a===pg.a)).sort((a,b)=>a.velho-b.velho||!!(b.meu||b.dono)-!!(a.meu||a.dono)||b.e-a.e||a.alvo.localeCompare(b.alvo)),as=[...new Set(D[R.m].g.filter(g=>g.s===R.s||g.s==='both').map(g=>g.a))],q=R.f[pg.k].g;
 const y=x.querySelector('.rola')?.scrollTop||0;
 x.innerHTML=`<div class="topo"><div><h1>Granadas: ${FUN[pg.k]}</h1><p class="mu">${q.length} de 4 escolhidas</p></div><button data-fecha class="bt">Pronto</button></div>
 <div class="chips">${[['','Todas'],...Object.entries(TIPO)].map(([k,n])=>`<button data-pt="${k}" aria-pressed="${pg.t===k}">${n}</button>`).join('')}</div>
 <div class="chips">${[['','Mapa todo'],...as.map(a=>[a,a])].map(([k,n])=>`<button data-pa="${esc(k)}" aria-pressed="${pg.a===k}">${esc(n)}</button>`).join('')}</div>
 <div class="rola">${l.map(g=>`<div class="par"><button class="gl" data-pega="${esc(g.id)}" aria-pressed="${q.includes(g.id)}"><span class="th">${capa(g)}</span><span><b>${esc(nomeG(g))}</b><small>de ${esc(g.de)}</small></span><span class="mk">${q.includes(g.id)?ic('check','ok'):''}</span></button><button class="qd" data-abre="${esc(g.id)}" data-m="${R.m}">Ver</button></div>`).join('')||'<p class="mu">Nenhuma granada com esse filtro.</p>'}</div>`;x.querySelector('.rola').scrollTop=y}

/* ---------- Treino ---------- */
const hojeN=()=>{const h=new Date();return Math.floor((h-h.getTimezoneOffset()*6e4)/864e5)};
function listaHoje(){const m=mapaFixo(),ck=m||'todos',dia=hojeN(),g0=ler('treino',{}),hoje=g0.dia===dia?g0:{dia};
 if(!hoje[ck]){const fal=essDe(m).filter(g=>!sei.has(ch(g))&&g.v.length);
  hoje[ck]=[0,1,2].map(i=>fal.length?ch(fal[(dia*7+i*13)%fal.length]):null).filter((x,i,a)=>x&&a.indexOf(x)===i);for(const g of fal)if(hoje[ck].length<3&&!hoje[ck].includes(ch(g)))hoje[ck].push(ch(g));gravar('treino',hoje)}
 return hoje[ck].map(k=>ESS.find(g=>ch(g)===k)).filter(Boolean)}
const hojeTem=g=>listaHoje().includes(g);
function marcaDia(){const l=ler('dias',[]),d=hojeN();if(!l.includes(d))gravar('dias',[...l,d].slice(-90))}
function seguidos(){const l=new Set(ler('dias',[]));let d=hojeN(),n=0;if(!l.has(d))d--;while(l.has(d--))n++;return n}
const sabe=l=>l.filter(g=>sei.has(ch(g))).length;

/* ---------- Pedaços ---------- */
const letra=n=>[...(n||'?')][0].toUpperCase(),inicial=n=>esc(letra(n));
const cores=(pego=[])=>`<div class="cores" role="group" aria-label="Sua cor">${CORES.map(([c,n],i)=>`<button data-cor="${i}" style="--c:${c}" aria-pressed="${i===minhaCor}" aria-label="${n}${pego.includes(i)?', já usada':''}" ${pego.includes(i)?'disabled':''}></button>`).join('')}</div>`;
const cincoCores=`<div class="five" aria-hidden="true">${CORES.map(([c])=>`<i style="--c:${c}"></i>`).join('')}</div>`;
const pintaGente=()=>`<div class="gente">${gente().map(j=>`<button data-ir="elenco" class="${j.on?'':'off'}" style="--c:${corDe(j.id)}"><i>${inicial(j.nome)}</i><b>${esc(j.nome)}</b><span>${!j.on?'saiu':j.id===sala.igl?'IGL':'na sala'}</span></button>`).join('')}${'<div class="vaga"><b>Livre</b></div>'.repeat(Math.max(0,5-gente().length))}</div>`;
// Quem aparece em cada função: a última escalação da sala, os nomes dos Ajustes ou só a letra da função
const quemFaz=()=>FUN.map((f,k)=>{const u=sala?.escala?.['f'+k],j=u&&sala.jogadores[u];return j?{ini:letra(j.nome),nome:j.nome,cor:corDe(u)}:!sala&&nomes[k]?{ini:letra(nomes[k]),nome:nomes[k],cor:CORES[k][0]}:{ini:f[0],nome:'',cor:CORES[k][0]}});
function placarGrande(bot=''){const m=mapaFixo(),l=partida(),[g,n]=placar(l);
 return`<header class="jogo"><img src="radars/${m}.webp" alt=""><div class="l1"><h1>${D[m].nome}</h1>${rede?.exemplo?'<span class="sala">Exemplo</span>':`<button class="sala" data-s="link">${ic('link')}<span class="cod">${esc(codigo)}</span></button>`}</div><div class="pla" aria-label="Placar: ${g} a ${n-g}">${g}<small>x</small>${n-g}</div>${n?`<div class="seq">${l.slice(-12).map(h=>`<i class="${h.g?'g':''}" title="${h.g?'Ganho':'Perdido'}"></i>`).join('')}</div>`:'<p>Nenhum round marcado ainda</p>'}${bot}</header>`}
const barra=(a,[x,y],c)=>`<div class="bm" ${c?`style="--c:${c}"`:''}><b>${a}</b><em><u style="width:${y?x/y*100:0}%"></u></em><span>${x} de ${y}</span></div>`;
const noMenu=(i,t,attr,x='')=>`<button ${attr}>${ic(i)}<span>${t}</span>${x||ic('chevron-right')}</button>`;
const semNet=()=>ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>';
const DEST=ESS.filter(g=>g.src==='CSNADES.gg'&&g.c&&g.t==='smoke');
const destaque=()=>DEST[hojeN()*5%DEST.length];
// No computador ou no wi-fi o destaque mostra o arremesso em vídeo; no 4G fica só a foto, pra não gastar internet
function ligaHeroi(){const h=$('.hero[data-v]'),n=navigator.connection;if(!h||n?.saveData||matchMedia('(prefers-reduced-motion:reduce)').matches||(FONE.matches&&n?.type!=='wifi'))return;
 const g=destaque(),v=document.createElement('video'),a=Math.max(0,g.c.throw-.6);v.muted=true;v.playsInline=true;v.preload='auto';v.setAttribute('aria-hidden','true');v.innerHTML=g.v.map(u=>`<source src="${esc(u)}" type="video/${u.includes('.webm')?'webm':'mp4'}">`).join('');
 v.addEventListener('loadedmetadata',()=>{v.currentTime=a});v.addEventListener('ended',()=>{v.currentTime=a;v.play().catch(()=>{})});v.addEventListener('playing',()=>v.classList.add('on'));h.prepend(v);v.play().catch(()=>{})}
function entrada(){
 if(entrando)return'<div class="cx"><h2>Ligando a sala…</h2></div>';
 const nome=ler('nome',''),tem=!!window.FIREBASE_CONFIG,c=ler('sala',null),md=convite?'entrar':modo;
 if(!md)return`<div class="tmb">${cincoCores}<h2>Jogar com o time</h2><p class="mu">O IGL manda a tática e cada um recebe a sua função.</p>${erroSala?`<div class="av">${esc(erroSala)}</div>`:''}
  ${erroSala&&c&&tem?`<button class="bt" data-s="denovo">Tentar a sala ${esc(c)} de novo</button>`:''}${tem?`<button class="${erroSala&&c?'b2':'bt'}" data-s="modo" data-v="criar">Criar sala</button><button class="b2" data-s="modo" data-v="entrar">Entrar com código</button>`:''}<button class="lk" data-s="modo" data-v="exemplo">Testar com time de exemplo</button></div>`;
 return`<div class="cx ent"><div class="eup" id="eu" style="--c:${CORES[minhaCor][0]}"><i>${inicial(nome)}</i><b>${esc(nome)||'Seu nome'}</b></div>${erroSala?`<div class="av">${esc(erroSala)}</div>`:''}
 <label class="campo">Seu nome<input id="nm" maxlength="16" autocomplete="off" value="${esc(nome)}"></label><div class="campo">Sua cor${cores()}</div>
 ${md==='entrar'&&!convite?'<label class="campo">Código da sala<input id="cd" maxlength="6" autocomplete="off" autocapitalize="characters"></label>':''}
 <button class="bt" data-s="${md}">${{criar:'Criar sala',entrar:convite?`Entrar na sala ${esc(convite)}`:'Entrar',exemplo:'Começar o teste'}[md]}</button>${convite?'<button class="b2" data-s="semconvite">Usar outra sala</button>':''}</div>`}

/* ---------- Telas ---------- */
Object.assign(P,{
 inicio(){const j=jogo(),m=mapaFixo(),hoje=listaHoje(),r=ativa(),d=destaque();
  const tr=hoje.length?`<section>${H2(m?`Treino no ${D[m].nome}`:'Treino de hoje',`<button class="lk" data-aba="treino">${sabe(hoje)} de ${hoje.length}</button>`)}<div class="t3">${hoje.map(cartao).join('')}</div></section>`:'';
  const ts=(m?tatsDe(m):[...minhas(),...Object.keys(D).map(k=>({...D[k].t.find(t=>t.k==='Exec'&&t.s==='t')||D[k].t[0],m:k}))]).slice(0,3);
  const tt=`<section>${H2('Táticas',`<button class="lk" data-s="nova">${ic('plus')}Criar tática</button>`)}<div class="lis">${ts.map(t=>cartT(t,m?txtPlacar(naTat(m,t.id)):D[t.m].nome,`data-abret="${esc(t.id)}" data-m="${t.m||m}"`)).join('')}</div>${linkInst()}</section>`;
  const tp=`<div class="tp"><b class="lg">CS2 Companion</b>${botaoEu()}</div>`;
  if(j)return`${tp}${placarGrande(`<button class="bp" data-aba="time">${r?'Ver a tática do round':'Voltar pro time'}</button>`)}<div class="co"><div class="d2">${tr}${tt}</div><section>${H2(`Granadas do ${D[m].nome}`,'<button class="lk" data-aba="mapas">Ver todas</button>')}<div class="t3">${essDe(m).filter(g=>!hoje.includes(g)).slice(0,3).map(cartao).join('')}</div></section></div>`;
  return`${tp}<div class="dh"><div class="hero" data-v>${capa(d)}<div><h1 class="${d.alvo.length>9?'cp2':''}">Smoke<br>${esc(d.alvo)}</h1><p>Granada do dia. ${D[d.m].nome}, de ${esc(d.de)}</p><button class="bt" data-g="${esc(d.id)}" data-m="${d.m}" data-tr>${ic('play')}Treinar agora</button></div></div>
  ${sala?`<div class="tmb">${cincoCores}<h2>Seu time</h2><p class="mu">${souIGL()?'Falta escolher o mapa da partida.':`Esperando ${sala.jogadores[sala.igl]?esc(nomeDe(sala.igl)):'o IGL'} escolher o mapa.`}</p><button class="bt" data-aba="time">Voltar pro time</button></div>`:entrando?entrada():`<div class="tmb">${cincoCores}<h2>Jogar com o time</h2><p class="mu">O IGL manda a tática e cada um recebe a sua função.</p>${erroSala?`<div class="av">${esc(erroSala)}</div>`:''}${window.FIREBASE_CONFIG?'<button class="bt" data-s="modo" data-v="criar">Criar sala</button><button class="b2" data-s="modo" data-v="entrar">Entrar com código</button>':'<button class="bt" data-s="modo" data-v="exemplo">Testar com time de exemplo</button>'}</div>`}</div>
  <div class="co"><section>${H2('Mapas')}<div class="mps">${Object.entries(D).map(([k,x])=>{const e=essDe(k),q=sabe(e);return`<button data-ver="${k}" style="--c:${x.cor}" aria-label="${x.nome}, ${q} de ${e.length} essenciais"><img src="radars/${k}.webp" alt=""><b>${x.nome}</b><em><u style="width:${q/e.length*100}%"></u></em></button>`}).join('')}</div></section><div class="d2">${tr}${tt}</div></div>`},
 treino(){const m=mapaFixo(),l=listaHoje(),todas=essDe(m),n=seguidos(),hj=hojeN(),dw=(new Date().getDay()+6)%7,dias=new Set(ler('dias',[])),prox=l.find(g=>!sei.has(ch(g))),res=l.filter(g=>g!==prox);
  return topoPag(m?`Treino no ${D[m].nome}`:'Treino','',n?`<span class="mu">${n} ${n===1?'dia':'dias seguidos'}</span>`:'')+abasT('treino')+`<div class="sem" aria-label="Dias treinados nesta semana">${[...'STQQSSD'].map((x,i)=>`<i class="${dias.has(hj-dw+i)?'f':''}${i===dw?' h':''}">${x}</i>`).join('')}</div>
  <div class="d2"><div class="col">${prox?`<div class="hero tg">${capa(prox)}<div><h1>${esc(nomeG(prox))}</h1><p>${D[prox.m].nome}, de ${esc(prox.de)}</p><button class="bt" data-g="${esc(prox.id)}" data-m="${prox.m}" data-tr>${ic('play')}Treinar agora</button></div></div>`:`<div class="cx"><h2>${todas.length===sabe(todas)?'Você já acerta todas as essenciais':'Treino de hoje completo'}</h2>${essDe(m).some(g=>!sei.has(ch(g))&&g.v.length)?'<button class="bt" data-s="outras">Treinar mais três</button>':'<p class="mu">As que faltam ainda não têm vídeo. Veja em Mapas.</p>'}</div>`}${res.length?`<div class="t2">${res.map(cartao).join('')}</div>`:''}<p class="mu">Quando acertar no jogo, toque em Já acerto na granada. Os comandos do servidor de treino estão em Ajustes.</p></div>
  <section>${H2('O que você já domina',`<span class="am">${sabe(todas)} de ${todas.length}</span>`)}${(m?Object.entries(TIPO).map(([k,x])=>[x,todas.filter(g=>g.t===k),`var(--${k})`]).filter(x=>x[1].length):Object.entries(D).map(([k,x])=>[x.nome,essDe(k),x.cor])).map(([a,e,c])=>barra(a,[sabe(e),e.length],c)).join('')}</section></div>`},
 time(){if(!sala)return`${modo||convite?topoPag(convite?'Entrar na sala':{criar:'Criar sala',entrar:'Entrar com código',exemplo:'Time de exemplo'}[modo],'').replace('<div class="topo">',`<div class="topo">${convite?'':`<button class="qd" data-s="modo" data-v="" aria-label="Voltar">${ic('chevron-left')}</button>`}`):topoPag('Time')}<div class="est">${entrada()}</div>`;
  const j=jogo();if(!j&&souIGL())return P.partida();const ig=sala.igl&&sala.jogadores[sala.igl],r=ativa(),l=partida(),u=l[l.length-1],ult=ultima(),m=mapaFixo();
  const acao=`${semNet()}${avisoRegras()}${r?`<button class="voce" data-ir="round" style="--c:${corDe(eu)}">${meus(r).length?`Você é ${esc(meus(r).map(k=>FUN[k]).join(' + '))}`:'Round em andamento'}<br>Voltar pra ${esc(tatR(r)?.n||'tática')}</button>`:''}
   ${souIGL()?`<button class="bt" data-s="round">Escolher round</button>${ult?`<button class="b2" data-s="repetir">Repetir ${esc(tatR(ult).n)}</button>`:''}`:`<p class="mu">${!j?`Esperando ${ig?esc(nomeDe(sala.igl)):'o IGL'} escolher o mapa.`:ig?`${esc(nomeDe(sala.igl))} é o IGL. A tática aparece aqui sozinha.`:'Ninguém é o IGL ainda.'}</p>${ig?'':'<button class="bt" data-s="igl">Virar IGL</button>'}`}${cartMotivo()}`;
  const menu=`<div class="mn">${j?(souIGL()?noMenu('clipboard-list','Plano de jogo','data-ir="plano"'):'')+noMenu('chart-no-axes-column','Estatísticas','data-ir="numeros"'):''}${noMenu('users','Arrumar time','data-ir="elenco"')}${souIGL()?noMenu('map','Trocar mapa','data-ir="partida"'):''}${u&&souIGL()?noMenu('rotate-ccw',`Último round: marcar como ${u.g?'perdido':'ganho'}`,`data-s="corrige" data-k="${u.k}"`,' '):''}${noMenu('settings','Ajustes','data-s="cfg"')}${noMenu('log-out','Sair da sala','data-s="sair"',' ')}</div>`;
  if(!j)return topoPag(rede.exemplo?'Time de exemplo':`Sala <span class="cod">${esc(codigo)}</span>`,'',rede.exemplo?'':'<button class="qd" data-s="link">Mandar link</button>')+`<div class="col">${pintaGente()}${acao}${menu}</div>`;
  const pt=parte(eu,foco(m)).filter(g=>!sei.has(ch(g))),hoje=pt.length?pt:listaHoje().filter(g=>!sei.has(ch(g))),rv=(hoje.length?hoje:essDe(m)).slice(0,3);
  return`${placarGrande()}<div class="co"><div class="d2"><div class="col">${pintaGente()}${acao}${menu}</div><section>${H2(pt.length?'Sua parte pra treinar':`Pra rever no ${D[m].nome}`,'<button class="lk" data-ir="treinotime">Treino do time</button>')}<div class="lis">${rv.map(g=>linha(g)).join('')}</div></section></div></div>`},
 elenco(){if(!sala)return P.time();return topoPag('Arrumar time','time')+`<div class="d2"><div class="cx lst">${gente().map(j=>`<div class="ln"><i class="avt" style="--c:${corDe(j.id)}">${inicial(j.nome)}</i><b>${esc(j.nome)} <small>${j.id===sala.igl?'IGL':j.on?'na sala':'saiu'}</small></b>${souIGL()&&j.id!==eu?`<button class="qd" data-s="tirar" data-u="${esc(j.id)}">Tirar</button>`:''}</div>`).join('')}</div>
  <div class="cx"><h2>Sua cor</h2>${cores(ocupadas())}${souIGL()?'<p class="mu">Pra passar o comando, a outra pessoa toca em Virar IGL nesta mesma tela.</p>':'<button class="b2" data-s="igl">Virar IGL</button>'}</div></div>`},
 partida(){if(!souIGL())return P.time();const j=jogo(),t='Qual mapa vai ser jogado?';
  return topoPag(t,j?'time':'',j?'':'<button class="qd" data-s="sair">Sair da sala</button>')+(j?'<p class="mu">Escolher um mapa começa outra partida: o placar volta pra 0 x 0. Os rounds antigos continuam nas estatísticas.</p>':'')+`<div class="mapoes">${Object.entries(D).map(([k,x])=>`<button data-mapao="${k}" style="--c:${x.cor}"><img src="radars/${k}.webp" alt=""><b>${x.nome}</b><span>${txtPlacar(placar(hist().filter(h=>h.mapa===k)))||tatsDe(k).length+' táticas'}</span></button>`).join('')}</div>`},
 escolha(){if(!podeUsar())return P.time();const m=E.mapa=mapaFixo();E.lado||=partida().slice(-1)[0]?.lado||'t';
  const mi=minhas(m).filter(t=>t.s===E.lado),it=t=>cartT(t,txtPlacar(naTat(m,t.id)),`data-usar="${esc(t.id)}"`),pl=listaPlano(m,E.lado);S.lado=E.lado;
  return topoPag('Escolher round','time',`<span class="ld esc">${['t','ct'].map(l=>`<button data-lado="${l}" aria-pressed="${E.lado===l}">${LADO[l]}</button>`).join('')}</span>`)+(pl?pl+'<div class="seg2"><button class="b2" data-e="todast">Ver todas</button><button class="b2" data-ir="plano">Mudar o plano</button></div>':`<div class="l2">${mi.map(it).join('')}${D[m].t.filter(t=>t.s===E.lado).map(it).join('')}</div><div class="seg2"><button class="b2" data-s="nova">${ic('plus')}Criar tática</button>${todasT?'<button class="b2" data-e="todast">Ver só o plano</button>':'<button class="b2" data-ir="plano">Plano de jogo</button>'}</div>`)},
 escala(){if(!podeUsar()||!E.tat||!tat(E.mapa,E.tat))return P.time();const t=tat(E.mapa,E.tat),pr=problemas();
  return topoPag(esc(t.n),'escolha')+`<p class="mu">${LADO[E.lado]}, ${esc(t.k)}. Toque no nome de quem faz cada função.</p>${pr.length?`<div class="av">${pr.map(esc).join('<br>')}</div>`:''}
  <div class="l2">${t.f.map((f,k)=>`<div class="fx"><div class="fh"><div><h3>${FUN[k]}</h3><p>${esc(f.x)||SEMTXT}</p></div><span class="ng">${f.g.map(id=>gran1(id,E.mapa)).join('')}</span></div>
  <div class="quem">${gente().map(j=>`<button data-f="${k}" data-u="${esc(j.id)}" style="--c:${corDe(j.id)}" aria-pressed="${E.f['f'+k]===j.id}">${esc(j.nome)}${j.on?'':' (saiu)'}</button>`).join('')}</div></div>`).join('')}</div>`},
 round(){const r=ativa(),t=r&&tatR(r);if(!t)return topoPag('Round','time')+`<div class="cx"><p>${r?'Não consegui abrir esta tática. Recarregue a página.':'Nenhuma tática agora. Quando o IGL mandar, ela aparece aqui sozinha.'}</p></div>`;
  return`<div class="topo"><button class="qd" data-ir="time" aria-label="Voltar pro time">${ic('chevron-left')}</button><p class="mu" style="flex:1">${D[r.mapa].nome}, ${LADO[r.lado]}, ${esc(t.k)}</p></div><div class="d2 rd"><div class="col"><div id="voce"></div><div id="gran" data-cx class="col"></div></div><div id="equipe" class="col"></div></div>`},
 editar(){if(!R){R=vazia();gR()}const c=(k,n,v,mx,tag='input',dica='')=>`<label class="campo">${n}${tag==='input'?`<input id="r${k}" data-r="${k}" maxlength="${mx}" autocomplete="off" placeholder="${dica}" value="${esc(v)}">`:`<textarea data-r="${k}" maxlength="${mx}" rows="2" placeholder="${dica}">${esc(v)}</textarea>`}</label>`;
  return topoPag(R.id?'Editar tática':'Criar tática',podeUsar()?'escolha':'taticas',!R.id&&temRasc()?'<button class="qd" data-s="zera">Limpar</button>':'')+`<div class="d2"><div class="cx">${c('n','Nome da tática',R.n,40)}
  ${mapaFixo()||R.id?`<p class="mu">Mapa: ${D[R.m].nome}</p>`:`<div class="campo">Mapa<div class="chips">${Object.entries(D).map(([k,x])=>`<button data-rm="${k}" aria-pressed="${R.m===k}">${x.nome}</button>`).join('')}</div></div>`}
  <div class="campo">Lado<div class="chips">${['t','ct'].map(l=>`<button data-rs="${l}" aria-pressed="${R.s===l}">${LADO[l]}</button>`).join('')}</div></div>
  <div class="campo">Tipo<div class="chips">${TIPOS.map(k=>`<button data-rk="${k}" aria-pressed="${R.k===k}">${k}</button>`).join('')}</div></div>
  ${c('call','A call que você fala',R.call,120,'area','Ex.: Exec A, espera as três smokes e sai junto.')}${c('b','Plano B, se der errado',R.b,160,'area','Ex.: Faltou smoke? Volta e entra pelo Palácio.')}</div>
  <div class="col">${FUN.map((f,k)=>`<div class="fx"><h3>${f}</h3>${c('x'+k,'O que faz',R.f[k].x,160,'area')}<div class="chips">${R.f[k].g.map(id=>{const g=ach(id,R.m);return`<button data-tira="${esc(id)}" data-k="${k}" aria-label="Tirar ${esc(nomeG(g))}">${esc(nomeG(g))} ×</button>`}).join('')}<button data-mais="${k}">${ic('plus')}${R.f[k].g.length?'Mudar granadas':'Escolher granadas'}</button></div></div>`).join('')}</div></div>`},
 numeros(){const m=verTudo?null:mapaFixo(),h=hist().filter(x=>!m||x.mapa===m),tr=mapaFixo()?`<button class="qd" data-s="tudo">${verTudo?`Só ${D[mapaFixo()].nome}`:'Todos os mapas'}</button>`:'',tt=topoPag('Estatísticas','time',tr);
  if(!h.length)return tt+`<div class="cx"><p>${sala?'Ainda não tem round marcado. Depois de cada tática, o IGL toca em Ganhamos ou Perdemos, e a conta aparece aqui.':'Entre numa sala pra ver os rounds do time.'}</p></div>`;
  const[g,n]=placar(h),mp=Object.keys(D).map(k=>[D[k].nome,placar(h.filter(x=>x.mapa===k)),D[k].cor]).filter(x=>x[1][1]),ld=[['TR','t'],['CT','ct']].map(([a,k])=>[a,placar(h.filter(x=>x.lado===k)),`var(--${k==='t'?'tr':'ct'})`]).filter(x=>x[1][1]);
  const ts=[...new Set(h.map(x=>x.mapa+'|'+x.tat))].map(k=>{const[q,i]=k.split('|');return[h.filter(x=>x.tat===i).slice(-1)[0].nome||tat(q,i)?.n||'Tática apagada',D[q]?.nome||q,naTat(q,i)]}).sort((a,b)=>b[2][1]-a[2][1]||b[2][0]-a[2][0]);
  return tt+`<div class="cheio"><div class="gran">${g} de ${n}</div><b>rounds ganhos${m?` no ${D[m].nome}`:''} com tática mandada pela sala</b></div><div class="d2"><div class="cx"><h2>Por lado</h2>${ld.map(x=>barra(...x)).join('')}${m?'':`<h2>Por mapa</h2>${mp.map(x=>barra(...x)).join('')}`}</div>${cartMotivos(h)}
  <div class="cx"><h2>Por tática</h2><div class="lst">${ts.map(([a,q,[x,y]])=>`<div class="ln"><b>${esc(a)}${m?'':` <small>${esc(q)}</small>`}</b><span>${x} de ${y}</span></div>`).join('')}</div></div></div>`}
});
let chaveG='';
// Só o que mudou é redesenhado, pra o vídeo não recomeçar quando alguém toca em Entendi
function pintaRound(){const r=ativa(),t=r&&tatR(r);if(!t||!$('#voce'))return;
 const m=meus(r),ids=m.flatMap(k=>t.f[k].g),n=nomeDe(eu);
 $('#voce').innerHTML=`${r.b?`<div class="voce pb"><h1>Plano B</h1>${esc(t.b)||'O IGL mudou o plano. Ouça a call.'}</div>`:''}<div class="voce" style="--c:${corDe(eu)}">${m.length?`${esc(n)}, você é<h1>${esc(m.map(k=>FUN[k]).join(' + '))}</h1>${m.map(k=>esc(t.f[k].x)).filter(Boolean).join('<br>')||'Combine o seu papel com o IGL.'}`:`${esc(n)}, você está sem função<h1>${esc(t.n)}</h1>Combine com o IGL e ajude o Entry.`}</div>`;
 const k=[codigo,r.n,r.mapa,ids.join(),gsel].join('|');if(k!==chaveG||!$('#gran').dataset.ok){chaveG=k;const x=$('#gran');x.dataset.ok=1;const g=ids.length?ach(ids[gsel]||ids[0],r.mapa):null,todas=t.f.flatMap(f=>f.g).map(id=>ach(id,r.mapa));
  x.innerHTML=g?`${ids.length>1?`<div class="gtab">${ids.map((id,i)=>{const q=ach(id,r.mapa);return`<button data-gs="${i}" aria-pressed="${i===gsel}">${ic(TIC[q.t])}${esc(nomeG(q))}</button>`}).join('')}</div>`:`<h2>${esc(nomeG(g))}</h2>`}<p class="mu">de ${esc(g.de)}</p><div class="pal">${video(g)}</div>${passos(g)}`:todas.length?`<h2>Granadas do time</h2><p class="mu">Círculo cheio: onde cai. Entre depois delas.</p><div class="mr">${rad(todas,{foco:true,cobre:true,m:r.mapa})}</div>`:'';if(g)ligar(x,g)}
 const st=u=>u===sala.igl?'IGL':!sala.jogadores[u]?.on?'saiu':sala.ok?.[u]===r.n?'Entendi':'<span style="color:var(--ac)">lendo…</span>',pl=naTat(r.mapa,r.tat);
 const sem=gente().filter(j=>j.on&&!Object.values(r.f||{}).includes(j.id)),ln=(u,nome,f)=>`<div class="ln">${u?`<i class="avt" style="--c:${corDe(u)}">${inicial(nome)}</i>`:'<i class="avt vz"></i>'}<b>${esc(nome)} <small>${f}</small></b><span>${u?st(u):''}</span></div>`;
 $('#equipe').innerHTML=`${ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>'}<div class="fala">“${esc(t.call)}”</div>${r.b||!t.b?'':`<div class="pb"><b>Se der errado</b>${esc(t.b)}</div>`}
 <div class="cx"><h2>${esc(t.n)}</h2><div class="lst">${FUN.map((f,k)=>{const u=r.f?.['f'+k];return ln(u,u?nomeDe(u):'Ninguém',f)}).join('')}${sem.map(j=>ln(j.id,j.nome,'sem função')).join('')}</div>
 ${pl[1]?`<p class="mu">Com o time: ${txtPlacar(pl)}.</p>`:''}${souIGL()?'<div class="seg2"><button class="b2" data-s="round">Trocar tática</button><button class="b2" data-s="cancela">Cancelar tática</button></div>':''}</div>`}
function rodape(){const r=ativa();let h='';
 if(tela==='escala'&&podeUsar()&&E.tat)h=`<button class="bt" data-s="mandar" ${Object.keys(E.f).length?'':'disabled'}>Mandar pro time</button>`;
 if(tela==='editar')h='<button class="bt" data-s="salvar">Salvar tática</button>';
 if(tela==='granada')h='<button class="bt" data-e="salvag">Salvar granada</button>';
 if(tela==='round'&&r)h=souIGL()?`<button class="g" data-s="ganhou">Ganhamos</button><button class="p" data-s="perdeu">Perdemos</button><button data-s="planob" aria-pressed="${!!r.b}">${r.b?'Cancelar plano B':'Plano B'}</button>`:sala.ok?.[eu]===r.n?'':'<button class="bt" data-s="entendi">Entendi</button>';
 if($r._h!==h){$r._h=h;$r.innerHTML=h}}
function pinta(){ // chegou coisa nova da rede
 if(tela==='round'&&$('#voce')&&ativa()){pintaRound();rodape();return}
 if(['granadas','taticas','mapas','treino','editar','granada'].includes(tela)||$('#pega').open){pintaNav();return}
 if($p.contains(document.activeElement)&&document.activeElement.matches('input,textarea'))return;
 fica()}
const ABA={inicio:'inicio',mapas:'mapas',granadas:'mapas',taticas:'mapas',editar:'mapas',granada:'mapas',treino:'treino',treinotime:'treino'};
const botaoEu=()=>{const n=ler('nome','');return`<button class="eu" data-s="cfg" aria-label="Ajustes" style="--c:${CORES[minhaCor][0]}">${n?inicial(n):ic('settings')}</button>`};
function pintaNav(){const a=tela==='plano'&&!mapaFixo()?'mapas':ABA[tela]||'time',h=`<b class="lg">CS2 Companion</b><div class="ab">${[['inicio','house','Início'],['mapas','map','Mapas'],['treino','crosshair','Treino'],['time','users','Time']].map(([k,i,t])=>`<button data-aba="${k}" ${k===a?'aria-current="page"':''} class="${k==='time'&&ativa()?'vivo':''}">${ic(i)}${t}</button>`).join('')}</div>${botaoEu()}`,x=$('#nav');if(x._h!==h){x._h=h;x.innerHTML=h}}
function mostra(){
 const h=location.hash.slice(1);tela=P[h]?h:'inicio';if(tela==='mapas'&&mapaFixo())tela='granadas';
 const mp=mapaFixo(),doMapa=['granadas','taticas'].includes(tela),c=doMapa?D[S.mapa].cor:tela==='plano'?D[mp||S.mapa].cor:tela==='granada'&&G?D[G.m].cor:mp&&tela!=='editar'?D[mp].cor:tela==='editar'&&R?D[R.m].cor:COR;
 document.body.className=`t-${tela}${mp||doMapa?' fixo':''}${doMapa?' mapa':''}${['round','escala','escolha','editar','granada'].includes(tela)?' foco':''}`;document.documentElement.style.setProperty('--ac',c);
 $p.innerHTML=`<div class="pg">${P[tela]()}</div>`;if(tela==='round')pintaRound();if(doMapa)pintaMapa();if(tela==='inicio')ligaHeroi();rodape();pintaNav()}
addEventListener('hashchange',()=>{fechaDlg();mostra();$p.scrollTop=0});

/* ---------- Ajustes ---------- */
function abreCfg(){$('#meunome').value=ler('nome','');pintaAjustes();pintaInst();$('#nomes').innerHTML=FUN.map((f,i)=>`<label for="n${i}">${f}<input id="n${i}" value="${esc(nomes[i])}" maxlength="16" autocomplete="off"></label>`).join('');$('#cfg').showModal()}
function pintaAjustes(){$('#mincor').innerHTML=cores(sala?ocupadas():[]);const s=$('#som');s.setAttribute('aria-pressed',som);s.textContent=som?'Som da tática: ligado':'Som da tática: desligado';
 const n=minhas().length,ng=meusIds().length;const cont=[n&&`${n} ${n===1?'tática':'táticas'}`,ng&&`${ng} ${ng===1?'granada':'granadas'}`].filter(Boolean).join(' e ');$('#txlivro').textContent=!cont?'Você ainda não criou nenhuma. Use Criar tática em Táticas ou Adicionar granada em Granadas.':nuvem?`${cont} neste aparelho e na nuvem. Abra o link no outro aparelho pra usar lá também. Quem abrir esse link pode editar, então mande só pra você.`:`${cont} só neste aparelho por enquanto. A cópia na nuvem ainda não conectou.`;$('#lklivro').hidden=!cont||!nuvem}

/* ---------- Toques ---------- */
$p.addEventListener('input',e=>{const k=e.target.dataset.r;if(k&&R){if(k[0]==='x')R.f[+k[1]].x=e.target.value;else R[k]=e.target.value;gR()}
 if(e.target.id==='nm'){const v=e.target.value.trim();$('#eu i').textContent=[...(v||'?')][0].toUpperCase();$('#eu b').textContent=v||'Seu nome'}});
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ir)return ir(d.ir);
 if(d.aba)return d.aba==='time'&&ativa()&&tela!=='round'?ir('round'):(modo='',ir(d.aba));
 if(d.abre)return abre(d.abre,d.m);
 if(d.cor!==undefined){const n=$('#nm')?.value;if(n)gravar('nome',n.trim().slice(0,16));mudaCor(+d.cor);if($('#cfg').open)pintaAjustes();if(!sala||tela==='elenco')fica();return}
 if(d.abret){const t=tat(d.m,d.abret);S.mapa=d.m;S.lado=t.s;S.area='A';sel=null;tsel=t.id;andar=null;ir('taticas');if(FONE.matches)setTimeout(()=>$(`[data-t="${CSS.escape(t.id)}"]`)?.click(),60);return}
 if(d.mapao){b.disabled=true;if(jogo()&&d.mapao===mapaFixo()&&!partida().length)return ir('time');return poe('jogo',{mapa:d.mapao,n:sala.round?.n||0,ts:Date.now()}).then(()=>{b.disabled=false})}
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
 if(d.pega){const f=R.f[pg.k];if(f.g.includes(d.pega))f.g=f.g.filter(x=>x!==d.pega);else if(f.g.length>=4){b.querySelector('.mk').textContent='Máximo 4';return}else f.g.push(d.pega);gR();return pintaPega()}
 const r=ativa();
 switch(d.s){
  case'cfg':return abreCfg();
  case'filtro':pintaFiltro();return $('#filt').showModal();
  case'modo':modo=d.v;erroSala='';if(tela==='time')mostra();else ir('time');$('#nm')&&!$('#nm').value&&$('#nm').focus();return;
  case'outras':{const h=ler('treino',{});delete h[mapaFixo()||'todos'];gravar('treino',h);return fica()}
  case'criar':case'entrar':case'exemplo':{const n=($('#nm')?.value??ler('nome','')).trim();if(!n&&!$('#nm')){modo='exemplo';return ir('time')}if(!n){erroSala='Coloque o seu nome primeiro.';mostra();return $('#nm').focus()}gravar('nome',n.slice(0,16));
   if(d.s==='exemplo'){ir('time');return entra('EXEMPLO',{exemplo:true})}if(d.s==='criar')return entra(novoCodigo(),{criar:true});
   const c=(convite||$('#cd').value).trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(c)){erroSala='O código tem 6 letras e números.';return mostra()}await entra(c);if(sala||rede)convite=null;return}
  case'denovo':return entra(ler('sala',''));
  case'semconvite':convite=null;erroSala='';modo='';return mostra();
  case'link':{const u=location.origin+location.pathname+'?sala='+codigo;if(navigator.share&&FONE.matches)return navigator.share({title:'Sala de CS2',url:u}).catch(()=>{});return copia(u,b)}
  case'igl':await poe('igl',eu);return ir('time');
  case'sair':return sair();
  case'tirar':return poe('jogadores/'+d.u,null);
  case'round':E.lado=null;return ir('escolha');
  case'mandar':b.disabled=true;await manda(E);return rodape();
  case'repetir':{b.disabled=true;const u=ultima();if(u)await manda(u);return}
  case'entendi':return poe('ok/'+eu,r.n);
  case'planob':return poe('round/b',!r.b);
  case'cancela':return poe('round/x',true);
  case'ganhou':case'perdeu':return poe('hist/r'+r.n,{mapa:r.mapa,lado:r.lado,tat:r.tat,nome:tatR(r).n.slice(0,40),g:d.s==='ganhou',ts:Date.now()});
  case'corrige':motOk=0;return rede.junta({[`hist/r${d.k}/g`]:!sala.hist['r'+d.k].g,[`hist/r${d.k}/m`]:null}).catch(()=>aviso('Não consegui salvar. Confira a internet.'));
  case'tudo':verTudo=!verTudo;return mostra();
  case'nova':if(R?.id||!temRasc()||(mapaFixo()&&R.m!==mapaFixo()))R=vazia();gR();return ir('editar');
  case'editar':case'copiar':{const t=structuredClone(tat(S.mapa,d.id));R={id:d.s==='editar'?t.id:null,m:S.mapa,s:t.s,k:t.k,n:d.s==='editar'?t.n:(t.n+' (minha)').slice(0,40),call:t.call,b:t.b,f:t.f.map(f=>({x:f.x,g:[...f.g]}))};gR();return ir('editar')}
  case'zera':R=null;R=vazia();gR();return mostra();
  case'apagar':if(!b._c){b._c=1;b.textContent='Apagar mesmo?';setTimeout(()=>{b._c=0;b.textContent='Apagar'},3000);return}guarda(d.id,'');tsel='';b.closest('dialog')?.close();aviso('Tática apagada.');return fica();
  case'salvar':return salvaTat();
  case'som':som=!som;gravar('som',som);pintaAjustes();if(som)toca('tatica');return;
  case'livro':return copia(location.origin+location.pathname+'?minhas='+livro,b)}
});
$('#pega').addEventListener('close',()=>{if(tela==='editar')fica()});

/* ---------- Começo ---------- */
{const u=new URLSearchParams(location.search),q=u.get('sala')?.toUpperCase(),l=u.get('minhas');
 if(l&&/^[A-Za-z0-9]{20}$/.test(l)){livro=l;gravar('livro',l);aviso('Suas táticas vão aparecer neste aparelho.')}
 if(q){if(/^[A-HJ-NP-Z2-9]{6}$/.test(q))convite=q;else erroSala='Esse link de sala não está certo.'}
 if(q||l)history.replaceState(null,'',location.pathname+(q?'#time':'#taticas'));
 registra();mostra();ligaLivro();const c=convite||ler('sala',null);if(c&&ler('nome','')&&window.FIREBASE_CONFIG)entra(c).then(()=>{if(rede)convite=null})}
