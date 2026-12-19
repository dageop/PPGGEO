// ===== componentes =====
const TABS=[['painel','Painel'],['quadrienios','Quadriênios'],['destaques','Destaques'],['regularidade','Regularidade e impacto'],['docentes','Docentes'],['producao','Produção'],['orientacoes','Orientações'],['projetos','Projetos'],['periodicos','Periódicos'],['colaboracoes','Colaborações']];
const LOGO_SVG=`<svg viewBox="0 0 100 100" role="img" aria-label="PPGGEO"><defs><clipPath id="gc"><circle cx="50" cy="44" r="34"/></clipPath></defs><g clip-path="url(#gc)"><rect x="0" y="0" width="100" height="100" fill="#135e6a"/><path d="M16 30 q12-10 24-4 t20 2 t26-6 v22 q-14 8-26 2 t-22 2 t-22-4z" fill="#4f6d2c"/><path d="M28 58 q10-6 18 0 t18-2 v14 q-10 6-18 0 t-18 2z" fill="#b37c1a"/><g fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="1.2"><ellipse cx="50" cy="44" rx="14" ry="34"/><ellipse cx="50" cy="44" rx="28" ry="34"/><path d="M16 44h68M20 27h60M20 61h60"/></g></g><circle cx="50" cy="44" r="34" fill="none" stroke="#135e6a" stroke-width="2"/><text x="50" y="94" text-anchor="middle" font-family="Archivo,sans-serif" font-weight="700" font-size="15" fill="#17211c" style="font-stretch:75%">PPGGEO</text></svg>`;
function chip(id){const d=S.docs[id];if(!d)return'';const l=lines(d);const bg=l.length>1?`linear-gradient(var(--c${l[0]}) 50%,var(--c${l[1]}) 50%)`:l.length?`var(--c${l[0]})`:'var(--ln)';return`<span class="chip" title="${esc(nm(d))}"><i style="background:${bg}"></i><span>${esc(shortName(nm(d)))}</span></span>`}
const lineDot=i=>`<span class="dot" style="background:var(--c${i})"></span>`;
function lsel(id,key){const d=S.docs[id];const l=lines(d);if(l.length<2)return'';const cur=S.atr[id]?.[key];const has=cur!==undefined&&cur!==null&&cur!=='';
  return`<select class="ls" data-atr="${esc(id)}" data-key="${esc(key)}" aria-label="Linha de ${esc(nm(d))}" title="Linha deste item para ${esc(nm(d))}"><option value="">${S.cfg.multi==='principal'?'Principal':'Nas duas'}</option>${l.map(i=>`<option value="${i}" ${has&&+cur===i?'selected':''}>L${i+1}</option>`).join('')}</select>`}
function lsels(ids,key){const s=ids.filter(id=>lines(S.docs[id]).length>1);return s.map(id=>`<div class="sm">${esc(shortName(nm(S.docs[id])))}: ${lsel(id,key)}</div>`).join('')}
const qtag=q=>q?`<span class="tag q ${q[0]==='A'?'qA':''}">${esc(q)}</span>`:'';
const ctag=c=>`<span class="tag ${c}">${CLS[c]}</span>`;
function tbl(id,cols,rows,opt={}){
  const st=U.so[id];if(st){const c=cols.find(c=>c.k===st.k);if(c){const v=c.v||(r=>r[c.k]);rows=[...rows].sort((a,b)=>{let x=v(a),y=v(b);if(typeof x==='string'||typeof y==='string'){return String(x??'').localeCompare(String(y??''),'pt')*st.d}x=x??-1e9;y=y??-1e9;return(x>y?1:x<y?-1:0)*st.d})}}
  const lim=opt.lim&&rows.length>opt.lim?opt.lim:0;const shown=lim?rows.slice(0,lim):rows;
  return`<div class="tw ${opt.free?'free':''}"><table id="${id}" class="${opt.cls||''}"><thead><tr>${cols.map(c=>`<th class="${c.n?'n':''}" ${c.nos?'':`data-sort="${id}|${c.k}"`} ${st&&st.k===c.k?`aria-sort="${st.d>0?'ascending':'descending'}"`:''} ${c.h?`title="${esc(c.h)}"`:''}>${c.l}${st&&st.k===c.k?(st.d>0?' ▲':' ▼'):''}</th>`).join('')}</tr></thead><tbody>${shown.map((r,i)=>`<tr${opt.rc?opt.rc(r,i):''}>${cols.map(c=>`<td class="${c.n?'n':''} ${c.c||''}">${c.f?c.f(r):esc(r[c.k])}</td>`).join('')}</tr>`).join('')||`<tr><td colspan="${cols.length}" class="mu">Nada para mostrar.</td></tr>`}</tbody></table></div>${lim?`<p class="flex"><span class="mu sm">Mostrando ${lim} de ${rows.length}.</span><button class="btn sm" data-act="more">Mostrar mais</button></p>`:''}`}
