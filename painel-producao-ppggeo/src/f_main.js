// ===== exportações =====
const csvCell=v=>{v=v==null?'':String(v);return/[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v};
const csv=(head,rows)=>[head,...rows].map(r=>r.map(csvCell).join(';')).join('\r\n');
const dnames=ids=>ids.map(id=>nm(S.docs[id])).join(', ');
const lnames=ls=>ls.map(l=>'L'+(l+1)).join(', ');
const EXP={
 docentes(){const s=QS(U.q);return csv(['ID Lattes','Nome','Linha','Segunda linha','Ingresso','Saída','Categoria','Lattes atualizado em','Artigos','Livros','Capítulos','Eventos','Técnica','Mestrados concluídos','Doutorados concluídos','Mestrados em andamento','Doutorados em andamento','Projetos','Editor','Parecerista','Intralinha','Entre linhas','Com discente'],
  Object.values(S.docs).map(d=>{const x=s.D[d.id]||Z();const c=d.cad||{};return[d.id,nm(d),c.linha!==''&&c.linha!=null?lineName(+c.linha):'',c.linha2!==''&&c.linha2!=null?lineName(+c.linha2):'',c.ingresso,c.saida,c.categoria,fmtDate(d.lat?.atual),x.art,x.liv,x.cap,x.eve,x.tec,x.mC,x.dC,x.mA,x.dA,x.prj,x.ed,x.rp,x.intra,x.entre,x.stu]}))},
 producao(){return csv(['Ano','Tipo','Subtipo','Título','Veículo','ISSN/ISBN','DOI','Qualis','Docentes','Linhas','Classificação','Com discente','Coautoria externa','Palavras-chave'],prodRows().map(i=>[i.y,TL[i.t],i.sub,i.ti,i.v,i.is,i.doi,i.q,dnames(i.docs),lnames(itemLines(i)),CLS[i.cls],i.st?'sim':'não',i.ex?'sim':'não',i.kw]))},
 orientacoes(){const s=QS(U.q);return csv(['Situação','Nível','Orientando','Título','Ano','Orientador','Instituição','Curso','PPGGEO','Coorientação','Linha'],s.ori.map(o=>[o.st==='C'?'Concluída':'Em andamento',LV[o.lv],o.who,o.ti,o.y,nm(S.docs[o.d]),o.inst,o.curso,o.pg?'sim':'não',o.co?'sim':'não',lnames(docLinesFor(S.docs[o.d],o.k))]))},
 projetos(){const s=QS(U.q);return csv(['Projeto','Início','Fim','Situação','Natureza','Financiadores','Docentes','Coordenador(es)','Classificação','Descrição'],s.prj.map(p=>[p.ti,p.ys,p.on?'em andamento':p.ye,p.sit,p.nat,p.fin.join('; '),dnames(p.docs),dnames([...p.coord]),CLS[p.cls],p.ds]))},
 periodicos(){const s=QS(U.q);return csv(['Periódico','ISSN','Qualis','Artigos','Docentes'],journals(s).sort((a,b)=>b.n-a.n).map(j=>[j.v,fmtIssn(j.is),j.q,j.n,dnames(j.docs)]))},
 editores(){const s=QS(U.q);return csv(['Docente','Função','Periódico ou instituição','Início','Fim'],s.edl.map(e=>[nm(S.docs[e.d]),ROLE[e.r],e.j,e.ys,e.ye||'atual']))},
 colaboracoes(){const s=QS(U.q),C=colab(s);return csv(['Docentes','Nº de docentes','Classificação','Itens em comum','Títulos'],Object.entries(C.groups).sort((x,y)=>y[1].length-x[1].length).map(([k,v])=>{const ids=k.split('|');return[dnames(ids),ids.length,CLS[cls(ids)],v.length,v.map(i=>i.y+' '+i.ti).join(' | ')]}))},
 quadrienios(){const SS=QUADS.map(QS);return csv(['Grupo','Indicador',...SS.flatMap(s=>[qLabel(s.a)+' total',qLabel(s.a)+' média/ano'])],IND.map(([g,k,l,t])=>[g,l,...SS.flatMap(s=>{const v=s.P[k];return[Number.isInteger(v)?v:fmt(v,2),t==='f'?fmt(v/s.yrs,2):Number.isInteger(v)?v:fmt(v,2)]})]))},
 destaques(){const rows=[];Object.values(S.dest).filter(x=>x&&x.q===U.q).forEach(x=>(x.items||[]).forEach((i,n)=>rows.push([nm(S.docs[x.doc]),qLabel(x.q),n+1,TL[i.t],i.sub,i.ti,i.y,i.v,S.qualis[normIssn(i.is)]||'',i.just])));return csv(['Docente','Quadriênio','Ordem','Tipo','Subtipo','Título','Ano','Veículo','Qualis','Justificativa'],rows)},
 impacto(){const s=QS(U.q);return csv(['Tema','Tipo','Item','Ano','Docentes','Linhas','Termo encontrado'],impact(s).flatMap(x=>x.L.map(e=>[x.th.n,e.src,e.ti,e.y,dnames(e.docs),lnames(e.lines),e.t])))}
};
async function download(k){
  const name=`ppggeo-${k}-${qLabel(U.q)}.csv`,data='\ufeff'+EXP[k]();
  if(!window.claude?.use){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();a.remove();return}
  if(!DL){try{await navigator.clipboard.writeText(data);toast('Download indisponível nesta visualização; o CSV foi copiado.')}catch{toast('Download indisponível nesta visualização.')}return}
  try{await DL.save({filename:name,data});}catch(e){if(e?.code!=='declined')toast('Não foi possível baixar ('+(e?.code||'erro')+').')}
}

// ===== eventos =====
function route(){const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h)){U.tab=h;saveUI()}U.lim=300;render(true);window.scrollTo(0,0)}
addEventListener('hashchange',route);
$('#q').addEventListener('change',e=>{U.q=+e.target.value;U.lim=300;U.im=null;saveUI();render(true)});
$('#pos').addEventListener('change',e=>{U.pos=e.target.checked;saveUI();dirty()});
document.addEventListener('click',e=>{const t=e.target.closest('[data-act],[data-exp],[data-sort],[data-cm],[data-rg],[data-dd],[data-dadd],[data-dmv],[data-drm],[data-im],[data-rm],[data-rmok],[data-rmno]');if(!t)return;const D=t.dataset;
  if(D.exp){download(D.exp);return}
  if(D.sort){const[id,k]=D.sort.split('|');const c=U.so[id];U.so[id]={k,d:c&&c.k===k?-c.d:(/^(n|ti|v|who|j|src|t|lv|st)$/.test(k)?1:-1)};saveUI();render(true);return}
  if(D.cm){U.cm.m=D.cm;saveUI();render(true);return}
  if(D.rg){U.rg.m=D.rg;saveUI();render(true);return}
  if(D.dd){U.dd=D.dd;U.ds='';render(true);return}
  if(D.im!=null){U.im=U.im===+D.im?null:+D.im;render(true);return}
  if(D.rm){U.rm=D.rm;render(true);return}
  if(D.rmno!=null&&!D.rmok){U.rm=null;render(true);return}
  if(D.rmok){const id=D.rmok;const{[id]:_,...rest}=S.docs;S.docs=rest;del('docentes/'+id);if(S.atr[id]){const{[id]:__,...ra}=S.atr;S.atr=ra;del('atribuicoes/'+id)}U.rm=null;toast('Docente removido.');dirty();render(true);return}
  if(D.dadd||D.dmv||D.drm!=null){const s=QS(U.q),key=destKey(U.dd,s.a);const items=clone(S.dest[key]?.items||[]);
    if(D.dadd){if(items.length>=5)return;const it=s.items.find(i=>i.k===D.dadd);if(!it)return;items.push({k:it.k,t:it.t,ti:it.ti,y:it.y,v:it.v,is:it.is,sub:it.sub,just:''})}
    else if(D.dmv){const[i,dl]=D.dmv.split('|').map(Number);const j=i+dl;if(j<0||j>=items.length)return;[items[i],items[j]]=[items[j],items[i]]}
    else items.splice(+D.drm,1);
    put('destaques/'+key,destSave(U.dd,s.a,items));render(true);return}
  const a=D.act;
  if(a==='more'){U.lim+=500;render(true)}
  else if(a==='demo-on'){if(!DEMO)DEMO=genDemo();S=DEMO;dirty();render(true)}
  else if(a==='demo-off'){S=REAL;dirty();render(true)}
  else if(a==='pf-clear'){U.p={s:'',t:'',l:'',a:'',y:''};saveUI();render(true)}
  else if(a==='temas-def'){S.cfg={...S.cfg,temas:DEF_TEMAS};saveCfg();dirty();render(true)}
  else if(a==='qualis'){const txt=$('#qtxt').value;const m={};let n=0;txt.split(/\r?\n/).forEach(l=>{const is=l.match(/\b(\d{4})-?(\d{3}[\dXx])\b/);const es=[...l.matchAll(/(?:^|[\s;,\t])(A[1-4]|B[1-5]|C)(?=$|[\s;,\t])/g)];if(is&&es.length){m[(is[1]+is[2]).toUpperCase()]=es[es.length-1][1];n++}});
    if(!n){toast('Nenhuma linha com ISSN e estrato encontrada.');return}saveQualis({...S.qualis,...m});toast(n+' revistas importadas.')}
  else if(a==='qualis-clear'){saveQualis({});toast('Qualis apagado.')}
  else if(a==='logo-clear'){S.cfg={...S.cfg,logo:''};saveCfg();dirty()}
});
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('[data-dd],[data-im]')){e.preventDefault();e.target.click()}});
function saveQualis(m){S.qualis=m;const ks=Object.keys(m).sort(),n=Math.ceil(ks.length/6000);
  for(let i=0;i<n;i++){const o={};ks.slice(i*6000,(i+1)*6000).forEach(k=>o[k]=m[k]);put('qualis/p'+i,{m:o})}
  for(let i=n;i<(S.cfg.qn||0);i++)del('qualis/p'+i);S.cfg={...S.cfg,qn:n};saveCfg();dirty()}
