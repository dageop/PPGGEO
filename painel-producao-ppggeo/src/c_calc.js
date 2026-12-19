// ===== cálculo =====
function build(){
  if(GC)return GC;
  const docs=Object.values(S.docs).filter(d=>d&&d.id&&d.it);
  const byId={},byNm={},sh={};
  const addKey=(map,n,id)=>{const k=citKeys(n);if(k)(map[k.s]??=[]).push({id,ini:k.i})};
  docs.forEach(d=>{byId[d.id]=d.id;for(const n of[d.lat?.nome,d.cad?.nome]){const k=normName(n);if(k)byNm[k]=d.id}
    [d.lat?.nome,d.cad?.nome,...String(d.lat?.cit||'').split(';')].forEach(n=>n&&n.trim()&&addKey(sh,n,d.id))});
  const keyMatch=(map,n)=>{const k=citKeys(n);if(!k)return null;const ids=uniq((map[k.s]||[]).filter(x=>x.ini.startsWith(k.i)||k.i.startsWith(x.ini)).map(x=>x.id));return ids.length===1?ids[0]:null};
  const mc=new Map();
  const mDoc=a=>{if(!a)return null;const ck=a.join('|');if(mc.has(ck))return mc.get(ck);let r=null;
    if(a[2]&&byId[a[2]])r=byId[a[2]];else if(a[2]&&/^\d{16}$/.test(a[2]))r=null;
    else{const n=normName(a[0]);if(n&&byNm[n])r=byNm[n];else for(const x of[a[1],a[0]]){if(r||!x)continue;r=keyMatch(sh,x)}}
    mc.set(ck,r);return r};
  const stu={};
  docs.forEach(d=>{const o={nm:new Set(),sh:{}};(d.it.ori||[]).forEach(r=>{if(r.lv==='OUT'||!r.who)return;o.nm.add(normName(r.who));addKey(o.sh,r.who,1)});stu[d.id]=o});
  const isStu=(a,ids)=>ids.some(id=>{const o=stu[id];if(!o)return false;if(o.nm.has(normName(a[0]))||o.nm.has(normName(a[1])))return true;for(const x of[a[1],a[0]])if(x&&keyMatch(o.sh,x))return true;return false});
  const items={};
  docs.forEach(d=>TY.forEach(t=>(d.it[t]||[]).forEach(p=>{if(!p.ti)return;const k=t+'|'+normKey(p.ti)+'|'+(p.y||0);let it=items[k];
    if(!it)it=items[k]={k,t,ti:p.ti,y:p.y||0,v:p.v||'',is:p.is||'',doi:p.doi||'',sub:p.sub||'',au:p.au||[],kw:p.kw||'',own:new Set()};
    else{for(const f of['v','is','doi','kw','sub'])if(!it[f]&&p[f])it[f]=p[f];if(p.au&&p.au.length>it.au.length)it.au=p.au}
    it.own.add(d.id)})));
  const IT=Object.values(items);
  IT.forEach(it=>{const all=new Set(it.own);const role=it.au.map(a=>{const m=mDoc(a);if(m){all.add(m);return 1}return 0});
    it.all=[...all];it.docs=it.all.filter(id=>cnt(S.docs[id],it.y));it.st=0;it.ex=0;
    it.au.forEach((a,i)=>{if(role[i])return;if(isStu(a,it.all))it.st=1;else it.ex=1});
    it.q=qualisOf(it);it.cls=cls(it.docs);it.txt=normTxt(it.ti+' '+it.kw+' '+it.v)});
  const ori=[];docs.forEach(d=>(d.it.ori||[]).forEach(o=>ori.push({...o,d:d.id,k:'ori|'+o.lv+'|'+normKey(o.who),pg:isPPG(o)})));
  const prj={};
  docs.forEach(d=>(d.it.prj||[]).forEach(p=>{const k='prj|'+normKey(p.ti);let x=prj[k];
    const on=p.sit==='EM_ANDAMENTO'||(!p.ye&&p.sit!=='CONCLUIDO'&&p.sit!=='DESATIVADO');
    if(!x)x=prj[k]={k,ti:p.ti,ds:p.ds||'',ys:p.ys||0,ye:p.ye||0,on,sit:p.sit,nat:p.nat,fin:new Set(),own:new Set(),coord:new Set()};
    else{if(p.ys&&(!x.ys||p.ys<x.ys))x.ys=p.ys;if(on)x.on=true;if(p.ye>x.ye)x.ye=p.ye;if(!x.ds&&p.ds)x.ds=p.ds}
    x.own.add(d.id);(p.fin||[]).forEach(f=>x.fin.add(f));
    (p.au||[]).forEach(a=>{const m=mDoc(a);if(m){x.own.add(m);if(a[3])x.coord.add(m)}})}));
  const PR=Object.values(prj);PR.forEach(p=>{p.all=[...p.own];p.fin=[...p.fin];p.txt=normTxt(p.ti+' '+p.ds)});
  GC={docs,items:IT,ori,prj:PR,mDoc};return GC;
}
function itemLines(it){const s=new Set();it.docs.forEach(id=>docLinesFor(S.docs[id],it.k).forEach(l=>s.add(l)));return[...s]}
const Z=()=>({art:0,artA:0,ace:0,liv:0,livO:0,cap:0,eve:0,eveC:0,tec:0,jor:0,obi:0,bib:0,co:0,stu:0,ind:0,intra:0,entre:0,mC:0,dC:0,icC:0,mA:0,dA:0,prj:0,ed:0,rp:0,rf:0,ndoc:0,nperm:0,nsh:0});
function QS(a){
  if(QC[a])return QC[a];
  const G=build(),b=a+3,yrs=qYears(a),inQ=y=>y>=a&&y<=b;
  const act=G.docs.filter(d=>active(d,a,b)),actS=new Set(act.map(d=>d.id));
  const items=G.items.filter(i=>inQ(i.y)&&i.docs.length);
  const ori=G.ori.filter(o=>o.st==='C'?(inQ(o.y)&&cnt(S.docs[o.d],o.y)):((o.y||0)<=b&&a<=CY&&b>=CY-0));
  const prj=G.prj.map(p=>{const end=p.on?CY:(p.ye||p.ys);if(!(p.ys<=b&&end>=a))return null;const ds=p.all.filter(id=>U.pos?actS.has(id):!!S.docs[id]);return ds.length?{...p,docs:ds,cls:cls(ds)}:null}).filter(Boolean);
  const P=Z(),L=[Z(),Z(),Z()],D={};
  act.forEach(d=>{D[d.id]=Z();P.ndoc++;if(perm(d))P.nperm++;const l=lines(d);l.forEach(i=>{if(!L[i])return;L[i].ndoc++;if(perm(d))L[i].nperm++;if(l.length>1)L[i].nsh++})});
  const add=(o,it)=>{o[it.t]++;if(it.t==='art'&&/^A/.test(it.q))o.artA++;if(it.t==='liv'&&it.sub==='Organizado')o.livO++;if(it.t==='eve'&&it.sub==='Completo')o.eveC++;
    if(BIB.has(it.t)){o.bib++;if(it.docs.length>1)o.co++;o[it.cls]++}if(it.st)o.stu++};
  items.forEach(it=>{add(P,it);itemLines(it).forEach(l=>L[l]&&add(L[l],it));it.docs.forEach(id=>D[id]&&add(D[id],it))});
  const seen=new Set();
  ori.forEach(o=>{const lk=o.lv==='M'?'m':o.lv==='D'?'d':(o.lv==='IC'||o.lv==='TCC')?'ic':null;if(!lk)return;if(lk==='ic'&&o.st!=='C')return;const f=lk+(o.st==='C'?'C':'A');
    if(D[o.d])D[o.d][f]++;docLinesFor(S.docs[o.d],o.k).forEach(l=>L[l]&&L[l][f]++);
    if(o.co)return;const k=f+'|'+normKey(o.who);if(seen.has(k))return;seen.add(k);P[f]++});
  prj.forEach(p=>{P.prj++;const ls=new Set();p.docs.forEach(id=>{if(D[id])D[id].prj++;docLinesFor(S.docs[id],p.k).forEach(l=>ls.add(l))});ls.forEach(l=>L[l]&&L[l].prj++)});
  const ej={ED:new Set(),RP:new Set(),RF:new Set()},edl=[];
  act.forEach(d=>{const js={ED:new Set(),RP:new Set(),RF:new Set()};(d.it.edi||[]).forEach(e=>{const end=e.ye||CY;if((e.ys&&e.ys>b)||end<a)return;const k=normKey(e.j);js[e.r]?.add(k);ej[e.r]?.add(k);edl.push({...e,d:d.id})});
    D[d.id].ed=js.ED.size;D[d.id].rp=js.RP.size;D[d.id].rf=js.RF.size;lines(d).forEach(l=>{if(L[l]){L[l].ed+=js.ED.size;L[l].rp+=js.RP.size}})});
  P.ed=ej.ED.size;P.rp=ej.RP.size;P.rf=ej.RF.size;
  [P,...L,...Object.values(D)].forEach(o=>{o.bibe=o.bib+o.eve;o.coPct=o.bib?o.co*100/o.bib:0;o.artPerm=o.nperm?o.art/o.nperm:0});
  return QC[a]={a,b,yrs,act,items,ori,prj,P,L,D,edl};
}
// indicadores para comparação: f = fluxo (divide por anos na média), s = estoque, p = percentual
const IND=[
 ['Corpo docente','ndoc','Docentes no período','s'],['Corpo docente','nperm','Permanentes','s'],
 ['Produção','art','Artigos','f'],['Produção','artA','Artigos em estrato A','f'],['Produção','artPerm','Artigos por permanente','f'],['Produção','liv','Livros','f'],['Produção','cap','Capítulos','f'],['Produção','eve','Trabalhos em eventos (todos)','f'],['Produção','eveC','Trabalhos completos em eventos','f'],['Produção','tec','Produção técnica','f'],
 ['Formação','mC','Mestrados concluídos','f'],['Formação','dC','Doutorados concluídos','f'],['Formação','icC','IC e TCC concluídos','f'],
 ['Projetos e colaboração','prj','Projetos ativos','s'],['Projetos e colaboração','coPct','Bibliográfica em coautoria docente','p'],['Projetos e colaboração','stu','Itens com discentes','f'],['Projetos e colaboração','entre','Itens entre linhas','f'],
 ['Inserção editorial','ed','Periódicos como editor','s'],['Inserção editorial','rp','Periódicos como parecerista','s']];
