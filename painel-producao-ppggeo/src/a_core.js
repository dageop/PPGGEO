// ===== utilidades =====
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const unacc=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'');
const normKey=s=>unacc(s).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,90);
const normName=s=>unacc(s).toUpperCase().replace(/[^A-Z ]/g,' ').replace(/\s+/g,' ').trim();
const normTxt=s=>unacc(s).toLowerCase();
const normIssn=s=>String(s||'').toUpperCase().replace(/[^0-9X]/g,'');
const fmtIssn=s=>{s=normIssn(s);return s.length===8?s.slice(0,4)+'-'+s.slice(4):s};
const NOW=new Date(), CY=NOW.getFullYear();
const fmt=(n,d=1)=>n==null||n===''||!isFinite(n)?'—':Number(n).toLocaleString('pt-BR',{maximumFractionDigits:d});
const pct=(a,b)=>b?a*100/b:0;
const sum=a=>a.reduce((s,x)=>s+x,0);
const uniq=a=>[...new Set(a)];
const range=(a,b)=>{const r=[];for(let i=a;i<=b;i++)r.push(i);return r};

const DEF_LINHAS=['Ensino de Geografia','Geografia e Relações de Poder','Natureza e Dinâmica da Paisagem'];
const DEF_TEMAS=`São Gonçalo e leste metropolitano: São Gonçalo, Niterói, Itaboraí, Maricá, Tanguá, Rio Bonito, Guapimirim, leste metropolitano, leste fluminense
Baía de Guanabara e zona costeira: Baía de Guanabara, Guanabara, manguezal, costeir, litoral, restinga, laguna, lagunar, pesca artesanal
Educação básica: educação básica, ensino fundamental, ensino médio, escola, escolar, professores, livro didático, sala de aula, currículo
Metrópole do Rio de Janeiro: metrópole, metropolitan, Rio de Janeiro, periferia, favela, Baixada Fluminense
Comunidades e movimentos sociais: movimentos sociais, movimento social, quilombo, quilombola, comunidade, indígena, assentamento, ocupação`;
const TL={art:'Artigo',ace:'Artigo aceito',liv:'Livro',cap:'Capítulo',eve:'Evento',jor:'Jornal/revista',obi:'Outra bibliográfica',tec:'Técnica'};
const TY=Object.keys(TL);
const TRANK={art:0,liv:1,cap:2,tec:3,eve:4,ace:5,jor:6,obi:7};
const BIB=new Set(['art','liv','cap']);
const QR=['A1','A2','A3','A4','B1','B2','B3','B4','B5','C'];
const LV={M:'Mestrado',D:'Doutorado',PD:'Pós-doutorado',ESP:'Especialização',TCC:'TCC',IC:'Iniciação científica',OUT:'Outra'};
const ROLE={ED:'Corpo editorial',RP:'Parecerista de periódico',RF:'Parecerista de fomento'};
const CATS=['Permanente','Colaborador','Visitante'];
const QUADS=[];for(let a=2013;a<=CY;a+=4)QUADS.push(a);
const qLabel=a=>a+'–'+(a+3);
const qYears=a=>Math.max(1,Math.min(a+3,CY)-a+1);

// ===== nomes e citações =====
const PART=new Set(['DE','DA','DO','DOS','DAS','E','DI','DU','DEL','VAN','VON','D']);
const SUF=new Set(['FILHO','JUNIOR','JR','NETO','SOBRINHO']);
function citKeys(name){
  let s=unacc(name).toUpperCase().replace(/[^A-Z,. ]/g,' ').trim(); if(!s) return null;
  let sur,giv;
  if(s.includes(',')){const i=s.indexOf(',');sur=s.slice(0,i).replace(/\./g,' ').split(/\s+/).filter(w=>w&&!PART.has(w));giv=s.slice(i+1)}
  else{const w=s.replace(/\./g,' ').split(/\s+/).filter(Boolean);if(w.length<2)return null;let k=w.length-1;sur=[w[k]];if(SUF.has(w[k])&&k>1){k--;sur.unshift(w[k])}giv=w.slice(0,k).join(' ')}
  // "SILVA FILHO" deve manter o sufixo junto ao sobrenome; se houver mais de um sobrenome antes da vírgula, usar o último (e sufixo)
  if(sur.length>1){const last=sur[sur.length-1];sur=SUF.has(last)?sur.slice(-2):[last]}
  if(!sur.length) return null;
  const ini=giv.replace(/\./g,' ').split(/\s+/).filter(w=>w&&!PART.has(w)).map(w=>w[0]).join('');
  if(!ini) return null;
  return {s:sur.join('')+'|'+ini[0],i:ini};
}
const nm=d=>d?.cad?.nome||d?.lat?.nome||d?.id||'';
const shortName=n=>{const w=String(n).split(' ').filter(Boolean);if(w.length<=2)return n;let l=w[w.length-1];if(SUF.has(normName(l))&&w.length>2)l=w[w.length-2]+' '+l;return w[0]+' '+l};

// ===== estado =====
const blank=()=>({docs:{},cfg:{linhas:[...DEF_LINHAS],temas:DEF_TEMAS,multi:'todas',logo:'',qn:0},qualis:{},dest:{},atr:{}});
let REAL=blank(), S=REAL, DEMO=null, STORE='init', DB=null, DL=null, LOADNOTE='';
const inDemo=()=>S!==REAL;
const LSK='ppggeo-lattes-v1', UIK='ppggeo-ui-v1';
function loadUI(){try{return JSON.parse(localStorage.getItem(UIK)||'{}')}catch{return{}}}
const U=Object.assign({tab:'painel',q:QUADS[QUADS.length-1],pos:false,p:{s:'',t:'',l:'',a:'',y:''},o:{lv:'',l:'',st:''},pj:{l:''},dd:'',ds:'',rg:{m:'bib',perm:false},cm:{m:'mean',ind:'art',by:'linha'},im:null,so:{},pv:'art'},loadUI());
if(!QUADS.includes(U.q))U.q=QUADS[QUADS.length-1];
U.lim=300;U.rm=null;U.log=[];
function saveUI(){try{const{lim,rm,log,...o}=U;localStorage.setItem(UIK,JSON.stringify(o))}catch{}}

