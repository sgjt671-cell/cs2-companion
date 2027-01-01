// Hub, sala do time, treino e números
const COR='#e3b04b',hist=()=>Object.values(sala?.hist||{}),$p=$('#pag'),$r=$('#rod');
let rede=null,sala=null,eu=null,codigo=null,ligado=false,tela='inicio',E={mapa:null,lado:'t',tat:null,f:{}},gsel=0,erroSala='',entrando=false,convite=null;
const souIGL=()=>!!sala&&sala.igl===eu;
const gente=()=>Object.entries(sala?.jogadores||{}).map(([id,j])=>({id,...j})).sort((a,b)=>(a.ts||0)-(b.ts||0));
const nomeDe=id=>sala?.jogadores?.[id]?.nome||'alguém que saiu';
const tat=(m,id)=>D[m]?.t.find(t=>t.id===id);
const ir=t=>{location.hash===('#'+t)?mostra():location.hash=t};
function aviso(t){$('#aviso')?.remove();const d=document.createElement('div');d.id='aviso';d.setAttribute('role','status');d.textContent=t;document.body.append(d);setTimeout(()=>d.remove(),3200)}

/* ---------- Rede: Firebase de verdade ou time de exemplo, com as mesmas funções ---------- */
const script=u=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=u;s.onload=ok;s.onerror=()=>no(new Error('sem-internet'));document.head.append(s)});
let fb;
async function firebaseRede(){
 const c=window.FIREBASE_CONFIG;
 if(!fb){for(const n of['app','auth','database'])await script(`lib/firebase-${n}-compat.js`);
  firebase.initializeApp(c);fb={db:firebase.database(),au:firebase.auth()};
  if(c.emu){fb.db.useEmulator('127.0.0.1',9000);fb.au.useEmulator('http://127.0.0.1:9099',{disableWarnings:true})}}
 const u=fb.au.currentUser||await new Promise(r=>{const f=fb.au.onAuthStateChanged(x=>{f();r(x)})})||(await fb.au.signInAnonymously()).user;
 let ref,con,sai;
 return{uid:u.uid,
  le:async c=>(await fb.db.ref('salas/'+c).once('value')).val(),
  abre(c,nome,ts,cb,on){ref=fb.db.ref('salas/'+c);const meu=ref.child('jogadores/'+u.uid);con=fb.db.ref('.info/connected');sai=meu.child('on').onDisconnect();
   con.on('value',async s=>{on(!!s.val());if(s.val()){await sai.set(false);if(ref)meu.update({nome:ler('nome',nome),on:true,ts}).catch(()=>{})}});
   ref.on('value',s=>cb(s.val()),()=>cb(null))},
  poe:(p,v,c)=>fb.db.ref('salas/'+(c||codigo)+'/'+p).set(v),
  junta:v=>ref.update(v),
  fecha(){sai?.cancel();con?.off();ref?.off();ref=null}}}
function exemploRede(){
 let d={jogadores:{b:{nome:'Bia',on:true,ts:2},r:{nome:'Rafa',on:true,ts:3},t:{nome:'Teco',on:true,ts:4},j:{nome:'Ju',on:true,ts:5}},hist:{}},cb;const avisa=()=>cb?.(structuredClone(d));
 const poe=(p,v)=>{const k=p.split('/'),u=k.pop();let o=d;for(const x of k)o=o[x]??={};v===null?delete o[u]:o[u]=v;avisa()};
 return{uid:'eu',exemplo:true,le:async()=>d,
  abre(c,nome,ts,f,on){cb=f;on(true);avisa()},poe:async(p,v)=>poe(p,v),
  junta:async v=>{for(const[p,x]of Object.entries(v))poe(p,x);if(v.round)['b','r','t','j'].forEach((u,i)=>setTimeout(()=>d.round?.n===v.round.n&&poe('ok/'+u,v.round.n),900+i*700))},
  fecha(){cb=null}}}

