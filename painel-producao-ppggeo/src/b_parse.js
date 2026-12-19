// ===== leitura do Lattes =====
function decodeXml(b){const head=new TextDecoder('latin1').decode(b.slice(0,300));const enc=/encoding\s*=\s*["']ISO-8859-1["']/i.test(head)?'iso-8859-1':'utf-8';return new TextDecoder(enc).decode(b)}
async function readLattesFile(f){
  const buf=new Uint8Array(await f.arrayBuffer());const out=[];
  if(buf[0]===0x50&&buf[1]===0x4b){
    if(!window.JSZip)throw new Error('o leitor de .zip não carregou; envie o .xml');
    const z=await JSZip.loadAsync(buf);
    for(const n of Object.keys(z.files)){const e=z.files[n];if(!e.dir&&/\.xml$/i.test(n)&&!/(^|\/)\.|__MACOSX/.test(n))out.push({name:n,text:decodeXml(await e.async('uint8array'))})}
    if(!out.length)throw new Error('nenhum .xml dentro do .zip');
  }else out.push({name:f.name,text:decodeXml(buf)});
  return out;
}
const SUBL={'SOFTWARE':'Software','PATENTE':'Patente','PRODUTO-TECNOLOGICO':'Produto tecnológico','PROCESSOS-OU-TECNICAS':'Processo ou técnica','TRABALHO-TECNICO':'Trabalho técnico','CARTA-MAPA-OU-SIMILAR':'Carta, mapa ou similar','CURSO-DE-CURTA-DURACAO-MINISTRADO':'Curso de curta duração','DESENVOLVIMENTO-DE-MATERIAL-DIDATICO-OU-INSTRUCIONAL':'Material didático','ORGANIZACAO-DE-EVENTO':'Organização de evento','RELATORIO-DE-PESQUISA':'Relatório de pesquisa','APRESENTACAO-DE-TRABALHO':'Apresentação de trabalho','PROGRAMA-DE-RADIO-OU-TV':'Rádio ou TV','MIDIA-SOCIAL-WEBSITE-BLOG':'Mídia social, site ou blog','EDITORACAO':'Editoração','MAQUETE':'Maquete','OUTRA-PRODUCAO-TECNICA':'Outra técnica','OUTRA-PRODUCAO-BIBLIOGRAFICA':'Outra bibliográfica','PREFACIO-POSFACIO':'Prefácio ou posfácio','TRADUCAO':'Tradução','PARTITURA-MUSICAL':'Partitura','MANUTENCAO-DE-OBRA-ARTISTICA':'Manutenção de obra artística'};
const subLabel=t=>SUBL[t]||(t.charAt(0)+t.slice(1).toLowerCase().replace(/-/g,' '));
function parseLattes(text){
  const x=new DOMParser().parseFromString(text,'application/xml');
  if(x.getElementsByTagName('parsererror').length)throw new Error('XML inválido');
  const cv=x.getElementsByTagName('CURRICULO-VITAE')[0];if(!cv)throw new Error('não é um currículo Lattes');
  const A=(e,n)=>(e&&e.getAttribute(n))||'';
  const kids=e=>e?[...e.children]:[];
  const first=(e,p)=>kids(e).find(c=>c.tagName.startsWith(p))||null;
  const attrP=(e,p)=>{if(!e)return'';for(const a of e.attributes)if(a.name.startsWith(p)&&!a.name.includes('INGLES')&&a.value)return a.value;return''};
  const yearOf=e=>{for(const n of['ANO-DO-ARTIGO','ANO','ANO-DO-TRABALHO','ANO-DO-TEXTO']){const v=A(e,n);if(v)return+v||0}for(const a of(e?e.attributes:[]))if(a.name.startsWith('ANO')&&/^\d{4}$/.test(a.value))return+a.value;return 0};
  const all=t=>[...x.getElementsByTagName(t)];
  const au=e=>kids(e).filter(c=>c.tagName==='AUTORES').sort((a,b)=>(+A(a,'ORDEM-DE-AUTORIA')||0)-(+A(b,'ORDEM-DE-AUTORIA')||0)).map(a=>[A(a,'NOME-COMPLETO-DO-AUTOR'),A(a,'NOME-PARA-CITACAO').split(';')[0],A(a,'NRO-ID-CNPQ')]);
  const kw=e=>{const k=first(e,'PALAVRAS-CHAVE');if(!k)return'';return range(1,6).map(i=>A(k,'PALAVRA-CHAVE-'+i)).filter(Boolean).join('; ')};
  const base=(e,o)=>{const db=first(e,'DADOS-BASICOS'),dt=first(e,'DETALHAMENTO');const r={ti:attrP(db,'TITULO').replace(/\s+/g,' ').trim(),y:yearOf(db),v:'',is:'',doi:A(db,'DOI'),sub:'',au:au(e),kw:kw(e)};o&&o(r,db,dt);if(!r.doi)delete r.doi;if(!r.kw)delete r.kw;if(!r.is)delete r.is;if(!r.sub)delete r.sub;return r};
  const dg=cv.getElementsByTagName('DADOS-GERAIS')[0];
  const id=A(cv,'NUMERO-IDENTIFICADOR');if(!id)throw new Error('sem NUMERO-IDENTIFICADOR');
  const it={art:[],ace:[],liv:[],cap:[],eve:[],jor:[],obi:[],tec:[],ori:[],prj:[],edi:[]};
  all('ARTIGO-PUBLICADO').forEach(e=>it.art.push(base(e,(r,db,dt)=>{r.v=A(dt,'TITULO-DO-PERIODICO-OU-REVISTA');r.is=A(dt,'ISSN')})));
  all('ARTIGO-ACEITO-PARA-PUBLICACAO').forEach(e=>it.ace.push(base(e,(r,db,dt)=>{r.v=A(dt,'TITULO-DO-PERIODICO-OU-REVISTA');r.is=A(dt,'ISSN')})));
  all('LIVRO-PUBLICADO-OU-ORGANIZADO').forEach(e=>it.liv.push(base(e,(r,db,dt)=>{r.sub=/ORGANIZ/.test(A(db,'TIPO'))?'Organizado':'Autoral';r.v=A(dt,'NOME-DA-EDITORA');r.is=A(dt,'ISBN')})));
  all('CAPITULO-DE-LIVRO-PUBLICADO').forEach(e=>it.cap.push(base(e,(r,db,dt)=>{const ed=A(dt,'NOME-DA-EDITORA');r.v=A(dt,'TITULO-DO-LIVRO')+(ed?' — '+ed:'');r.is=A(dt,'ISBN')})));
  all('TRABALHO-EM-EVENTOS').forEach(e=>it.eve.push(base(e,(r,db,dt)=>{const n=A(db,'NATUREZA');r.sub=n==='COMPLETO'?'Completo':n==='RESUMO_EXPANDIDO'?'Resumo expandido':n==='RESUMO'?'Resumo':subLabel(n||'OUTRO');r.v=A(dt,'NOME-DO-EVENTO')})));
  all('TEXTO-EM-JORNAL-OU-REVISTA').forEach(e=>it.jor.push(base(e,(r,db,dt)=>{r.v=A(dt,'TITULO-DO-JORNAL-OU-REVISTA')})));
  all('DEMAIS-TIPOS-DE-PRODUCAO-BIBLIOGRAFICA').forEach(g=>kids(g).forEach(e=>it.obi.push(base(e,(r,db,dt)=>{r.sub=subLabel(e.tagName);r.v=attrP(dt,'NOME-DA-EDITORA')||attrP(dt,'EDITORA')}))));
  const tecv=dt=>{if(!dt)return'';for(const n of['INSTITUICAO-PROMOTORA','NOME-DA-INSTITUICAO','INSTITUICAO-FINANCIADORA','NOME-DO-EVENTO','NOME-DA-EMISSORA','EMISSORA','INSTITUICAO'])if(A(dt,n))return A(dt,n);return''};
  all('PRODUCAO-TECNICA').forEach(g=>kids(g).forEach(e=>{
    const push=el=>it.tec.push(base(el,(r,db,dt)=>{r.sub=subLabel(el.tagName);r.v=tecv(dt)}));
    if(e.tagName==='DEMAIS-TIPOS-DE-PRODUCAO-TECNICA')kids(e).forEach(push);else push(e);
  }));
  // orientações
  const lvOf=(tag,nat)=>{const s=tag+' '+(nat||'');if(/POS-DOUTORADO|POS_DOUTORADO/.test(s))return'PD';if(/DOUTORADO/.test(tag))return'D';if(/MESTRADO/.test(tag))return'M';if(/INICIACAO/.test(s))return'IC';if(/APERFEICOAMENTO|ESPECIALIZACAO/.test(s))return'ESP';if(/GRADUACAO|TRABALHO_DE_CONCLUSAO/.test(s))return'TCC';return'OUT'};
  const oriFrom=(e,st)=>{const db=first(e,'DADOS-BASICOS'),dt=first(e,'DETALHAMENTO');let tipo='';for(const n of[db,dt])if(n)for(const a of n.attributes)if(a.name.includes('TIPO-DE-ORIENTACAO'))tipo+=' '+a.value;
    return{st,lv:lvOf(e.tagName,A(db,'NATUREZA')),ti:attrP(db,'TITULO').replace(/\s+/g,' ').trim(),y:+A(db,'ANO')||0,who:A(dt,'NOME-DO-ORIENTADO')||A(dt,'NOME-DO-ORIENTANDO'),inst:A(dt,'NOME-DA-INSTITUICAO')||A(dt,'NOME-INSTITUICAO'),curso:A(dt,'NOME-DO-CURSO')||A(dt,'NOME-CURSO'),co:/CO_ORIENTADOR|CO-ORIENTADOR|COORIENTADOR/.test(tipo)?1:0}};
  all('ORIENTACOES-CONCLUIDAS').forEach(g=>kids(g).forEach(e=>it.ori.push(oriFrom(e,'C'))));
  all('ORIENTACOES-EM-ANDAMENTO').forEach(g=>kids(g).forEach(e=>it.ori.push(oriFrom(e,'A'))));
  // projetos
  const seenP=new Set();
  all('PROJETO-DE-PESQUISA').forEach(p=>{const ti=A(p,'NOME-DO-PROJETO').replace(/\s+/g,' ').trim();const k=normKey(ti);if(!ti||seenP.has(k))return;seenP.add(k);
    const r={ti,ds:A(p,'DESCRICAO-DO-PROJETO').slice(0,500),ys:+A(p,'ANO-INICIO')||0,ye:+A(p,'ANO-FIM')||0,sit:A(p,'SITUACAO'),nat:A(p,'NATUREZA'),
      au:[...p.getElementsByTagName('INTEGRANTES-DO-PROJETO')].map(i=>[A(i,'NOME-COMPLETO'),A(i,'NOME-PARA-CITACAO').split(';')[0],A(i,'NRO-ID-CNPQ'),A(i,'FLAG-RESPONSAVEL')==='SIM'?1:0]),
      fin:uniq([...p.getElementsByTagName('FINANCIADOR-DO-PROJETO')].map(f=>A(f,'NOME-INSTITUICAO')).filter(Boolean))};
    it.prj.push(r)});
  // editor / parecerista
  all('ATUACAO-PROFISSIONAL').forEach(ap=>{const inst=A(ap,'NOME-INSTITUICAO');kids(ap).filter(c=>c.tagName==='VINCULOS').forEach(v=>{
    const t=normTxt(A(v,'OUTRO-VINCULO-INFORMADO')+' '+A(v,'OUTRO-ENQUADRAMENTO-FUNCIONAL-INFORMADO'));let r='';
    if(/corpo editorial|\beditor/.test(t))r='ED';else if(/revisor|parecer|avaliador/.test(t))r=/projeto|fomento|agencia/.test(t)?'RF':'RP';
    if(r)it.edi.push({r,j:inst,ys:+A(v,'ANO-INICIO')||0,ye:+A(v,'ANO-FIM')||0})})});
  // remove duplicados internos (mesmo tipo, título e ano)
  for(const t of TY){const s=new Set();it[t]=it[t].filter(p=>{if(!p.ti)return false;const k=normKey(p.ti)+'|'+p.y;if(s.has(k))return false;s.add(k);return true})}
  const r={id,lat:{id,nome:A(dg,'NOME-COMPLETO'),cit:A(dg,'NOME-EM-CITACOES-BIBLIOGRAFICAS'),atual:A(cv,'DATA-ATUALIZACAO')},it};
  trimRec(r);return r;
}
const LIMIT=240000;
const recSize=r=>new TextEncoder().encode(JSON.stringify(r)).length;
function trimRec(r){
  if(recSize(r)<=LIMIT)return;r.trim=1;
  r.it.eve=r.it.eve.filter(e=>e.sub==='Completo'||!e.y||e.y>=CY-12);if(recSize(r)<=LIMIT)return;
  for(const k in r.it)r.it[k].forEach(i=>{if(i.au&&i.au.length>12)i.au=i.au.slice(0,12)});if(recSize(r)<=LIMIT)return;
  for(const k in r.it)r.it[k]=r.it[k].filter(i=>{const y=i.y||i.ys||i.ye;return!y||y>=CY-14});if(recSize(r)<=LIMIT)return;
  for(const k in r.it)r.it[k].forEach(i=>{delete i.kw;if(i.ds)i.ds=i.ds.slice(0,160);if(i.au&&i.au.length>6)i.au=i.au.slice(0,6)});
}
async function importFiles(files){
  if(inDemo()){toast('Saia da demonstração para enviar currículos.');return}
  if(STORE==='init'){toast('Aguarde a conexão com o banco.');return}
  for(const f of files){
    try{
      for(const{name,text}of await readLattesFile(f)){
        try{const r=parseLattes(text);const old=S.docs[r.id];
          r.cad=old?.cad?{...old.cad}:{nome:r.lat.nome,linha:'',linha2:'',ingresso:'',saida:'',categoria:'Permanente'};
          if(!r.cad.nome)r.cad.nome=r.lat.nome;r.up=new Date().toLocaleDateString('sv');
          setDoc(r);const n=sum(TY.map(t=>r.it[t].length));
          U.log.unshift({ok:1,m:`${r.lat.nome}: ${old?'atualizado':'novo'} · ${n} produções, ${r.it.ori.length} orientações, ${r.it.prj.length} projetos${r.trim?' · resumido (registro grande)':''}`});
        }catch(e){U.log.unshift({ok:0,m:`${name}: ${e.message}`})}
      }
    }catch(e){U.log.unshift({ok:0,m:`${f.name}: ${e.message}`})}
  }
  render(true);
}