const expBtn=(k,l='Exportar CSV')=>`<button class="btn sm" data-exp="${k}">${l}</button>`;
function kpi(v,l,s,big){return`<div class="kpi ${big?'big':''}"><div class="v">${v}</div><div class="l">${l}</div>${s?`<div class="s">${s}</div>`:''}</div>`}
function sbar(parts){const t=sum(parts.map(p=>p[0]))||1;return`<div class="sbar">${parts.map(p=>`<i style="width:${p[0]*100/t}%;background:${p[1]}" title="${esc(p[2])}: ${p[0]}"></i>`).join('')}</div>`}
const RO=new ResizeObserver(es=>es.forEach(e=>e.target._draw&&e.target._draw()));
function chartEl(id,draw){const el=document.getElementById(id);if(!el)return;el._draw=()=>draw(el);RO.observe(el);el._draw()}
function niceMax(m){if(m<=4)return 4;const p=Math.pow(10,Math.floor(Math.log10(m)));const n=m/p;const s=n<=1?1:n<=2?2:n<=2.5?2.5:n<=5?5:10;return s*p}
function stackSVG(el,cats,series,opt={}){
  const W=Math.max(280,el.clientWidth||600),H=opt.h||250,pl=36,pr=6,pt=12,pb=26;
  const tot=cats.map((_,i)=>sum(series.map(s=>s.v[i])));const mx=niceMax(Math.max(1,...tot));
  const iw=W-pl-pr,ih=H-pt-pb,bw=iw/cats.length,y=v=>pt+ih-v*ih/mx;
  let g='';
  if(opt.shade){const[i0,i1]=opt.shade;if(i0>=0)g+=`<rect x="${pl+i0*bw}" y="${pt-6}" width="${(i1-i0+1)*bw}" height="${ih+6}" fill="var(--acs)"/><text x="${pl+i0*bw+4}" y="${pt+4}" style="fill:var(--ac)">${esc(opt.shadeL||'')}</text>`}
  for(let k=0;k<=4;k++){const v=mx*k/4,yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--ln)"/><text x="${pl-5}" y="${yy+4}" text-anchor="end">${fmt(v,0)}</text>`}
  const step=Math.ceil(cats.length/Math.max(1,Math.floor(iw/42)));
  cats.forEach((c,i)=>{let acc=0;const x=pl+i*bw+bw*0.15,w=bw*0.7;series.forEach(s=>{const v=s.v[i];if(!v)return;g+=`<rect x="${x}" y="${y(acc+v)}" width="${w}" height="${Math.max(0,y(acc)-y(acc+v))}" fill="${s.c}"><title>${esc(c)} · ${esc(s.l)}: ${v}</title></rect>`;acc+=v});
    if(i%step===0)g+=`<text x="${pl+i*bw+bw/2}" y="${H-8}" text-anchor="middle">${esc(c)}</text>`});
  el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(opt.aria||'Gráfico')}">${g}</svg><div class="leg">${series.map(s=>`<span style="--k:${s.c}">${esc(s.l)}</span>`).join('')}</div>`;
}
function groupSVG(el,cats,series,opt={}){
  const W=Math.max(280,el.clientWidth||600),H=opt.h||250,pl=40,pr=6,pt=12,pb=26;
  const mx=niceMax(Math.max(1,...series.flatMap(s=>s.v.map(v=>v||0))));const iw=W-pl-pr,ih=H-pt-pb,gw=iw/cats.length,bw=gw*0.8/series.length,y=v=>pt+ih-v*ih/mx;let g='';
  for(let k=0;k<=4;k++){const v=mx*k/4,yy=y(v);g+=`<line x1="${pl}" x2="${W-pr}" y1="${yy}" y2="${yy}" stroke="var(--ln)"/><text x="${pl-5}" y="${yy+4}" text-anchor="end">${fmt(v,1)}</text>`}
  cats.forEach((c,i)=>{series.forEach((s,j)=>{const v=s.v[i]||0;const x=pl+i*gw+gw*0.1+j*bw;g+=`<rect x="${x}" y="${y(v)}" width="${Math.max(1,bw-2)}" height="${y(0)-y(v)}" fill="${s.c}" ${opt.part&&opt.part[i]?'fill-opacity=".55"':''}><title>${esc(c)} · ${esc(s.l)}: ${fmt(v)}</title></rect>`});
    g+=`<text x="${pl+i*gw+gw/2}" y="${H-8}" text-anchor="middle">${esc(c)}${opt.part&&opt.part[i]?'*':''}</text>`});
  el.innerHTML=`<svg width="${W}" height="${H}" role="img" aria-label="${esc(opt.aria||'Gráfico')}">${g}</svg><div class="leg">${series.map(s=>`<span style="--k:${s.c}">${esc(s.l)}</span>`).join('')}${opt.note?`<span class="mu" style="--k:transparent">${esc(opt.note)}</span>`:''}</div>`;
}