/* ---------- Entrar, criar e sair ---------- */
const novoCodigo=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(6))].map(x=>a[x%32]).join('')};
// Sem internet o Firebase espera pra sempre; aqui desiste depois de 12 segundos
const prazo=p=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(new Error('demorou')),12000))]);
async function entra(c,{criar=false,exemplo=false}={}){
 const nome=ler('nome','');if(!nome||entrando)return;entrando=true;erroSala='';mostra();
 try{
  const rd=exemplo?exemploRede():await prazo(firebaseRede()),ja=criar||exemplo?null:await prazo(rd.le(c));
  if(!criar&&!exemplo&&!ja)throw new Error('nao-achei');
  const ts=ja?.jogadores?.[rd.uid]?.ts||Date.now();
  rede=rd;eu=rd.uid;codigo=c;
  await prazo(rd.poe('jogadores/'+eu,{nome,on:true,ts:exemplo?1:ts},c));
  if(criar||exemplo)await prazo(rd.poe('igl',eu,c));
  if(!exemplo)gravar('sala',c);
  rd.abre(c,nome,ts,chegou,on=>{if(ligado!==on){ligado=on;if(sala)pinta()}});
 }catch(e){rede=null;codigo=null;console.warn(e);
  if(e.message==='nao-achei')gravar('sala',null);
  erroSala=e.message==='nao-achei'?'Não achei essa sala. Confira o código com quem criou.':'Não consegui ligar a sala. Confira a internet e tente de novo.'}
 entrando=false;mostra()}
function larga(msg){rede?.fecha();rede=null;sala=null;codigo=null;ligado=false;gravar('sala',null);if(msg)aviso(msg);ir('inicio')}
async function sair(){const r=rede,i=souIGL();r.fecha();try{if(i)await r.poe('igl',null);await r.poe('jogadores/'+eu,null)}catch{}larga()}
function chegou(v){
 if(!rede)return;if(!v?.jogadores?.[eu])return sala?larga('Você saiu da sala.'):undefined;
 const n=sala?.round?.n;sala=v;
 const r=v.round;if(r&&r.n!==n){const k=codigo+':'+r.n;if(ler('visto','')!==k){gravar('visto',k);gsel=0;document.querySelectorAll('dialog[open]').forEach(d=>d.close());try{navigator.vibrate?.(200)}catch{}return ir('round')}}
 pinta()}
function mudaNome(v){v=v.trim().slice(0,16);if(!v)return;gravar('nome',v);if(rede)rede.poe('jogadores/'+eu+'/nome',v).catch(()=>{});else mostra()}

/* ---------- Contas ---------- */
const placar=l=>[l.filter(h=>h.g).length,l.length],txtPlacar=([g,n])=>n?`${g} de ${n} ${n===1?'round ganho':'rounds ganhos'}`:'';
const naTat=(m,id)=>placar(hist().filter(h=>h.mapa===m&&h.tat===id));
const ESS=Object.values(D).flatMap(x=>x.g.filter(g=>g.e&&!g.velho));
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
async function manda(x){const n=(sala.round?.n||0)+1;try{await rede.junta({round:{n,mapa:x.mapa,lado:x.lado,tat:x.tat,f:x.f,b:false},escala:x.f,['ok/'+eu]:n})}catch(e){console.warn(e);aviso('Não consegui mandar. Você ainda é o IGL?')}}
const poe=(p,v)=>rede.poe(p,v).catch(e=>{console.warn(e);aviso('Não consegui salvar. Confira a internet.')});

