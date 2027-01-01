"""Junta tudo: lê os dados de origem, valida e gera dados.js.
Uso: python3 tools/montar.py <pasta com os repositórios de origem>"""
import collections,hashlib,json,re,sys,unicodedata
from pathlib import Path
R=Path(__file__).resolve().parent.parent; sys.path.insert(0,str(R/'tools'))
from traducao import *; from vertigo import V; from taticas import TT
src=Path(sys.argv[1]); AL=src/'AlekMalakhov_cs2-lineups/data'
erros=[]; out={}
slug=lambda s:re.sub('[^a-z0-9]+','-',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower()).strip('-')
NM={"mirage":"Mirage","inferno":"Inferno","cache":"Cache","vertigo":"Vertigo","nuke":"Nuke","dust2":"Dust 2"}
def tr(d,s):
    if s not in d: erros.append(f'sem tradução: {s!r}')
    return d.get(s,s)
for m in NM:
    if m=='vertigo': continue
    raw=json.loads((AL/f'lineups/{m}.json').read_text()); raw=raw if isinstance(raw,list) else raw['lineups']
    L=[]
    for x in raw:
        tut=x['kind']=='tutorial'; v=x['video']
        L.append(dict(id=x['id'][len(m)+1:],t=x['type'],s=x['side'],a=AREA[x['area']],e=int(x['essential']),d=x['difficulty'],
          alvo=nome(m,x['target']),alvoEn=x['target'],de=nome(m,x['from']),deEn=x['from'],
          onde=tr(INICIO,x['startText']) if tut else 'Copie a posição do começo do vídeo',
          mira=tr(MIRA,x['aimText']) if tut else 'Deixe a mira igual à da foto',
          mov=tr(MOV,x['movement']),tec=tr(TEC,x['technique']),det=DETALHE.get(x['throwText'],''),prep=PREP.get(x['prepare'] or '',''),
          p=[round(x['start']['x']),round(x['start']['y'])],q=[round(x['to']['x']),round(x['to']['y'])],
          low=int(x['start']['level']=='lower' or x['to']['level']=='lower'),pos=x['setpos'],
          v=[v['mp4Low'].replace('.mp4','.webm'),v['mp4Low']] if v['mp4Low'] else [v['mp4']],f=v['aimImage'],c=x['chapters'],
          src=x['source']['name'],url=x['source']['url'],ano=(x['source']['updated'] or x['source']['published'] or '')[:4],
          velho=int(x['currency']['status']=='recheck')))
    out[m]=L
# Vertigo
nodes=re.split(r'\n\tMapAnnotationNode\d+ = ',(src/'ReneRebsdorf_CS2-annotations/local/de_vertigo/de_vertigo.txt').read_text())[1:]
g=lambda n,p:(re.search(p,n) or [None,None])[1]
vec=lambda n,k:[float(a) for a in g(n,k+r' = \[ (.*?) \]').split(',')]
by=collections.defaultdict(dict); ordem=[]
for n in nodes:
    if g(n,r'SubType = "(.*?)"')=='main':
        if not g(n,r'GrenadeType = "(.*?)"'): continue
        i=g(n,r'\bId = "(.*?)"'); ordem.append(i); by[i]['main']=n
    else: by[g(n,r'MasterNodeId = "(.*?)"')][g(n,r'SubType = "(.*?)"')]=n
if len(ordem)!=len(V): erros.append(f'vertigo: {len(ordem)} no arquivo, {len(V)} na tabela')
px=lambda p:[round((p[0]+3168)/4),round((1762-p[1])/4)]
L=[]
for i,(id,s,a,alvo,en,de,e,mov,tec,onde,mira) in zip(ordem,V):
    n=by[i]; P=vec(n['main'],'Position'); D=vec(n['destination'],'Position'); A=vec(n['aim_target'],'Angles'); t=g(n['main'],r'GrenadeType = "(.*?)"')
    if id.split('-')[0]!=t: erros.append(f'vertigo {id}: tipo no arquivo é {t}')
    if en.split()[0].lower() not in re.search(r'Title =.*?Text = "(.*?)"',n['main'],re.S)[1].lower(): print('confira nome:',id,en,re.search(r'Title =.*?Text = "(.*?)"',n['main'],re.S)[1])
    L.append(dict(id=id,t=t,s=s,a=AREA[a],e=e,d='medium' if 'pule' in tec or mov not in('Parado','Agachado') else 'easy',alvo=alvo,alvoEn=en,de=de,deEn='',onde=onde,mira=mira,mov=mov,tec=tec,det='',prep='',
      p=px(P),q=px(D),low=int(D[2]<11700),pos='setpos_exact %.2f %.2f %.2f;setang %.2f %.2f 0'%(*P,A[0],A[1]),v=[],f=None,c=None,src='CS2-annotations',url='https://github.com/ReneRebsdorf/CS2-annotations',ano='',velho=0))