// ===== cabeçalho e abas =====
function renderHead(){
  const lg=$('#logo');const want=S.cfg.logo&&/^data:image\/(png|jpeg|webp);base64,/.test(S.cfg.logo)?'img':'svg';
  if(lg.dataset.k!==want+(S.cfg.logo||'').length){lg.dataset.k=want+(S.cfg.logo||'').length;if(want==='img'){lg.innerHTML='';const im=new Image();im.alt='Símbolo do PPGGEO';im.src=S.cfg.logo;lg.append(im)}else lg.innerHTML=LOGO_SVG}
  const qs=$('#q');if(qs.options.length!==QUADS.length)qs.innerHTML=QUADS.map(a=>`<option value="${a}">${qLabel(a)}${a+3>=CY&&a<=CY?' · atual':''}</option>`).join('');qs.value=U.q;
  $('#qbar').innerHTML=range(U.q,U.q+3).map(y=>`<span class="${y<=CY?'on':''} ${y===CY?'now':''}">${y}</span>`).join('');
  $('#pos').checked=!!U.pos;
  const m=$('#mode');m.className='badge'+(inDemo()?' demo':'');m.textContent=inDemo()?'demonstração':STORE==='db'?'banco compartilhado':STORE==='local'?'salvo neste navegador':'conectando ao banco…';
  $('#tabs').innerHTML=TABS.map(([k,l])=>`<a href="#${k}" ${U.tab===k?'aria-current="page"':''}>${l}</a>`).join('');
  const bn=$('#banner');
  if(inDemo()){bn.className='demo';bn.innerHTML=`<div class="wrap"><b>Demonstração com 6 docentes fictícios.</b><span>Nada do que você mudar aqui é salvo.</span><button class="btn sm right" data-act="demo-off">Sair da demonstração</button></div>`}
  else if(LOADNOTE){bn.className='note';bn.innerHTML=`<div class="wrap">${esc(LOADNOTE)}</div>`}
  else{bn.className='';bn.innerHTML=''}
}
const VIEWS={};
function renderTab(){RO.disconnect();const m=$('#main');const f=VIEWS[U.tab]||VIEWS.painel;
  if(!Object.keys(S.docs).length&&!['docentes'].includes(U.tab)){m.innerHTML=emptyView();return}
  m.innerHTML=f();(VIEWS[U.tab+'_after']||(()=>{}))()}
function emptyView(){return`<div class="card empty"><h2>${STORE==='init'?'Conectando ao banco compartilhado…':'Nenhum currículo cadastrado ainda'}</h2><p class="mu">Envie os currículos Lattes (XML ou .zip) na aba Docentes, ou veja como o painel funciona com dados fictícios.</p><p class="flex" style="justify-content:center"><a class="btn pri" href="#docentes">Enviar currículos</a><button class="btn" data-act="demo-on">Ver demonstração</button></p></div>`}