document.addEventListener('input',e=>{const t=e.target,D=t.dataset;
  if(D.pf==='s'){U.p.s=t.value;saveUI();U.lim=300;$('#pres').innerHTML=prodTable();return}
  if(t.id==='ds'){U.ds=t.value;const s=QS(U.q),d=S.docs[U.dd];if(!d)return;const cur=S.dest[destKey(d.id,s.a)]?.items||[];const ch=new Set(cur.map(x=>x.k)),q=normTxt(U.ds);
    $('#dres').innerHTML=candTable(s.items.filter(i=>i.docs.includes(d.id)&&!ch.has(i.k)&&(!q||i.txt.includes(q))).sort((a,b)=>(TRANK[a.t]-TRANK[b.t])||((QR.indexOf(a.q)+1||99)-(QR.indexOf(b.q)+1||99))||b.y-a.y),cur.length>=5);return}
  if(D.dj!=null){const s=QS(U.q),key=destKey(U.dd,s.a);const items=clone(S.dest[key]?.items||[]);const i=+D.dj;if(!items[i])return;items[i].just=t.value.slice(0,1500);const o=destSave(U.dd,s.a,items);const c=$('#jc-'+i);if(c)c.textContent=t.value.length+'/1500';putLater('destaques/'+key,()=>S.dest[key]||o);return}
  if(D.temas!=null){S.cfg={...S.cfg,temas:t.value};putLater('config/programa',()=>({...S.cfg}),900);return}
});
document.addEventListener('change',async e=>{const t=e.target,D=t.dataset;
  if(t.id==='files'){await importFiles([...t.files]);t.value='';return}
  if(t.id==='logof'){const f=t.files[0];if(!f)return;const im=new Image();im.onload=()=>{const k=160/Math.max(im.width,im.height,1);const c=document.createElement('canvas');c.width=Math.round(im.width*Math.min(1,k));c.height=Math.round(im.height*Math.min(1,k));c.getContext('2d').drawImage(im,0,0,c.width,c.height);const u=c.toDataURL('image/png');if(u.length>150000){toast('Imagem grande demais.');return}S.cfg={...S.cfg,logo:u};saveCfg();dirty()};im.src=URL.createObjectURL(f);return}
  if(D.pf&&D.pf!=='s'){U.p[D.pf]=t.value;U.lim=300;saveUI();$('#pres').innerHTML=prodTable();return}
  if(D.of){U.o[D.of]=t.value;saveUI();render(true);return}
  if(D.jf){U.pj[D.jf]=t.value;saveUI();render(true);return}
  if(D.cmi!=null){U.cm.ind=t.value;saveUI();render(true);return}
  if(D.rgp!=null){U.rg.perm=t.checked;saveUI();render(true);return}
  if(D.multi){S.cfg={...S.cfg,multi:D.multi};saveCfg();dirty();return}
  if(D.lname!=null){const l=[...(S.cfg.linhas||DEF_LINHAS)];l[+D.lname]=t.value.trim()||DEF_LINHAS[+D.lname];S.cfg={...S.cfg,linhas:l};saveCfg();dirty();return}
  if(D.atr){const id=D.atr,m={...(S.atr[id]||{})};if(t.value==='')delete m[D.key];else m[D.key]=+t.value;S.atr={...S.atr,[id]:m};put('atribuicoes/'+id,{m});dirty();return}
  if(D.cad){const[id,f]=D.cad.split('|');const r=clone(S.docs[id]);if(!r)return;let v=t.value.trim();
    if((f==='ingresso'||f==='saida')&&v&&!/^\d{4}$/.test(v)){toast('Use o ano com 4 dígitos.');t.value=r.cad?.[f]||'';return}
    if(f==='nome'&&!v)v=r.lat?.nome||'';r.cad={...(r.cad||{}),[f]:v};if(f==='linha'&&r.cad.linha2===v)r.cad.linha2='';setDoc(r);return}
});