/* ---------- Telas ---------- */
const volta=(t,p='inicio',extra='')=>`<div class="topo"><button data-ir="${p}">Voltar</button><h1>${t}</h1>${extra}</div>`;
const cartaoGente=()=>`<div class="gente">${gente().map(j=>`<div class="${j.id===sala.igl?'igl':''} ${j.on?'':'off'}"><i>${esc([...j.nome][0].toUpperCase())}</i>${esc(j.nome)}<br><span class="mut">${j.id===sala.igl?'IGL':j.on?'na sala':'saiu'}</span></div>`).join('')}${'<div class="vaga"><i>+</i><span class="mut">livre</span></div>'.repeat(Math.max(0,5-gente().length))}</div>`;
function cartaoSala(){
 if(entrando)return'<div class="cx"><h2>Ligando a sala…</h2></div>';
 if(sala){const r=sala.round,meu=r?meus(r):[];
  return`${r?`<button class="voce" data-ir="round">${meu.length?`Round atual: você é <b>${esc(meu.map(k=>FUN[k]).join(' + '))}</b>`:'Ver a tática do round'}<br>${esc(tat(r.mapa,r.tat)?.n||'')}</button>`:''}
  <div class="cx"><div class="topo"><div style="flex:1"><span class="mut">${rede.exemplo?'Time de exemplo':'Código da sala'}</span><div class="cod">${rede.exemplo?'Exemplo':esc(codigo)}</div></div>${rede.exemplo?'':'<button data-s="link">Mandar link</button>'}</div>
  ${ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>'}${cartaoGente()}
  ${souIGL()?'<button class="forte" data-ir="mapas">Escolher tática do round</button>':`<p class="mut">${sala.igl&&sala.jogadores[sala.igl]?`${esc(nomeDe(sala.igl))} escolhe as táticas.`:'Ninguém é o IGL ainda.'}</p><button data-s="igl">Virar IGL</button>`}
  <div class="seg2"><button data-ir="time">Arrumar o time</button><button data-s="sair">Sair da sala</button></div></div>`}
 const nome=ler('nome',''),tem=!!window.FIREBASE_CONFIG;
 return`<div class="cx"><h2>${convite?`Entrar na sala ${esc(convite)}`:'Sala do time'}</h2>${erroSala?`<div class="av">${esc(erroSala)}</div>`:''}
 <label style="display:grid;gap:6px">Seu nome<input id="nm" maxlength="16" autocomplete="off" value="${esc(nome)}"></label>
 ${!tem?'<p class="mut">A sala com o seu time ainda não está ligada. Enquanto isso, teste com um time de exemplo.</p>':convite?'<button class="forte" data-s="entrar">Entrar</button><button data-s="semconvite">Usar outra sala</button>':
 '<button class="forte" data-s="criar">Criar sala</button><div class="linha"><input id="cd" maxlength="6" autocomplete="off" autocapitalize="characters" placeholder="Código" aria-label="Código da sala" style="flex:1"><button data-s="entrar">Entrar</button></div>'}
 ${erroSala&&!convite&&ler('sala',null)?`<button data-s="denovo">Tentar a sala ${esc(ler('sala',''))} de novo</button>`:''}<button data-s="exemplo">Testar com time de exemplo</button></div>`}