// ===== Painel =====
VIEWS.painel=()=>{
  const s=QS(U.q),P=s.P;
  const semCad=s.act.filter(d=>!lines(d).length||!d.cad?.ingresso);
  const stale=G_docs().map(d=>[d,lattesDays(d)]).filter(x=>x[1]!=null&&x[1]>180).sort((a,b)=>b[1]-a[1]);
  let h='';
  if(semCad.length)h+=`<div class="alert"><b>${semCad.length} docente(s) sem linha ou ano de ingresso.</b> Complete o cadastro na aba <a href="#docentes">Docentes</a>: ${semCad.map(d=>esc(shortName(nm(d)))).join(', ')}.</div>`;
  if(stale.length)h+=`<div class="alert ${stale.some(x=>x[1]>365)?'bad':''}"><b>${stale.length} Lattes com mais de 6 meses sem atualização.</b><ul>${stale.map(([d,n])=>`<li class="${n>365?'bad':'warn'}">${esc(nm(d))}: ${fmtDate(d.lat.atual)} (${n} dias)</li>`).join('')}</ul></div>`;
  h+=`<section class="sec"><div class="sh"><div><h2>Quadriênio ${qLabel(s.a)}${s.yrs<4?` <span class="pill">parcial · ${s.yrs} de 4 anos</span>`:''}</h2><p>${P.ndoc} docentes no período (${P.nperm} permanentes). Cada produção conta uma vez no programa, mesmo quando aparece no Lattes de mais de um docente.</p></div></div>
  <div class="kpis">${kpi(P.art,'Artigos',`${P.artA} em estrato A`,1)}${kpi(P.liv,'Livros',`${P.livO} organizados`)}${kpi(P.cap,'Capítulos')}${kpi(P.eve,'Trabalhos em eventos',`${P.eveC} completos`)}${kpi(P.tec,'Produção técnica')}${kpi(P.mC,'Mestrados orientados',`concluídos · doutorados: ${P.dC}`)}${kpi(P.prj,'Projetos ativos')}${kpi(fmt(P.coPct,0)+'%','Bibliográfica em coautoria docente',`${P.co} de ${P.bib}`)}${kpi(P.stu,'Itens com discentes')}</div></section>`;
  h+=`<section class="sec"><div class="grid g3">${[0,1,2].map(i=>{const L=s.L[i];return`<div class="card lc" style="--lc:var(--c${i})"><h3>${lineDot(i)} ${esc(lineName(i))}</h3>
   <div class="row"><div><b>${L.ndoc}</b>docentes</div><div><b>${L.nperm}</b>permanentes</div><div><b>${L.nsh}</b>em duas linhas</div></div>
   <div class="row"><div><b>${L.art}</b>artigos</div><div><b>${L.liv+L.cap}</b>livros e capítulos</div><div><b>${L.eve}</b>eventos</div><div><b>${L.prj}</b>projetos</div></div>
   ${sbar([[L.ind,'var(--mu)','Individual'],[L.intra,'var(--g)','Intralinha'],[L.entre,'var(--b)','Entre linhas']])}
   <div class="leg"><span style="--k:var(--mu)">Individual ${L.ind}</span><span style="--k:var(--g)">Intralinha ${L.intra}</span><span style="--k:var(--b)">Entre linhas ${L.entre}</span></div></div>`}).join('')}</div>
   <p class="mu sm">Bibliográfica = artigos, livros e capítulos. ${S.cfg.multi==='principal'?'Itens sem linha atribuída de docentes em duas linhas contam só na linha principal.':'Itens sem linha atribuída de docentes em duas linhas contam nas duas; por isso as linhas podem somar mais que o total.'}</p></section>`;
  h+=`<section class="sec card"><div class="sh"><div><h3>Produção por ano</h3><p>Programa inteiro, de 2013 até hoje. O quadriênio escolhido aparece sombreado.</p></div></div><div id="ch-year" class="chart"></div></section>`;
  const rows=s.act.map(d=>({d,id:d.id,n:nm(d),...s.D[d.id],dias:lattesDays(d)}));
  h+=`<section class="sec"><div class="sh"><div><h3>Por docente</h3><p>Clique no título de uma coluna para ordenar. Orientações M/D: concluídas no período / em andamento.</p></div>${expBtn('docentes')}</div>${tbl('t-doc',[
   {k:'n',l:'Docente',f:r=>chip(r.id),v:r=>r.n},{k:'ln',l:'Linha(s)',f:r=>lines(r.d).map(i=>'L'+(i+1)).join(' + ')||'<span class="warn">—</span>',v:r=>lines(r.d).join()},
   {k:'ing',l:'Ingresso',n:1,f:r=>esc(r.d.cad?.ingresso||'—'),v:r=>+r.d.cad?.ingresso||0},
   {k:'art',l:'Artigos',n:1},{k:'liv',l:'Livros',n:1},{k:'cap',l:'Capít.',n:1},{k:'eve',l:'Eventos',n:1},{k:'tec',l:'Técnica',n:1},
   {k:'mC',l:'M conc.',n:1},{k:'dC',l:'D conc.',n:1},{k:'mA',l:'M and.',n:1},{k:'dA',l:'D and.',n:1},{k:'prj',l:'Projetos',n:1},{k:'ed',l:'Editor',n:1},{k:'rp',l:'Parecer.',n:1},
   {k:'intra',l:'Intra',n:1,h:'Bibliográfica intralinha'},{k:'entre',l:'Entre',n:1,h:'Bibliográfica entre linhas'},{k:'stu',l:'C/ discente',n:1},
   {k:'dias',l:'Lattes',n:1,f:r=>`<span class="${r.dias>365?'bad':r.dias>180?'warn':''}">${fmtDate(r.d.lat?.atual)}</span>`}],rows)}</section>`;
  return h;
};
const G_docs=()=>build().docs;
VIEWS.painel_after=()=>chartEl('ch-year',el=>{const G=build();const ys=range(2013,CY);const c=(f)=>ys.map(y=>G.items.filter(i=>i.y===y&&i.docs.length&&f(i)).length);
  stackSVG(el,ys.map(String),[{l:'Artigos',c:'var(--ac)',v:c(i=>i.t==='art')},{l:'Livros e capítulos',c:'var(--c0)',v:c(i=>i.t==='liv'||i.t==='cap')},{l:'Eventos',c:'var(--c2)',v:c(i=>i.t==='eve')},{l:'Técnica',c:'var(--c1)',v:c(i=>i.t==='tec')}],{shade:[ys.indexOf(U.q),ys.indexOf(Math.min(U.q+3,CY))],shadeL:qLabel(U.q),aria:'Produção por ano'})});