// ===== demonstração (dados fictícios) =====
function genDemo(){
  let sd=20240611;const R=()=>{sd|=0;sd=sd+0x6D2B79F5|0;let t=Math.imul(sd^sd>>>15,1|sd);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const pick=a=>a[Math.floor(R()*a.length)],ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const cit=n=>{const w=n.split(' ').filter(x=>!PART.has(normName(x)));return normName(w[w.length-1])+', '+w.slice(0,-1).map(x=>x[0].toUpperCase()+'.').join(' ')};
  const day=dd=>{const d=new Date(NOW-dd*864e5);return String(d.getDate()).padStart(2,'0')+String(d.getMonth()+1).padStart(2,'0')+d.getFullYear()};
  const P=[['9000000000000001','Ana Beatriz Moreira Lopes','0','','2012','Permanente',20],['9000000000000002','Carlos Eduardo Ramos Teixeira','0','1','2014','Permanente',95],['9000000000000003','Helena Duarte Vasconcelos','1','','2010','Permanente',230],
    ['9000000000000004','Marcos Vinícius Albuquerque Prado','1','','2019','Colaborador',410],['9000000000000005','Juliana Ferraz Castilho','2','','2013','Permanente',40],['9000000000000006','Rodrigo Almeida Seixas','2','','2016','Permanente',150]];
  const TOP=[['O ensino de Geografia nas escolas de São Gonçalo','Cartografia escolar na educação básica','Livro didático de Geografia e currículo','Formação de professores de Geografia','Trabalho de campo no ensino médio','A cidade como conteúdo da Geografia escolar','Leitura do lugar na sala de aula'],
    ['Território e conflito na periferia metropolitana','Movimentos sociais urbanos no leste metropolitano','A metrópole do Rio de Janeiro e suas políticas urbanas','Ocupações e direito à cidade em Niterói','Comunidades quilombolas e território','Poder local em Itaboraí','Favela, Estado e regulação urbana'],
    ['Manguezais da Baía de Guanabara','Erosão costeira e restinga em Maricá','Uso da terra na bacia do rio Guapimirim','Geomorfologia do maciço costeiro fluminense','Qualidade da água na Baía de Guanabara','Clima urbano em São Gonçalo','Pesca artesanal e zona costeira']];
  const SUFX=['uma análise','desafios e perspectivas','estudo de caso','notas de pesquisa','um balanço','abordagens recentes','entre teoria e prática','cartografias possíveis'];
  const J=[['Revista Fluminense de Geografia','99900011','A3'],['Cadernos de Ensino de Geografia','99900022','A4'],['Boletim de Paisagem e Ambiente','99900033','A2'],['Revista Território e Poder','99900044','A1'],['Geografia Escolar em Revista','99900055','B1'],['Estudos Costeiros','99900066','A2'],['Terra Metropolitana','99900077','B2']];
  const JL=[[1,4,0],[3,6,0],[2,5,0]];
  const FN=['Lucas','Mariana','Pedro','Beatriz','Thiago','Larissa','Gabriel','Camila','Rafael','Fernanda','Bruno','Aline','Diego','Patrícia','Vitor','Renata','Felipe','Tatiane','André','Natália'];
  const LN=['Nogueira','Barcelos','Siqueira','Monteiro','Pacheco','Rezende','Fontes','Guimarães','Teles','Amaral','Peixoto','Coutinho','Bastos','Lacerda','Valadares','Aguiar'];
  const EXT=[['Silvio Ramalho Duarte','DUARTE, S. R.'],['Marta Cunha Viegas','VIEGAS, M. C.'],['Jean-Paul Moreau','MOREAU, J.-P.'],['Lúcia Helena Borba','BORBA, L. H.']];
  const used=new Set();const stud=()=>{let n;do{n=pick(FN)+' '+pick(LN)+' '+pick(LN)}while(used.has(n));used.add(n);return n};
  const docs={};const me=p=>[p[1],cit(p[1]),p[0]];
  P.forEach((p,i)=>{const L=+p[2];const it={art:[],ace:[],liv:[],cap:[],eve:[],jor:[],obi:[],tec:[],ori:[],prj:[],edi:[]};const st=[];
    for(let y=2014;y<=CY;y++){
      if(y>=Math.max(+p[4],2014)){if(R()<.75)for(let k=0;k<ri(0,1);k++){const w=stud();st.push(w);it.ori.push({st:'C',lv:'M',ti:pick(TOP[L])+': '+pick(SUFX),y,who:w,inst:'Universidade do Estado do Rio de Janeiro',curso:'Geografia',co:R()<.12?1:0})}
        if((i===2||i===4)&&R()<.3){const w=stud();st.push(w);it.ori.push({st:'C',lv:'D',ti:pick(TOP[L])+': '+pick(SUFX),y,who:w,inst:'Universidade Federal Fluminense',curso:'Geografia',co:0})}
        if(R()<.6){const w=stud();st.push(w);it.ori.push({st:'C',lv:pick(['IC','TCC']),ti:pick(TOP[L]),y,who:w,inst:'Universidade do Estado do Rio de Janeiro',curso:'Geografia',co:0})}}
    }
    for(let k=0;k<3;k++){const w=stud();st.push(w);it.ori.push({st:'A',lv:k===2?(i===2||i===4?'D':'IC'):'M',ti:pick(TOP[L])+': '+pick(SUFX),y:CY-ri(0,1),who:w,inst:'Universidade do Estado do Rio de Janeiro',curso:'Geografia',co:0})}
    let n=0;const T=()=>pick(TOP[L])+': '+pick(SUFX)+(++n>1?' '+'IVX'[n%3]:'');
    const auth=()=>{const a=[me(p)];if(st.length&&R()<.5){const s=pick(st);a.push([s,cit(s),''])}if(R()<.35){const e=pick(EXT);a.push([e[0],e[1],''])}return a};
    for(let y=2014;y<=CY;y++){if((i===3&&y<2018)||(i===5&&y===2021)||(i===1&&y===2023))continue;
      for(let k=0;k<ri(0,i===2||i===4?3:2);k++){const j=J[pick(JL[L])];it.art.push({ti:T(),y,v:j[0],is:j[1],au:auth(),kw:pick(TOP[L]).split(' ').slice(-2).join(' ')})}
      for(let k=0;k<ri(0,1);k++)it.cap.push({ti:T(),y,v:'Geografias do Leste Fluminense — Editora Exemplo',au:auth()});
      if(R()<.18)it.liv.push({ti:T(),y,v:'Editora Exemplo',sub:R()<.5?'Organizado':'Autoral',au:auth()});
      for(let k=0;k<ri(1,3);k++)it.eve.push({ti:T(),y,v:pick(['Encontro Nacional de Geógrafos','Simpósio de Geografia Física Aplicada','Encontro de Ensino de Geografia']),sub:R()<.4?'Completo':'Resumo',au:auth()});
      for(let k=0;k<ri(0,1);k++)it.tec.push({ti:T(),y,sub:pick(['Carta, mapa ou similar','Material didático','Curso de curta duração','Organização de evento']),v:'UERJ-FFP',au:[me(p)]});
    }
    it.prj.push({ti:'Projeto '+pick(TOP[L]),ds:'Pesquisa sobre '+pick(TOP[L]).toLowerCase()+', com estudantes da graduação e do mestrado.',ys:2016+i,ye:0,sit:'EM_ANDAMENTO',nat:'PESQUISA',au:[[...me(p),1]],fin:R()<.6?['FAPERJ']:[]});
    it.prj.push({ti:'Laboratório '+pick(TOP[L]),ds:'Extensão com escolas da rede pública de São Gonçalo.',ys:2014,ye:2019,sit:'CONCLUIDO',nat:'EXTENSAO',au:[[...me(p),1]],fin:['CNPq']});
    docs[p[0]]={id:p[0],cad:{nome:p[1],linha:p[2],linha2:p[3],ingresso:p[4],saida:'',categoria:p[5]},lat:{id:p[0],nome:p[1],cit:cit(p[1]),atual:day(p[6])},it,up:new Date().toLocaleDateString('sv'),_st:st};
  });
  const D=Object.values(docs);
  [[0,1,5],[2,3,5],[4,5,6],[0,4,3],[1,2,4],[3,5,2]].forEach(([a,b,k])=>{const A=D[a],B=D[b];for(let x=0;x<k;x++){const y=ri(2015,CY),L=+A.cad.linha;const j=J[pick(JL[L])];
    const au=[[A.cad.nome,A.lat.cit,A.id],[B.cad.nome,B.lat.cit,B.id]];if(R()<.5){const s=pick(A._st);au.push([s,cit(s),''])}
    const p={ti:pick(TOP[L])+' e '+pick(TOP[+B.cad.linha]).toLowerCase()+' '+(x+1),y,v:j[0],is:j[1],au};A.it.art.push(p);B.it.art.push(clone(p))}});
  const sp={ti:'Rede de pesquisa Baía de Guanabara e escola',ds:'Projeto integrado entre ensino de Geografia e dinâmica costeira na Baía de Guanabara, com professores da educação básica.',ys:2021,ye:0,sit:'EM_ANDAMENTO',nat:'PESQUISA',au:[[D[0].cad.nome,D[0].lat.cit,D[0].id,1],[D[4].cad.nome,D[4].lat.cit,D[4].id,0]],fin:['FAPERJ','CAPES']};
  D[0].it.prj.push(sp);D[4].it.prj.push(clone(sp));
  D[0].it.edi.push({r:'ED',j:'Cadernos de Ensino de Geografia',ys:2019,ye:0});D[2].it.edi.push({r:'RP',j:'Revista Território e Poder',ys:2016,ye:0});D[4].it.edi.push({r:'RF',j:'Fundação de Amparo à Pesquisa (avaliação de projetos)',ys:2020,ye:0});
  D[5].it.edi.push({r:'ED',j:'Estudos Costeiros',ys:2022,ye:0});D[1].it.edi.push({r:'RP',j:'Revista Fluminense de Geografia',ys:2018,ye:0});
  D.forEach(d=>delete d._st);
  const o=blank();o.docs=docs;o.qualis=Object.fromEntries(J.map(j=>[j[1],j[2]]));
  const q=QUADS[QUADS.length-1],a0=D[0].it.art.find(x=>x.y>=q);
  if(a0)o.dest[destKey(D[0].id,q)]={doc:D[0].id,q,items:[{k:'art|'+normKey(a0.ti)+'|'+a0.y,t:'art',ti:a0.ti,y:a0.y,v:a0.v,is:a0.is,just:'Artigo em periódico A, resultado de projeto com discentes do mestrado e professores da rede pública de São Gonçalo.'}]};
  return o;
}

// ===== início =====
async function boot(){
  const h=location.hash.slice(1);if(TABS.some(t=>t[0]===h))U.tab=h;
  if(!window.claude?.use){STORE='local';loadLocal();dirty();return}
  render(true);
  claude.use('downloads').then(d=>{DL=d}).catch(()=>{});
  let db=null;try{db=await claude.use('db')}catch{}
  if(!db){STORE='local';loadLocal();LOADNOTE='O banco compartilhado não está disponível nesta visualização; os dados ficam só neste navegador.';dirty();return}
  DB=db;STORE='db';let got=false;
  const tm=setTimeout(()=>{if(!got){LOADNOTE='Os dados do banco ainda não chegaram. Continuamos tentando…';schedule()}},10000);
  const err=e=>{LOADNOTE='Não foi possível ler parte dos dados do banco ('+(e?.code||'erro')+').';schedule()};
  DB.collection('docentes').onSnapshot(s=>{const o={};s.docs.forEach(d=>{const v=d.data();if(v&&v.id)o[d.id]=v});REAL.docs=o;if(!s.metadata.fromCache&&!got){got=true;clearTimeout(tm);LOADNOTE=''}dirty()},err);
  DB.collection('config').onSnapshot(s=>{const d=s.docs.find(x=>x.id==='programa');if(d)REAL.cfg={...blank().cfg,...d.data()};dirty()},err);
  DB.collection('qualis').onSnapshot(s=>{const m={};s.docs.forEach(d=>Object.assign(m,d.data()?.m||{}));REAL.qualis=m;dirty()},err);
  DB.collection('destaques').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data());REAL.dest=o;dirty()},err);
  DB.collection('atribuicoes').onSnapshot(s=>{const o={};s.docs.forEach(d=>o[d.id]=d.data()?.m||{});REAL.atr=o;dirty()},err);
  dirty();
}
addEventListener('claude:export',e=>{if(U.tab==='producao')e.detail?.setRows?.('#tb-prod',prodRows().map(i=>({Ano:i.y,Tipo:TL[i.t],Título:i.ti,Veículo:i.v,Qualis:i.q,Docentes:dnames(i.docs),Autoria:CLS[i.cls]})))});
window.__ppg={parseLattes,readLattesFile,S:()=>S,build,QS,EXP,genDemo};
boot();