const meus=r=>FUN.map((_,k)=>k).filter(k=>r.f?.['f'+k]===eu);
const P={
 inicio(){const nome=ler('nome',''),h=hist(),feitas=ESS.filter(g=>sei.has(ch(g))).length;
  return`<div class="topo"><h1>${nome?`Fala, ${esc(nome)}`:'CS2 Companion'}</h1><button data-s="cfg">Ajustes</button></div><div class="duas"><div style="display:grid;gap:12px">${cartaoSala()}</div>
  <div class="tiles"><button data-ir="granadas" style="background:#3c4a51"><img src="radars/${S.mapa}.webp" alt=""><b>Granadas</b><span>6 mapas</span></button><button data-ir="taticas" style="background:#5b4320"><b>Táticas</b><span>${Object.values(D).reduce((a,x)=>a+x.t.length,0)} prontas</span></button>
  <button data-ir="treino" style="background:#274a5c"><b>Treino</b><span>${feitas} de ${ESS.length} que você já acerta</span></button><button data-ir="numeros" style="background:#553226"><b>Estatísticas</b><span>${h.length?txtPlacar(placar(h)):'Rounds do time'}</span></button></div></div>`},
 time(){if(!sala)return P.inicio();return volta('Time')+`<div class="cx"><div class="lst">${gente().map(j=>`<div class="ln"><b>${esc(j.nome)} <small>${j.id===sala.igl?'IGL':j.on?'na sala':'saiu'}</small></b>${souIGL()&&j.id!==eu?`<button data-s="tirar" data-u="${esc(j.id)}">Tirar</button>`:''}</div>`).join('')}</div>${souIGL()?'<p class="mut">Pra passar o comando, a outra pessoa toca em Virar IGL na tela inicial dela.</p>':'<button data-s="igl">Virar IGL</button>'}</div>`},
 mapas(){if(!souIGL())return P.inicio();return volta('Qual mapa?')+`<div class="mapoes">${Object.entries(D).map(([k,x])=>`<button data-mapao="${k}" style="--c:${x.cor}"><img src="radars/${k}.webp" alt=""><b>${x.nome}</b><span>${txtPlacar(placar(hist().filter(h=>h.mapa===k)))||x.t.length+' táticas'}</span></button>`).join('')}</div>`},
 escolha(){if(!souIGL())return P.inicio();E.mapa||=sala.round?.mapa||'mirage';const m=E.mapa;
  return volta(D[m].nome,'mapas')+`<div class="seg2"><button data-lado="t" aria-pressed="${E.lado==='t'}">TR</button><button data-lado="ct" aria-pressed="${E.lado==='ct'}">CT</button></div>
  <div class="lst2">${D[m].t.filter(t=>t.s===E.lado).map(t=>`<button class="it" data-usar="${t.id}" data-m="${m}" style="--c:var(--ac)"><i></i><span><b>${esc(t.n)}</b><small>${esc([t.k,txtPlacar(naTat(m,t.id))].filter(Boolean).join(' · '))}</small></span><span></span></button>`).join('')}</div>`},
 escala(){if(!souIGL()||!E.tat)return P.inicio();const t=tat(E.mapa,E.tat),pr=problemas();
  return volta(esc(t.n),'escolha')+`<p class="mut">${D[E.mapa].nome} · ${E.lado==='t'?'TR':'CT'} · ${esc(t.k)}. Toque no nome de quem faz cada função.</p>${pr.length?`<div class="av">${pr.map(esc).join('<br>')}</div>`:''}
  <div class="fxs">${t.f.map((f,k)=>`<div class="fx"><div><h3>${FUN[k]}</h3><p>${esc(f.x)}</p></div>${f.g.length?`<div class="gr">${f.g.map(id=>{const g=ach(id,E.mapa);return`<button data-abre="${esc(id)}" data-m="${E.mapa}" style="--c:var(--${g.t})"><i></i>${TIPO[g.t]} ${esc(g.alvo)}</button>`}).join('')}</div>`:''}
  <div class="quem">${gente().map(j=>`<button data-f="${k}" data-u="${esc(j.id)}" aria-pressed="${E.f['f'+k]===j.id}">${esc(j.nome)}${j.on?'':' (saiu)'}</button>`).join('')}</div></div>`).join('')}</div>`},
 round(){const r=sala?.round,t=r&&tat(r.mapa,r.tat);if(!t)return volta('Round')+'<div class="cx"><p>Nenhuma tática ainda. Quando o IGL mandar, ela aparece aqui sozinha.</p></div>';
  return`<div class="topo"><button data-ir="inicio">Início</button><p class="mut" style="flex:1">${D[r.mapa].nome} · ${r.lado==='t'?'TR':'CT'} · ${esc(t.k)}</p></div><div class="duas rd"><div style="display:grid;gap:12px"><div id="voce"></div><div id="gran" data-cx style="display:grid;gap:10px"></div></div><div id="equipe" style="display:grid;gap:12px"></div></div>`},
 treino(){const fal=ESS.filter(g=>!sei.has(ch(g))&&g.v.length),h=new Date(),dia=Math.floor((h-h.getTimezoneOffset()*6e4)/864e5);
  const hoje=ler('treino',{});if(hoje.dia!==dia||!hoje.ids){hoje.dia=dia;hoje.ids=[0,1,2].map(i=>fal.length?ch(fal[(dia*7+i*13)%fal.length]):null).filter((x,i,a)=>x&&a.indexOf(x)===i);gravar('treino',hoje)}
  const l=hoje.ids.map(k=>ESS.find(g=>ch(g)===k)).filter(Boolean),f=ESS.filter(g=>sei.has(ch(g))).length;
  return volta('Treino')+`<div class="cx" style="background:var(--ac);color:#14181a"><div class="gran">${f} de ${ESS.length}</div><b>granadas essenciais que você já acerta</b><div class="pbar" style="background:#0003"><i style="width:${f/ESS.length*100}%;background:#14181a"></i></div></div>
  <div class="cx"><h2>Treino de hoje</h2>${l.length?`<div class="lst">${l.map(g=>`<div class="ln"><button style="flex:1;text-align:left;padding:8px 14px" data-abre="${esc(g.id)}" data-m="${g.m}">${TIPO[g.t]} ${esc(g.alvo)}<br><span class="mut" style="font-weight:400">${D[g.m].nome}, de ${esc(g.de)}</span></button><button data-sei="${esc(ch(g))}" aria-pressed="${sei.has(ch(g))}" ${sei.has(ch(g))?'class="forte"':''}>${sei.has(ch(g))?'✓ Já acerto':'Já acerto'}</button></div>`).join('')}</div><p class="mut">Amanhã aparecem outras três. Os comandos do servidor de treino estão em Ajustes.</p>`:'<p>Você já acerta todas as essenciais com vídeo.</p>'}</div>
  <div class="cx"><h2>Por mapa</h2>${Object.entries(D).map(([k,x])=>{const e=ESS.filter(g=>g.m===k),q=e.filter(g=>sei.has(ch(g))).length;return`<div class="num"><span>${x.nome}</span><div class="pbar"><i style="width:${q/e.length*100}%"></i></div><b>${q} de ${e.length}</b></div>`}).join('')}</div>`},
 numeros(){const h=hist();if(!h.length)return volta('Estatísticas')+`<div class="cx"><p>${sala?'Ainda não tem round marcado. Depois de cada tática, o IGL toca em Ganhamos ou Perdemos, e a conta aparece aqui.':'Entre numa sala pra ver os rounds do time.'}</p></div>`;
  const [g,n]=placar(h),linha=(a,[x,y])=>`<div class="num"><span>${a}</span><div class="pbar"><i style="width:${x/y*100}%"></i></div><b>${x} de ${y}</b></div>`;
  const mp=Object.keys(D).map(k=>[D[k].nome,placar(h.filter(x=>x.mapa===k))]).filter(x=>x[1][1]),ld=[['TR','t'],['CT','ct']].map(([a,k])=>[a,placar(h.filter(x=>x.lado===k))]).filter(x=>x[1][1]);
  const ts=[...new Set(h.map(x=>x.mapa+'|'+x.tat))].map(k=>{const[m,i]=k.split('|');return[tat(m,i)?.n||'Tática antiga',D[m]?.nome||m,naTat(m,i)]}).sort((a,b)=>b[2][1]-a[2][1]||b[2][0]-a[2][0]);
  return volta('Estatísticas')+`<div class="cx" style="background:var(--ac);color:#14181a"><div class="gran">${g} de ${n}</div><b>rounds ganhos com tática mandada pela sala</b></div><div class="duas"><div class="cx"><h2>Por mapa</h2>${mp.map(x=>linha(...x)).join('')}<h2>Por lado</h2>${ld.map(x=>linha(...x)).join('')}</div>
  <div class="cx"><h2>Por tática</h2><div class="lst">${ts.map(([a,m,[x,y]])=>`<div class="ln"><b>${esc(a)} <small>${esc(m)}</small></b><span>${x} de ${y}</span></div>`).join('')}</div></div></div>`}
};
let chaveG='';
// Só o que mudou é redesenhado, pra o vídeo não recomeçar quando alguém toca em Entendi
function pintaRound(){const r=sala?.round,t=r&&tat(r.mapa,r.tat);if(!t||!$('#voce'))return;
 const m=meus(r),ids=m.flatMap(k=>t.f[k].g),n=ler('nome','');
 $('#voce').innerHTML=`${r.b?`<div class="voce pb" style="margin-bottom:12px"><h1 style="font-size:38px">Plano B</h1>${esc(t.b)}</div>`:''}<div class="voce">${m.length?`${esc(n)}, você é<h1>${esc(m.map(k=>FUN[k]).join(' + '))}</h1>${m.map(k=>esc(t.f[k].x)).join('<br>')}`:`${esc(n)}, você está sem função<h1 style="font-size:36px">${esc(t.n)}</h1>Combine com o IGL e ajude o Entry.`}</div>`;
 const k=[codigo,r.n,r.mapa,ids.join(),gsel].join('|');if(k!==chaveG||!$('#gran').dataset.ok){chaveG=k;const x=$('#gran');x.dataset.ok=1;const g=ids.length?ach(ids[gsel]||ids[0],r.mapa):null;
  x.innerHTML=g?`${ids.length>1?`<div class="gtab">${ids.map((id,i)=>{const q=ach(id,r.mapa);return`<button data-gs="${i}" aria-pressed="${i===gsel}">${i+1}. ${TIPO[q.t]} ${esc(q.alvo)}</button>`}).join('')}</div>`:`<h2>${TIPO[g.t]} ${esc(g.alvo)}</h2>`}<p class="mut">de ${esc(g.de)}</p>${corpo(g)}`:`<h2>Granadas do time</h2><p class="mut">Círculo cheio: onde cai. Entre depois delas.</p>${radar(t.f.flatMap(f=>f.g).map(id=>ach(id,r.mapa)).filter(q=>!q.low),null,0,r.mapa)}`;if(g)ligar(x,g)}
 const H=sala.hist?.['r'+r.n],pl=naTat(r.mapa,r.tat),st=u=>u===sala.igl?'IGL':!sala.jogadores[u]?.on?'saiu':sala.ok?.[u]===r.n?'Entendi':'<span style="color:var(--ac)">lendo…</span>';
 const sem=gente().filter(j=>j.on&&!Object.values(r.f||{}).includes(j.id));
 $('#equipe').innerHTML=`${ligado?'':'<div class="av">Sem conexão. Tentando de novo…</div>'}<div class="call">“${esc(t.call)}”</div>${r.b?'':`<div class="tat"><b>Se der errado:</b> ${esc(t.b)}</div>`}
 <div class="cx"><h2>${esc(t.n)}</h2><div class="lst">${FUN.map((f,k)=>{const u=r.f?.['f'+k];return`<div class="ln"><b>${u?esc(nomeDe(u)):'Ninguém'} <small>${f}</small></b><span>${u?st(u):''}</span></div>`}).join('')}${sem.map(j=>`<div class="ln"><b>${esc(j.nome)} <small>sem função</small></b><span>${st(j.id)}</span></div>`).join('')}</div>
 ${pl[1]?`<p class="mut">Com o time: ${txtPlacar(pl)}.</p>`:''}${H?`<p><b>${H.g?'Round ganho.':'Round perdido.'}</b>${souIGL()?' <button data-s="desfaz">Desfazer</button>':''}</p>`:''}</div>`}