// ===== Quadriênios =====
VIEWS.quadrienios=()=>{
  const SS=QUADS.map(QS),i=QUADS.indexOf(U.q),s=SS[i],p=SS[i-1],mode=U.cm.m;
  const hdr=SS.map(x=>`${qLabel(x.a)}${x.yrs<4?` <span class="pill">parcial ${x.yrs}/4</span>`:''}`);
  const hi=[['art','Artigos por ano'],['eve','Trabalhos em eventos por ano'],['artPerm','Artigos por permanente, por ano'],['mC','Mestrados concluídos por ano'],['stu','Itens com discentes por ano'],['coPct','Bibliográfica em coautoria docente'],['prj','Projetos ativos']];
  let h=`<section class="sec"><div class="sh"><div><h2>${qLabel(s.a)} comparado a ${p?qLabel(p.a):'—'}</h2><p>As setas comparam sempre a média anual (em pontos percentuais para percentuais), para que um quadriênio parcial possa ser comparado aos completos.</p></div>
   <div class="seg" role="group" aria-label="Modo"><button data-cm="mean" aria-pressed="${mode==='mean'}">Média por ano</button><button data-cm="total" aria-pressed="${mode==='total'}">Total do quadriênio</button></div></div>
   <div class="kpis">${hi.map(([k,l])=>{const t=INDM[k][3];const c=meanOf(s,k),pv=p?meanOf(p,k):null;return kpi(t==='p'?fmt(c,0)+'%':fmt(c),l,p?`${arrow(c,pv,t)} · antes ${t==='p'?fmt(pv,0)+'%':fmt(pv)}`:'sem quadriênio anterior')}).join('')}</div></section>`;
  h+=`<section class="sec card"><h3>Produção por quadriênio (${mode==='mean'?'média por ano':'total'})</h3><div id="ch-q" class="chart"></div></section>`;
  h+=`<section class="sec"><div class="sh"><h3>Programa por indicador</h3>${expBtn('quadrienios')}</div><div class="tw free"><table><thead><tr><th>Indicador</th>${hdr.map(x=>`<th class="n">${x}</th>`).join('')}</tr></thead><tbody>`;
  let g='';IND.forEach(([gr,k,l,t])=>{if(gr!==g){g=gr;h+=`<tr><td colspan="${SS.length+1}"><b>${esc(gr)}</b></td></tr>`}
    h+=`<tr><td>${esc(l)}${t==='s'?' <span class="mu sm">(no período)</span>':''}</td>${SS.map((x,j)=>{const v=ival(x,k,mode);const prev=j?meanOf(SS[j-1],k):null;return`<td class="n">${t==='p'?fmt(v,0)+'%':fmt(v)}<br>${j?arrow(meanOf(x,k),prev,t):''}</td>`}).join('')}</tr>`});
  h+=`</tbody></table></div></section>`;
  const ind=U.cm.ind;const t=INDM[ind][3];
  h+=`<section class="sec"><div class="sh"><div><h3>Por linha e por docente</h3><p>“—” quando o docente não estava no programa naquele quadriênio.</p></div><div class="filters" style="margin:0"><label>Indicador<select data-cmi>${SUBIND.map(k=>`<option value="${k}" ${k===ind?'selected':''}>${esc(INDM[k][2])}</option>`).join('')}</select></label></div></div>`;
  const row=(label,get)=>`<tr><td>${label}</td>${SS.map((x,j)=>{const o=get(x);if(!o)return'<td class="n mu">—</td>';const v=ival(x,ind,mode,o);const pv=j&&get(SS[j-1])?meanOf(SS[j-1],ind,get(SS[j-1])):null;return`<td class="n">${fmt(v)}<br>${j&&pv!=null?arrow(meanOf(x,ind,o),pv,t):''}</td>`}).join('')}</tr>`;
  h+=`<div class="tw free"><table><thead><tr><th>Linha</th>${hdr.map(x=>`<th class="n">${x}</th>`).join('')}</tr></thead><tbody>${[0,1,2].map(l=>row(`${lineDot(l)} ${esc(lineName(l))}`,x=>x.L[l])).join('')}</tbody></table></div><br>`;
  const ds=G_docs().slice().sort((a,b)=>nm(a).localeCompare(nm(b),'pt'));
  h+=`<div class="tw"><table><thead><tr><th>Docente</th>${hdr.map(x=>`<th class="n">${x}</th>`).join('')}</tr></thead><tbody>${ds.map(d=>row(chip(d.id),x=>x.D[d.id])).join('')}</tbody></table></div></section>`;
  return h;
};
VIEWS.quadrienios_after=()=>chartEl('ch-q',el=>{const SS=QUADS.map(QS),m=U.cm.m;const v=k=>SS.map(s=>ival(s,k,m));
  groupSVG(el,SS.map(s=>qLabel(s.a)),[{l:'Artigos',c:'var(--ac)',v:v('art')},{l:'Livros',c:'var(--c0)',v:v('liv')},{l:'Capítulos',c:'var(--c1)',v:v('cap')},{l:'Eventos',c:'var(--c2)',v:v('eve')},{l:'Mestrados',c:'var(--mu)',v:v('mC')},{l:'Itens com discentes',c:'var(--b)',v:v('stu')}],{part:SS.map(s=>s.yrs<4),note:SS.some(s=>s.yrs<4)?'* quadriênio parcial':'',aria:'Comparação entre quadriênios'})});