let VER=0,GC=null,QC={};
function dirty(){VER++;GC=null;QC={};schedule()}
let rq=0,pend=false;
function schedule(){if(rq)return;rq=requestAnimationFrame(()=>{rq=0;render()})}
function busyField(){const a=document.activeElement;return a&&a.closest&&a.closest('#main')&&(a.tagName==='TEXTAREA'||(a.tagName==='INPUT'&&!/checkbox|radio|file|button/.test(a.type))||a.tagName==='SELECT')}
function render(force){if(!force&&busyField()){pend=true;return}pend=false;renderHead();renderTab()}
document.addEventListener('focusout',()=>setTimeout(()=>{if(pend&&!busyField())render()},30));

function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('on'),3600)}

// ===== armazenamento =====
const QW={};
function put(path,data){
  if(inDemo())return Promise.resolve();
  if(STORE==='db'&&DB){const p=(QW[path]||Promise.resolve()).then(()=>DB.doc(path).set(data)).catch(e=>{toast(e&&e.code==='invalid_argument'?'Sem permissão para salvar (ou registro grande demais). Peça acesso de edição ao artefato.':e&&e.code==='quota_exceeded'?'O banco está cheio: '+e.message:'Erro ao salvar: '+(e&&(e.code||e.message)))});QW[path]=p;return p}
  saveLocal();return Promise.resolve();
}
function del(path){
  if(inDemo())return Promise.resolve();
  if(STORE==='db'&&DB){const p=(QW[path]||Promise.resolve()).then(()=>DB.doc(path).delete()).catch(e=>toast('Erro ao apagar: '+(e&&(e.code||e.message))));QW[path]=p;return p}
  saveLocal();return Promise.resolve();
}
function saveLocal(){try{localStorage.setItem(LSK,JSON.stringify(REAL))}catch(e){toast('O navegador não tem espaço para salvar tudo. Exporte os dados ou use o artefato publicado.')}}
function loadLocal(){try{const o=JSON.parse(localStorage.getItem(LSK)||'null');if(o){const b=blank();REAL.docs=o.docs||{};REAL.cfg={...b.cfg,...(o.cfg||{})};REAL.qualis=o.qualis||{};REAL.dest=o.dest||{};REAL.atr=o.atr||{}}}catch{}}
const debT={};
function putLater(path,fn,ms=700){clearTimeout(debT[path]);debT[path]=setTimeout(()=>put(path,fn()),ms)}
const saveCfg=()=>put('config/programa',{...S.cfg});
function setDoc(r){S.docs={...S.docs,[r.id]:r};put('docentes/'+r.id,r);dirty()}
const clone=o=>JSON.parse(JSON.stringify(o));

// ===== linhas =====
const lineName=i=>S.cfg.linhas?.[i]||DEF_LINHAS[i]||('Linha '+(+i+1));
const shortL=i=>'L'+(+i+1)+' '+lineName(i).split(' ').filter(w=>w.length>3).slice(0,2).join(' ');
function lines(d){const c=d?.cad||{},l=[];if(c.linha!==''&&c.linha!=null&&!isNaN(+c.linha))l.push(+c.linha);if(c.linha2!==''&&c.linha2!=null&&!isNaN(+c.linha2)&&+c.linha2!==+c.linha)l.push(+c.linha2);return l}
const perm=d=>(d?.cad?.categoria||'Permanente')==='Permanente';
function active(d,a,b){const c=d?.cad||{},i=+c.ingresso||0,s=+c.saida||0;return(!i||i<=b)&&(!s||s>=a)}
function cnt(d,y){if(!d)return false;if(!U.pos)return true;const c=d.cad||{},i=+c.ingresso||0,s=+c.saida||0;return(!i||!y||y>=i)&&(!s||!y||y<=s)}
function docLinesFor(d,key){const l=lines(d);if(l.length<2)return l;const a=S.atr[d.id]?.[key];if(a!==undefined&&a!==null&&a!==''&&l.includes(+a))return[+a];return S.cfg.multi==='principal'?[l[0]]:l}
function cls(ids){if(ids.length<2)return'ind';let inter=null;for(const id of ids){const L=new Set(lines(S.docs[id]));inter=inter?new Set([...inter].filter(x=>L.has(x))):L}return inter&&inter.size?'intra':'entre'}
const CLS={ind:'Individual',intra:'Intralinha',entre:'Entre linhas'};
function lattesDays(d){const a=d?.lat?.atual||'';if(a.length!==8)return null;const dt=new Date(+a.slice(4),+a.slice(2,4)-1,+a.slice(0,2));return Math.floor((NOW-dt)/864e5)}
const fmtDate=a=>a&&a.length===8?a.slice(0,2)+'/'+a.slice(2,4)+'/'+a.slice(4):'—';
const qualisOf=it=>(it.t==='art'||it.t==='ace')?(S.qualis[normIssn(it.is)]||''):'';
const isPPG=o=>normTxt(o.curso).includes('geografia')&&/uerj|universidade do estado do rio de janeiro/.test(normTxt(o.inst));