function rodape(){const r=sala?.round;let h='';
 if(tela==='escala'&&souIGL()&&E.tat)h=`<button class="forte" data-s="mandar" ${Object.keys(E.f).length?'':'disabled'}>Mandar pro time</button>`;
 if(tela==='round'&&r){const H=sala.hist?.['r'+r.n];
  h=souIGL()?(H?'<button data-s="repetir">Repetir tática</button><button class="forte" data-ir="escolha">Próxima tática</button>':`<button class="g" data-s="ganhou">Ganhamos</button><button class="p" data-s="perdeu">Perdemos</button><button data-s="planob" aria-pressed="${!!r.b}">${r.b?'Cancelar plano B':'Plano B'}</button>`)
  :sala.ok?.[eu]===r.n?'':'<button class="forte" data-s="entendi">Entendi</button>'}
 if($r._h!==h){$r._h=h;$r.innerHTML=h}}
function pinta(){ // chegou coisa nova da rede
 if(tela==='round'&&$('#voce')&&sala?.round){pintaRound();rodape();return}
 if(['granadas','taticas','treino'].includes(tela))return;
 if($p.contains(document.activeElement)&&document.activeElement.matches('input'))return;
 const y=$p.scrollTop;mostra();$p.scrollTop=y}
function mostra(){
 const h=location.hash.slice(1),app=h==='granadas'||h==='taticas';tela=app||P[h]?h:'inicio';
 document.body.classList.toggle('app',app);
 if(app){$p.innerHTML='';S.modo=h==='taticas'?'t':'g';desenha();return}
 $('#det').innerHTML=''; // para o vídeo que ficou aberto
 document.documentElement.style.setProperty('--ac',tela==='round'&&sala?.round?D[sala.round.mapa].cor:['escolha','escala'].includes(tela)&&E.mapa?D[E.mapa].cor:COR);
 $p.innerHTML=`<div class="pg">${P[tela]()}</div>`;if(tela==='round')pintaRound();rodape()}