// ===== Destaques =====
const destKey=(id,a)=>id+'__'+a;
VIEWS.destaques=()=>{
  const s=QS(U.q);const ds=s.act.slice().sort((a,b)=>nm(a).localeCompare(nm(b),'pt'));
  if(!ds.find(d=>d.id===U.dd))U.dd=ds[0]?.id||'';
  const got=d=>(S.dest[destKey(d.id,s.a)]?.items||[]);
  const perms=ds.filter(perm),full=perms.filter(d=>got(d).length>=5).length,noj=sum(ds.map(d=>got(d).filter(x=>!String(x.just||'').trim()).length));
  let h=`<div class="sh"><div><h2>Produções em destaque · ${qLabel(s.a)}</h2><p>Até 5 produções por docente, com justificativa, para o preenchimento qualitativo do Sucupira.</p></div>${expBtn('destaques')}</div>`;
  h+=`<div class="alert ${full<perms.length||noj?'':'ok'}">${full} de ${perms.length} permanentes têm 5 destaques. ${noj?`<b>${noj} destaque(s) sem justificativa.</b>`:'Todos os destaques têm justificativa.'}</div>`;
  h+=`<div class="grid dgrid"><div class="card" style="padding:0"><ul class="dl">${ds.map(d=>`<li data-dd="${esc(d.id)}" ${d.id===U.dd?'aria-current="true"':''} tabindex="0">${chip(d.id)}<span class="cnt">${got(d).length}/5</span></li>`).join('')}</ul></div><div>`;
  const d=S.docs[U.dd];
  if(d){const key=destKey(d.id,s.a),cur=got(d);
    h+=`<h3>${esc(nm(d))}</h3><p class="mu sm">${cur.length}/5 escolhidos. A justificativa é salva enquanto você escreve (até 1.500 caracteres).</p>`;
    h+=cur.map((x,i)=>`<div class="hl"><div class="tp"><span class="ord">${i+1}</span><div style="flex:1"><b>${esc(x.ti)}</b><div class="sm mu">${TL[x.t]||''}${x.sub?' · '+esc(x.sub):''} · ${x.y} · ${esc(x.v||'')} ${qtag(S.qualis[normIssn(x.is)]||'')}</div></div>
      <div class="flex" style="gap:4px;flex:none"><button class="btn sm" data-dmv="${i}|-1" ${i?'':'disabled'} aria-label="Subir">↑</button><button class="btn sm" data-dmv="${i}|1" ${i<cur.length-1?'':'disabled'} aria-label="Descer">↓</button><button class="btn sm bad" data-drm="${i}">Remover</button></div></div>
      <label class="sm mu" for="j-${i}">Justificativa</label><textarea id="j-${i}" data-dj="${i}" maxlength="1500" placeholder="Por que esta produção se destaca: alcance, inserção, relação com a linha, com discentes, com a educação básica…">${esc(x.just||'')}</textarea><div class="cnt" id="jc-${i}">${String(x.just||'').length}/1500</div></div>`).join('');
    const chosen=new Set(cur.map(x=>x.k));const q=normTxt(U.ds);
    const cand=s.items.filter(i=>i.docs.includes(d.id)&&!chosen.has(i.k)&&(!q||i.txt.includes(q))).sort((a,b)=>(TRANK[a.t]-TRANK[b.t])||((QR.indexOf(a.q)+1||99)-(QR.indexOf(b.q)+1||99))||b.y-a.y);
    h+=`<div class="sh" style="margin-top:18px"><h3>Candidatas (${cand.length})</h3><label class="filters" style="margin:0"><input type="search" id="ds" placeholder="Buscar no título, palavras-chave, veículo" value="${esc(U.ds)}"></label></div><div id="dres">${candTable(cand,cur.length>=5)}</div>`;
  }else h+=`<p class="mu">Nenhum docente ativo neste quadriênio.</p>`;
  return h+`</div></div>`;
};
function candTable(cand,full){return tbl('t-cand',[{k:'t',l:'Tipo',f:r=>TL[r.t]+(r.sub?`<div class="sm mu">${esc(r.sub)}</div>`:''),nos:1},{k:'ti',l:'Título',c:'ti',f:r=>`${esc(r.ti)}<div class="sm mu">${esc(r.v)}</div>`,nos:1},{k:'q',l:'Qualis',f:r=>qtag(r.q),nos:1},{k:'y',l:'Ano',n:1,nos:1},{k:'x',l:'',nos:1,f:r=>`<button class="btn sm" data-dadd="${esc(r.k)}" ${full?'disabled':''}>Destacar</button>`}],cand,{lim:80})}
function destSave(id,a,items){const key=destKey(id,a);const o={doc:id,q:a,items};S.dest={...S.dest,[key]:o};return o}