const INDM=Object.fromEntries(IND.map(x=>[x[1],x]));
const SUBIND=['art','artA','liv','cap','bib','bibe','eve','eveC','tec','mC','dC','stu','prj','entre'];
INDM.bib=['Produção','bib','Artigos, livros e capítulos','f'];INDM.bibe=['Produção','bibe','Artigos, livros, capítulos e eventos','f'];
function ival(s,k,mode,o){const v=(o||s.P)[k];if(v==null)return null;const t=INDM[k][3];return t==='f'&&mode==='mean'?v/s.yrs:v}
function arrow(cur,prev,t){if(cur==null||prev==null)return'';const d=cur-prev;
  if(t==='p'){const c=Math.abs(d)<0.05?'eq':d>0?'up':'dn';return`<span class="var ${c}">${d>0?'▲':d<0?'▼':'='} ${fmt(Math.abs(d))} p.p.</span>`}
  if(!prev){return cur?`<span class="var up">▲ novo</span>`:''}
  const r=d*100/prev,c=Math.abs(r)<1?'eq':r>0?'up':'dn';return`<span class="var ${c}">${r>0?'▲':r<0?'▼':'='} ${fmt(Math.abs(r),0)}%</span>`}
function meanOf(s,k,o){const v=(o||s.P)[k];if(v==null)return null;return INDM[k][3]==='f'?v/s.yrs:v}