addEventListener('hashchange',()=>{mostra();$p.scrollTop=0;if(!location.hash.includes('granadas'))document.querySelectorAll('dialog[open]').forEach(d=>d.close())});

/* ---------- Toques ---------- */
document.addEventListener('click',async e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.ir)return ir(d.ir);
 if(d.mapao){E={mapa:d.mapao,lado:E.lado,tat:null,f:{}};return ir('escolha')}
 if(d.lado){E.lado=d.lado;return mostra()}
 if(d.usar){b.closest('dialog')?.close();return escala(d.m||S.mapa,d.usar)}
 if(d.f!==undefined&&d.u){const k='f'+d.f;E.f[k]===d.u?delete E.f[k]:E.f[k]=d.u;const y=$p.scrollTop;mostra();$p.scrollTop=y;return}
 if(d.gs!==undefined){gsel=+d.gs;return pintaRound()}
 if(d.sei){marcaSei(d.sei);return mostra()}
 const r=sala?.round;
 switch(d.s){
  case'cfg':return $('#abrecfg').click();
  case'criar':case'entrar':case'exemplo':{const n=$('#nm').value.trim();if(!n){erroSala='Coloque o seu nome primeiro.';mostra();return $('#nm').focus()}gravar('nome',n.slice(0,16));
   if(d.s==='exemplo')return entra('EXEMPLO',{exemplo:true});if(d.s==='criar')return entra(novoCodigo(),{criar:true});
   const c=(convite||$('#cd').value).trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{6}$/.test(c)){erroSala='O código tem 6 letras e números.';return mostra()}await entra(c);if(sala||rede)convite=null;return}
  case'denovo':return entra(ler('sala',''));
  case'semconvite':convite=null;erroSala='';return mostra();
  case'link':{const u=location.origin+location.pathname+'?sala='+codigo;if(navigator.share&&FONE.matches)return navigator.share({title:'Sala de CS2',url:u}).catch(()=>{});return copia(u,b)}
  case'igl':return poe('igl',eu);
  case'sair':return sair();
  case'tirar':return poe('jogadores/'+d.u,null);
  case'mandar':b.disabled=true;await manda(E);return rodape();
  case'repetir':return manda({...r,f:r.f||{}});
  case'entendi':return poe('ok/'+eu,r.n);
  case'planob':return poe('round/b',!r.b);
  case'ganhou':case'perdeu':return poe('hist/r'+r.n,{mapa:r.mapa,lado:r.lado,tat:r.tat,g:d.s==='ganhou',ts:Date.now()});
  case'desfaz':return poe('hist/r'+r.n,null)}
});
$('#dlg').addEventListener('close',()=>{if(tela==='treino')mostra()});

/* ---------- Começo ---------- */
{const q=new URLSearchParams(location.search).get('sala')?.toUpperCase();if(q){history.replaceState(null,'',location.pathname+'#inicio');if(/^[A-HJ-NP-Z2-9]{6}$/.test(q))convite=q;else erroSala='Esse link de sala não está certo.'}
 mostra();const c=convite||ler('sala',null);if(c&&ler('nome','')&&window.FIREBASE_CONFIG)entra(c).then(()=>{if(rede)convite=null})}