// ===== Regularidade e impacto =====
function parseTemas(txt){return String(txt||'').split('\n').map(l=>{const i=l.indexOf(':');if(i<1)return null;const n=l.slice(0,i).trim();const ts=l.slice(i+1).split(',').map(t=>t.trim()).filter(Boolean);
  return ts.length?{n,ts,rx:ts.map(t=>({t,r:new RegExp('(^|[^a-z0-9])'+normTxt(t).replace(/[.*+?^${}()|[\]\\]/g,'\\$&'))}))}:null}).filter(Boolean)}
const hitT=(th,s)=>{for(const x of th.rx)if(x.r.test(s))return x.t;return null};
function impact(s){const TH=parseTemas(S.cfg.temas);return TH.map(th=>{const L=[];
  s.items.forEach(i=>{const t=hitT(th,i.txt);if(t)L.push({kind:i.t==='tec'?'Técnica':i.t==='eve'?'Eventos':'Bibliográfica',ti:i.ti,y:i.y,docs:i.docs,t,lines:itemLines(i),src:TL[i.t]})});
  s.prj.forEach(p=>{const t=hitT(th,p.txt);if(t){const ls=new Set();p.docs.forEach(id=>docLinesFor(S.docs[id],p.k).forEach(l=>ls.add(l)));L.push({kind:'Projetos',ti:p.ti,y:p.ys,docs:p.docs,t,lines:[...ls],src:'Projeto'})}});
  s.ori.filter(o=>o.st==='C').forEach(o=>{const t=hitT(th,normTxt(o.ti));if(t)L.push({kind:'Orientações',ti:o.ti,y:o.y,docs:[o.d],t,lines:docLinesFor(S.docs[o.d],o.k),src:'Orientação '+LV[o.lv]})});
  return{th,L}})}