out['vertigo']=L
# Táticas
pros=json.loads((AL/'team-tactics.json').read_text())['tactics']; tat=collections.defaultdict(list)
preco=dict(smoke=300,flash=200,he=300,molotov=400)
for m,l,tipo,nm,call,f,b,pro in TT:
    idx={x['id']:x for x in out[m]}; w=f'{m}/{l}/{nm}'
    if len(f)!=5: erros.append(w+': precisa de 5 funções')
    smokes=collections.Counter()
    for k,(txt,ids) in enumerate(f):
        ts=[]
        for i in ids:
            x=idx.get(i)
            if not x: erros.append(f'{w}: não existe {i}'); continue
            if x['s'] not in (l,'both'): erros.append(f'{w}: {i} é do lado {x["s"]}')
            if x['velho']: erros.append(f'{w}: {i} pode ter mudado')
            ts.append(x['t']); smokes[i]+=1
        c=collections.Counter(ts)
        if any(c[z]>1 for z in('smoke','he','molotov')) or c['flash']>2 or len(ts)>4: erros.append(f'{w}: jogador {k+1} não consegue carregar {dict(c)}')
        if tipo=='Pistol':
            gasto=sum(preco[z] for z in ts)+(650 if 'colete' in txt.lower() else 0)+(100 if l=='ct' and 'molotov' in ts else 0)
            if gasto>800: erros.append(f'{w}: jogador {k+1} gasta {gasto}')
    if smokes and max(smokes.values())>1: erros.append(f'{w}: granada repetida')
    pr=''
    if pro:
        z=[x for x in pros if x['id'].startswith(pro)]
        if not z: erros.append(f'{w}: não achei o time {pro}')
        else: z=z[0]; pr=f"{z['team']}: {z['rounds']} rounds, {z['winPct']}% ganhos"
    if any(t['id']==l+'-'+slug(nm) for t in tat[m]): erros.append(w+': nome repetido')
    tat[m].append(dict(id=l+'-'+slug(nm),s=l,k=tipo,n=nm,call=call,f=[dict(x=t,g=i) for t,i in f],b=b,pro=pr))
if erros: print('\n'.join(erros)); sys.exit(1)
cor=dict(mirage='#e3b04b',inferno='#e2784f',cache='#9cc069',vertigo='#6fb7e6',nuke='#f0cf3c',dust2='#d9a066')
vb=dict(mirage='64 85 939 857',inferno='56 52 931 911',cache='17 162 963 728',dust2='40 1 948 1018',nuke='36 254 986 542',vertigo='110 130 730 750')
dados={m:dict(vb=vb[m],nome=NM[m],cor=cor[m],g=out[m],t=tat[m],low=m in('nuke','vertigo')) for m in NM}
js='window.DADOS='+json.dumps(dados,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c')+';'
(R/'dados.js').write_text(js)
h=(R/'index.html').read_text()
# muda o endereço dos scripts quando o conteúdo muda, pra ninguém ficar com versão velha
h=re.sub(r'src="(\w+\.js)(\?v=\w+)?"',lambda k:f'src="{k[1]}?v={hashlib.sha1((R/k[1]).read_bytes()).hexdigest()[:8]}"',h)
(R/'index.html').write_text(h)
for m in NM: print(NM[m],len(out[m]),'granadas,',sum(x['e'] for x in out[m]),'essenciais,',len(tat[m]),'táticas')