VIEWS.regularidade=()=>{
  const s=QS(U.q),ys=range(s.a,Math.min(s.b,CY)),types=U.rg.m==='bib'?BIB:U.rg.m==='eve'?new Set(['art','liv','cap','eve']):new Set(['art']);
  const pool=s.act.filter(d=>!U.rg.perm||perm(d));
  const rows=pool.map(d=>{const c=ys.map(y=>s.items.filter(i=>i.y===y&&types.has(i.t)&&i.docs.includes(d.id)).length);return{d,id:d.id,c,t:sum(c)}}).sort((a,b)=>b.t-a.t);
  const T=sum(rows.map(r=>r.t))||0,n=rows.length,top=Math.ceil(n*0.2),topS=sum(rows.slice(0,top).map(r=>r.t));
  const srt=rows.map(r=>r.t).sort((a,b)=>a-b),med=n?(n%2?srt[(n-1)/2]:(srt[n/2-1]+srt[n/2])/2):0;
  const every=rows.filter(r=>r.c.every(v=>v>0)).length,zero=rows.filter(r=>!r.t).length;
  let h=`<section class="sec"><div class="sh"><div><h2>Regularidade da produção · ${qLabel(s.a)}</h2><p>Quem publicou em todos os anos do quadriênio${s.yrs<4?` (até ${CY})`:''} e quanto a produção depende de poucos docentes. Produções em coautoria contam para cada docente autor.</p></div>
   <div class="flex"><div class="seg" role="group" aria-label="Produção considerada"><button data-rg="bib" aria-pressed="${U.rg.m==='bib'}">Artigos, livros e capítulos</button><button data-rg="eve" aria-pressed="${U.rg.m==='eve'}">Com eventos</button><button data-rg="art" aria-pressed="${U.rg.m==='art'}">Só artigos</button></div><label class="flex sm"><input type="checkbox" data-rgp ${U.rg.perm?'checked':''}> Só permanentes</label></div></div>
   <div class="kpis">${kpi(fmt(pct(every,n),0)+'%','Publicaram em todos os anos',`${every} de ${n}`,1)}${kpi(fmt(pct(topS,T),0)+'%','Da produção vem dos 20% mais produtivos',`${top} docente(s)`)}${kpi(fmt(med),'Mediana por docente')}${kpi(zero,'Docentes sem produção')}</div></section>`;
  h+=`<section class="sec grid g2"><div class="card"><h3>Cobertura por ano</h3><p class="mu sm">Docentes que publicaram / docentes no período.</p>${ys.map((y,j)=>{const k=rows.filter(r=>r.c[j]>0).length;return`<div class="cov"><span>${y}</span><span class="b"><i style="width:${pct(k,n)}%"></i></span><span>${k}/${n}</span></div>`}).join('')}</div>
   <div class="card"><h3>Leitura rápida</h3><p>${every===n&&n?'Todo o corpo docente considerado publicou em todos os anos.':`${n-every-zero} docente(s) com algum ano sem produção e ${zero} sem produção no período.`} A mediana é ${fmt(med)} ${U.rg.m==='bib'?'produções bibliográficas':U.rg.m==='eve'?'produções (com eventos)':'artigos'} por docente, e os ${top} mais produtivos respondem por ${fmt(pct(topS,T),0)}% do total somado.</p></div></section>`;
  let acc=0;
  h+=`<section class="sec"><div class="tw"><table><thead><tr><th>Docente</th>${ys.map(y=>`<th class="n">${y}</th>`).join('')}<th class="n">Total</th><th>%</th><th class="n">% acum.</th><th>Situação</th></tr></thead><tbody>${rows.map((r,i)=>{acc+=r.t;const sit=!r.t?'<span class="bad">sem produção</span>':r.c.every(v=>v>0)?'<span class="ok">regular</span>':'<span class="warn">irregular</span>';
    return`<tr class="${i===top-1?'cut':''}"><td>${chip(r.id)}</td>${r.c.map(v=>`<td class="yc ${v?'':'z'}">${v}</td>`).join('')}<td class="n">${r.t}</td><td style="min-width:90px"><div class="sbar" style="margin:4px 0"><i style="width:${pct(r.t,rows[0]?.t||1)}%;background:var(--ac)"></i></div></td><td class="n">${fmt(pct(acc,T),0)}%</td><td>${sit}</td></tr>`}).join('')}</tbody></table></div><p class="mu sm">A linha mais grossa marca o corte dos 20% mais produtivos.</p></section>`;
  // impacto
  const IM=impact(s),pIM=QUADS.indexOf(s.a)>0?impact(QS(s.a-4)):null;
  h+=`<section class="sec"><div class="sh"><div><h2>Impacto regional e na educação básica</h2><p>Busca sem acento, pelo início das palavras, nos títulos, palavras-chave e veículos das produções, na descrição dos projetos e nos títulos das orientações concluídas. É uma busca por texto: confira cada item antes de citar.</p></div>${expBtn('impacto')}</div>
  <div class="grid g3">${IM.map((x,i)=>{const by=k=>x.L.filter(e=>e.kind===k).length;const pv=pIM?.[i]?.L.length;const bl=[0,1,2].map(l=>x.L.filter(e=>e.lines.includes(l)).length);
    return`<div class="card theme" tabindex="0" role="button" data-im="${i}" aria-expanded="${U.im===i}"><h3>${esc(x.th.n)}</h3><div class="flex"><span class="tot">${x.L.length}</span>${pv!=null?arrow(x.L.length/s.yrs,pv/4,'f')+'<span class="mu sm">média anual vs. anterior</span>':''}</div>
    <div class="sm mu">${['Bibliográfica','Eventos','Técnica','Projetos','Orientações'].map(k=>`${k} ${by(k)}`).join(' · ')}</div>${sbar(bl.map((v,l)=>[v,`var(--c${l})`,lineName(l)]))}<div class="leg">${bl.map((v,l)=>`<span style="--k:var(--c${l})">L${l+1} ${v}</span>`).join('')}</div></div>`}).join('')}</div>`;
  if(U.im!=null&&IM[U.im]){const x=IM[U.im];h+=`<div class="card" style="margin-top:12px"><h3>${esc(x.th.n)}: ${x.L.length} itens</h3><br>${tbl('t-imp',[{k:'src',l:'Tipo'},{k:'ti',l:'Título',c:'ti'},{k:'y',l:'Ano',n:1},{k:'docs',l:'Docentes',f:r=>r.docs.map(chip).join(''),v:r=>r.docs.length},{k:'t',l:'Termo encontrado',f:r=>`<span class="tag st">${esc(r.t)}</span>`}],x.L,{lim:200})}</div>`}
  h+=`<details class="card" style="margin-top:12px"><summary>Editar temas</summary><p class="mu sm">Um tema por linha, no formato <code>Nome: termo, termo, termo</code>. Termos casam pelo início da palavra (“costeir” encontra costeira e costeiro). Salvo automaticamente.</p><textarea id="temas" data-temas rows="7">${esc(S.cfg.temas)}</textarea><p><button class="btn sm" data-act="temas-def">Restaurar temas sugeridos</button></p></details></section>`;
  return h;
};
