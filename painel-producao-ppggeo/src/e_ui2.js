// ===== Docentes =====
VIEWS.docentes=()=>{
  const ds=Object.values(S.docs).sort((a,b)=>nm(a).localeCompare(nm(b),'pt'));
  const ro=inDemo()?'':'';
  let h=`<section class="sec"><div class="sh"><div><h2>Docentes</h2><p>Cada docente baixa o currículo em “Baixar currículo (XML)” na própria página do Lattes. Envie aqui o .zip ou o .xml, vários de uma vez. Reenviar o Lattes de quem já está cadastrado atualiza a produção e mantém linha, ingresso, categoria e saída.</p></div></div>
  <label class="drop" id="drop" for="files"><b>Arraste os arquivos para cá</b> ou <span class="btn pri" style="pointer-events:none">Escolher arquivos</span><input type="file" id="files" accept=".zip,.xml" multiple hidden><div class="sm mu" style="margin-top:6px">.zip do Lattes ou curriculo.xml${inDemo()?' · indisponível na demonstração':''}</div></label>
  ${U.log.length?`<div class="log">${U.log.slice(0,60).map(l=>`<div class="${l.ok?'ok':'bad'}">${l.ok?'✓':'✕'} ${esc(l.m)}</div>`).join('')}</div>`:''}</section>`;
  h+=`<section class="sec"><div class="sh"><div><h3>Cadastro (${ds.length})</h3><p>Alterações são salvas ao sair do campo.</p></div><div class="exp">${expBtn('docentes')}</div></div>${tbl('t-cad',[
    {k:'n',l:'Nome',v:r=>nm(r),f:r=>`<input data-cad="${esc(r.id)}|nome" value="${esc(nm(r))}" aria-label="Nome" style="min-width:220px">${r.trim?'<div class="sm warn">resumido (registro grande)</div>':''}`},
    {k:'l',l:'Linha',v:r=>r.cad?.linha,f:r=>`<select data-cad="${esc(r.id)}|linha" aria-label="Linha principal"><option value="">—</option>${[0,1,2].map(i=>`<option value="${i}" ${String(r.cad?.linha)===String(i)?'selected':''}>L${i+1} · ${esc(lineName(i))}</option>`).join('')}</select>`},
    {k:'l2',l:'2ª linha',nos:1,f:r=>`<select data-cad="${esc(r.id)}|linha2" aria-label="Segunda linha"><option value="">nenhuma</option>${[0,1,2].map(i=>`<option value="${i}" ${String(r.cad?.linha2)===String(i)?'selected':''}>L${i+1}</option>`).join('')}</select>`},
    {k:'i',l:'Ingresso',v:r=>+r.cad?.ingresso||0,f:r=>`<input data-cad="${esc(r.id)}|ingresso" value="${esc(r.cad?.ingresso||'')}" inputmode="numeric" maxlength="4" size="5" aria-label="Ano de ingresso" placeholder="AAAA">`},
    {k:'c',l:'Categoria',v:r=>r.cad?.categoria,f:r=>`<select data-cad="${esc(r.id)}|categoria" aria-label="Categoria">${CATS.map(c=>`<option ${(r.cad?.categoria||'Permanente')===c?'selected':''}>${c}</option>`).join('')}</select>`},
    {k:'s',l:'Saída',v:r=>+r.cad?.saida||0,f:r=>`<input data-cad="${esc(r.id)}|saida" value="${esc(r.cad?.saida||'')}" inputmode="numeric" maxlength="4" size="5" aria-label="Ano de saída" placeholder="—">`},
    {k:'id',l:'ID Lattes',f:r=>`<a href="https://lattes.cnpq.br/${encodeURIComponent(r.id)}" target="_blank" rel="noopener" class="mono sm">${esc(r.id)}</a>`},
    {k:'a',l:'Lattes atualizado',v:r=>lattesDays(r)??-1,f:r=>{const n=lattesDays(r);return`<span class="${n>365?'bad':n>180?'warn':''}">${fmtDate(r.lat?.atual)}</span><div class="sm mu">enviado ${esc(r.up||'—')}</div>`}},
    {k:'x',l:'',nos:1,f:r=>U.rm===r.id?`<div class="flex" style="gap:4px"><button class="btn sm bad" data-rmok="${esc(r.id)}">Confirmar remoção</button><button class="btn sm" data-rmno>Cancelar</button></div>`:`<button class="btn sm" data-rm="${esc(r.id)}">Remover</button>`}],ds)}</section>`;
  // docentes em duas linhas
  const G=build(),two=ds.filter(d=>lines(d).length>1);
  const pendOf=d=>{const m=S.atr[d.id]||{};const has=k=>m[k]!==undefined&&m[k]!=='';return{p:G.items.filter(i=>i.docs.includes(d.id)&&!has(i.k)).length,j:G.prj.filter(p=>p.all.includes(d.id)&&!has(p.k)).length,o:(d.it.ori||[]).filter(o=>!has('ori|'+o.lv+'|'+normKey(o.who))).length}};
  h+=`<section class="sec grid g2"><div class="card"><h3>Docentes em duas linhas</h3><p class="mu sm">Cada produção, projeto ou orientação de quem está em duas linhas pode ser atribuída a uma delas nas abas Produção, Projetos e Orientações. O que ficar sem atribuição conta:</p>
   <div class="flex"><label class="flex"><input type="radio" name="multi" data-multi="todas" ${S.cfg.multi!=='principal'?'checked':''}> nas duas linhas</label><label class="flex"><input type="radio" name="multi" data-multi="principal" ${S.cfg.multi==='principal'?'checked':''}> só na linha principal</label></div>
   ${two.length?`<ul>${two.map(d=>{const p=pendOf(d);return`<li>${chip(d.id)} ${lines(d).map(i=>'L'+(i+1)).join(' + ')} · sem atribuição: ${p.p} produções, ${p.j} projetos, ${p.o} orientações</li>`}).join('')}</ul>`:'<p class="mu">Nenhum docente em duas linhas.</p>'}</div>
   <div class="card"><h3>Nomes das linhas</h3>${[0,1,2].map(i=>`<div class="lname">${lineDot(i)}<input data-lname="${i}" value="${esc(lineName(i))}" aria-label="Nome da linha ${i+1}"></div>`).join('')}</div></section>`;
  // Qualis
  const nq=Object.keys(S.qualis).length;const dist={};Object.values(S.qualis).forEach(q=>dist[q]=(dist[q]||0)+1);
  h+=`<section class="sec grid g2"><div class="card"><h3>Qualis periódicos</h3><p class="mu sm">Cole a lista da Plataforma Sucupira (Qualis Periódicos): uma revista por linha, com ISSN e estrato (A1…C). Colunas extras são ignoradas; o casamento é pelo ISSN.</p>
   <p><span class="pill">${nq} ISSN carregados</span> ${QR.filter(q=>dist[q]).map(q=>`<span class="tag">${q} ${dist[q]}</span>`).join('')}</p>
   <textarea id="qtxt" placeholder="0102-0188	Revista Exemplo	A1"></textarea><p class="flex"><button class="btn pri" data-act="qualis">Importar Qualis</button>${nq?'<button class="btn sm bad" data-act="qualis-clear">Limpar Qualis</button>':''}</p></div>
   <div class="card"><h3>Símbolo do programa</h3><p class="mu sm">Imagem PNG ou JPG; é reduzida para 160 px e guardada com a configuração.</p><div class="flex"><label class="btn" for="logof">Trocar símbolo<input type="file" id="logof" accept="image/png,image/jpeg,image/webp" hidden></label>${S.cfg.logo?'<button class="btn sm" data-act="logo-clear">Voltar ao padrão</button>':''}</div>
   <h3 style="margin-top:18px">Exportações</h3><div class="exp">${[['docentes','Docentes'],['producao','Produção'],['orientacoes','Orientações'],['projetos','Projetos'],['periodicos','Periódicos'],['editores','Editores e pareceristas'],['colaboracoes','Colaborações'],['quadrienios','Comparação de quadriênios'],['destaques','Destaques'],['impacto','Impacto']].map(([k,l])=>expBtn(k,l)).join('')}</div><p class="mu sm">CSV separado por ponto e vírgula, abre direto no Excel. Refere-se ao quadriênio escolhido.</p>
   ${inDemo()?'':`<p><button class="btn sm" data-act="demo-on">Ver demonstração</button></p>`}</div></section>`;
  return h;
};
VIEWS.docentes_after=()=>{const dz=$('#drop');if(!dz)return;['dragenter','dragover'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.add('over')}));['dragleave','drop'].forEach(e=>dz.addEventListener(e,ev=>{ev.preventDefault();dz.classList.remove('over')}));dz.addEventListener('drop',ev=>importFiles([...ev.dataTransfer.files]))};

// ===== Produção =====
function prodRows(){const s=QS(U.q),f=U.p,q=normTxt(f.s);return s.items.filter(i=>(!f.t||i.t===f.t)&&(!f.y||i.y===+f.y)&&(!q||i.txt.includes(q)||normTxt(i.docs.map(id=>nm(S.docs[id])).join(' ')).includes(q))&&(f.l===''||f.l==null||itemLines(i).includes(+f.l))
  &&(!f.a||(f.a==='co'&&i.docs.length>1)||(f.a===i.cls)||(f.a==='st'&&i.st)||(f.a==='ind'&&i.cls==='ind'))).sort((a,b)=>b.y-a.y||TRANK[a.t]-TRANK[b.t]||a.ti.localeCompare(b.ti,'pt'))}
VIEWS.producao=()=>{const s=QS(U.q),f=U.p;
  return`<div class="sh"><div><h2>Produção · ${qLabel(s.a)}</h2><p>Itens únicos do programa. Para docentes em duas linhas, escolha a linha de cada item no seletor.</p></div>${expBtn('producao','Exportar CSV (com filtros)')}</div>
  <div class="filters"><label>Busca<input type="search" data-pf="s" value="${esc(f.s)}" placeholder="título, veículo, docente"></label>
  <label>Tipo<select data-pf="t"><option value="">Todos</option>${TY.map(t=>`<option value="${t}" ${f.t===t?'selected':''}>${TL[t]}</option>`).join('')}</select></label>
  <label>Linha<select data-pf="l"><option value="">Todas</option>${[0,1,2].map(i=>`<option value="${i}" ${String(f.l)===String(i)?'selected':''}>L${i+1} · ${esc(lineName(i))}</option>`).join('')}</select></label>
  <label>Autoria<select data-pf="a"><option value="">Todas</option>${[['ind','Individual'],['co','Com outro docente'],['intra','Intralinha'],['entre','Entre linhas'],['st','Com discente']].map(([k,l])=>`<option value="${k}" ${f.a===k?'selected':''}>${l}</option>`).join('')}</select></label>
  <label>Ano<select data-pf="y"><option value="">Todos</option>${range(s.a,Math.min(s.b,CY)).map(y=>`<option ${String(f.y)===String(y)?'selected':''}>${y}</option>`).join('')}</select></label>
  <button class="btn sm" data-act="pf-clear">Limpar filtros</button></div><div id="pres">${prodTable()}</div>`};
function prodTable(){const rows=prodRows();return`<p class="mu sm">${rows.length} itens${rows.length?` · ${rows.filter(r=>r.docs.length>1).length} com mais de um docente · ${rows.filter(r=>r.st).length} com discentes`:''}</p>`+tbl('tb-prod',[
  {k:'y',l:'Ano',n:1},{k:'t',l:'Tipo',f:r=>TL[r.t]+(r.sub?`<div class="sm mu">${esc(r.sub)}</div>`:''),v:r=>TRANK[r.t]},
  {k:'ti',l:'Título',c:'ti',f:r=>`${esc(r.ti)}<div class="sm mu">${esc(r.v)}${r.is?' · '+esc(r.t==='art'||r.t==='ace'?fmtIssn(r.is):r.is):''}${r.doi?` · <a href="https://doi.org/${encodeURI(r.doi)}" target="_blank" rel="noopener">DOI</a>`:''}</div>`},
  {k:'q',l:'Qualis',f:r=>qtag(r.q),v:r=>QR.indexOf(r.q)+1||99},
  {k:'d',l:'Docentes',f:r=>r.docs.map(chip).join('')+lsels(r.docs,r.k),v:r=>r.docs.length},
  {k:'c',l:'Autoria',f:r=>ctag(r.cls)+(r.st?'<span class="tag st">discente</span>':'')+(r.ex?'<span class="tag ex">externa</span>':''),v:r=>r.cls}],rows,{lim:U.lim})}

// ===== Orientações =====
VIEWS.orientacoes=()=>{const s=QS(U.q),f=U.o;
  const rows=s.ori.filter(o=>(!f.lv||o.lv===f.lv)&&(!f.st||o.st===f.st)&&(f.l===''||f.l==null||docLinesFor(S.docs[o.d],o.k).includes(+f.l))).sort((a,b)=>(a.st>b.st?1:-1)||b.y-a.y);
  const c=(st,lv)=>s.ori.filter(o=>o.st===st&&o.lv===lv&&!o.co).length;
  return`<div class="sh"><div><h2>Orientações · ${qLabel(s.a)}</h2><p>Concluídas no período e, no quadriênio atual, em andamento. O total do programa não conta coorientações, para não contar o mesmo aluno duas vezes. “PPGGEO” marca curso de Geografia na UERJ.</p></div>${expBtn('orientacoes')}</div>
  <div class="kpis">${['M','D','PD','IC','TCC','ESP'].map(lv=>kpi(c('C',lv),LV[lv]+' concluídas',c('A',lv)?c('A',lv)+' em andamento':'')).join('')}</div><br>
  <div class="filters"><label>Situação<select data-of="st"><option value="">Todas</option><option value="C" ${f.st==='C'?'selected':''}>Concluídas</option><option value="A" ${f.st==='A'?'selected':''}>Em andamento</option></select></label>
  <label>Nível<select data-of="lv"><option value="">Todos</option>${Object.entries(LV).map(([k,l])=>`<option value="${k}" ${f.lv===k?'selected':''}>${l}</option>`).join('')}</select></label>
  <label>Linha<select data-of="l"><option value="">Todas</option>${[0,1,2].map(i=>`<option value="${i}" ${String(f.l)===String(i)?'selected':''}>L${i+1} · ${esc(lineName(i))}</option>`).join('')}</select></label></div>
  ${tbl('t-ori',[{k:'st',l:'Situação',f:r=>r.st==='C'?'Concluída':'Em andamento'},{k:'lv',l:'Nível',f:r=>LV[r.lv]+(r.co?' <span class="tag">coorientação</span>':'')},{k:'who',l:'Orientando'},{k:'ti',l:'Título',c:'ti'},{k:'y',l:'Ano',n:1},
   {k:'d',l:'Orientador',f:r=>chip(r.d)+lsel(r.d,r.k),v:r=>nm(S.docs[r.d])},{k:'curso',l:'Curso',f:r=>`${esc(r.curso)}<div class="sm mu">${esc(r.inst)}</div>`},{k:'pg',l:'',f:r=>r.pg?'<span class="tag pg">PPGGEO</span>':'',v:r=>r.pg?1:0}],rows,{lim:U.lim})}`};

// ===== Projetos =====
VIEWS.projetos=()=>{const s=QS(U.q),f=U.pj;
  const rows=s.prj.filter(p=>f.l===''||f.l==null||p.docs.some(id=>docLinesFor(S.docs[id],p.k).includes(+f.l))).sort((a,b)=>b.ys-a.ys);
  return`<div class="sh"><div><h2>Projetos ativos · ${qLabel(s.a)}</h2><p>Unificados pelo título. Ativo se começou até o fim do quadriênio e terminou (ou segue em andamento) depois do início. ★ marca o coordenador.</p></div>${expBtn('projetos')}</div>
  <div class="kpis">${kpi(rows.length,'Projetos',`${rows.filter(p=>p.on).length} em andamento`,1)}${kpi(rows.filter(p=>p.fin.length).length,'Com financiamento')}${kpi(rows.filter(p=>p.docs.length>1).length,'Com mais de um docente')}${kpi(rows.filter(p=>p.cls==='entre').length,'Entre linhas')}</div><br>
  <div class="filters"><label>Linha<select data-jf="l"><option value="">Todas</option>${[0,1,2].map(i=>`<option value="${i}" ${String(f.l)===String(i)?'selected':''}>L${i+1} · ${esc(lineName(i))}</option>`).join('')}</select></label></div>
  ${tbl('t-prj',[{k:'ti',l:'Projeto',c:'ti',f:r=>`<b>${esc(r.ti)}</b>${r.ds?`<details><summary class="sm mu">descrição</summary><div class="sm">${esc(r.ds)}</div></details>`:''}`},{k:'ys',l:'Período',n:1,f:r=>`${r.ys||'?'}–${r.on?'atual':r.ye||'?'}`},{k:'nat',l:'Natureza',f:r=>esc((r.nat||'').toLowerCase())},
   {k:'fin',l:'Financiadores',f:r=>r.fin.map(esc).join('; ')||'<span class="mu">—</span>',v:r=>r.fin.length},{k:'d',l:'Docentes',f:r=>r.docs.map(id=>(r.coord.has(id)?'★':'')+chip(id)).join('')+lsels(r.docs,r.k),v:r=>r.docs.length},{k:'cls',l:'Classificação',f:r=>ctag(r.cls)}],rows,{lim:U.lim})}`};

// ===== Periódicos =====
function journals(s){const m={};s.items.filter(i=>i.t==='art').forEach(i=>{const k=normIssn(i.is)||normKey(i.v);const o=m[k]??={v:i.v,is:i.is,q:i.q,n:0,docs:new Set()};o.n++;i.docs.forEach(d=>o.docs.add(d));if(!o.q&&i.q)o.q=i.q});return Object.values(m).map(o=>({...o,docs:[...o.docs]}))}
VIEWS.periodicos=()=>{const s=QS(U.q),J=journals(s),arts=s.items.filter(i=>i.t==='art');const dist=[...QR,''].map(q=>[q,arts.filter(i=>(i.q||'')===q).length]);const mx=Math.max(1,...dist.map(d=>d[1]));
  const E=s.edl;const byR=r=>uniq(E.filter(e=>e.r===r).map(e=>normKey(e.j))).length;
  return`<div class="sh"><div><h2>Periódicos · ${qLabel(s.a)}</h2><p>Onde o programa publicou e onde os docentes atuam como editores ou pareceristas.</p></div><div class="exp">${expBtn('periodicos','CSV periódicos')}${expBtn('editores','CSV editores e pareceristas')}</div></div>
  <section class="sec grid g2"><div class="card"><h3>Artigos por estrato Qualis</h3>${Object.keys(S.qualis).length?'':'<p class="warn sm">Qualis ainda não importado (aba Docentes).</p>'}${dist.map(([q,n])=>`<div class="cov"><span>${q||'sem'}</span><span class="b"><i style="width:${n*100/mx}%;background:${q[0]==='A'?'var(--ac)':q?'var(--c0)':'var(--mu)'}"></i></span><span>${n}</span></div>`).join('')}</div>
  <div class="card"><h3>Inserção editorial</h3><div class="kpis">${kpi(byR('ED'),'Periódicos com docente no corpo editorial')}${kpi(byR('RP'),'Periódicos com docente parecerista')}${kpi(byR('RF'),'Agências / fomento com parecerista')}</div></div></section>
  <section class="sec"><h3>Onde publicamos (${J.length} periódicos, ${arts.length} artigos)</h3><br>${tbl('t-jor',[{k:'v',l:'Periódico',c:'ti'},{k:'is',l:'ISSN',f:r=>`<span class="mono sm">${esc(fmtIssn(r.is))}</span>`},{k:'q',l:'Qualis',f:r=>qtag(r.q),v:r=>QR.indexOf(r.q)+1||99},{k:'n',l:'Artigos',n:1},{k:'d',l:'Docentes',f:r=>r.docs.map(chip).join(''),v:r=>r.docs.length}],J.sort((a,b)=>b.n-a.n),{lim:200})}</section>
  <section class="sec"><h3>Editores e pareceristas</h3><br>${tbl('t-edi',[{k:'d',l:'Docente',f:r=>chip(r.d),v:r=>nm(S.docs[r.d])},{k:'r',l:'Função',f:r=>ROLE[r.r]},{k:'j',l:'Periódico ou instituição',c:'ti'},{k:'ys',l:'Período',n:1,f:r=>`${r.ys||'?'}–${r.ye||'atual'}`}],E,{lim:300})}</section>`};

// ===== Colaborações =====
function colab(s){const M=[[0,0,0],[0,0,0],[0,0,0]],pairs={};const multi=s.items.filter(i=>i.docs.length>1);
  multi.forEach(i=>{const ks=new Set();for(let x=0;x<i.docs.length;x++)for(let y=x+1;y<i.docs.length;y++){const A=i.docs[x],B=i.docs[y];
    docLinesFor(S.docs[A],i.k).forEach(la=>docLinesFor(S.docs[B],i.k).forEach(lb=>ks.add(Math.min(la,lb)+'|'+Math.max(la,lb))));
    const pk=[A,B].sort().join('|');(pairs[pk]??=[]).push(i)}
    ks.forEach(k=>{const[a,b]=k.split('|').map(Number);M[a][b]++;if(a!==b)M[b][a]++})});
  const groups={};multi.forEach(i=>{const k=[...i.docs].sort().join('|');(groups[k]??=[]).push(i)});
  return{M,pairs,multi,groups}}
VIEWS.colaboracoes=()=>{const s=QS(U.q),C=colab(s);const ds=s.act.slice().sort((a,b)=>(lines(a)[0]??9)-(lines(b)[0]??9)||nm(a).localeCompare(nm(b),'pt'));
  const share=(a,b)=>lines(S.docs[a]).some(l=>lines(S.docs[b]).includes(l));const mxp=Math.max(1,...Object.values(C.pairs).map(v=>v.length));
  const intra=C.multi.filter(i=>i.cls==='intra').length,entre=C.multi.filter(i=>i.cls==='entre').length;
  const P=Object.entries(C.pairs);const GR=Object.entries(C.groups).map(([k,v])=>({ids:k.split('|'),v,c:cls(k.split('|'))})).sort((x,y)=>y.v.length-x.v.length||y.ids.length-x.ids.length);
  return`<div class="sh"><div><h2>Colaborações · ${qLabel(s.a)}</h2><p>Produções (de qualquer tipo) com dois ou mais docentes do programa.</p></div>${expBtn('colaboracoes')}</div>
  <section class="sec grid g2"><div class="card"><h3>Linha × linha</h3><p class="mu sm">Diagonal = colaboração dentro da linha.</p><div class="tw free"><table class="matrix"><thead><tr><th></th>${[0,1,2].map(i=>`<th class="n">L${i+1}</th>`).join('')}</tr></thead><tbody>${[0,1,2].map(a=>`<tr><th class="rl">${lineDot(a)} L${a+1} ${esc(lineName(a))}</th>${[0,1,2].map(b=>`<td style="${a===b?'background:var(--s'+a+')':''}">${C.M[a][b]}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="card"><h3>Resumo</h3><div class="kpis">${kpi(C.multi.length,'Itens com 2+ docentes',`de ${s.items.length} itens`,1)}${kpi(intra,'Intralinha')}${kpi(entre,'Entre linhas')}${kpi(GR.length,'Grupos de autoria',`${P.length} pares de docentes`)}</div></div></section>
  <section class="sec"><h3>Docente × docente</h3><p class="mu sm"><span style="color:var(--g)">■</span> mesma linha · <span style="color:var(--b)">■</span> linhas diferentes. O número é a quantidade de itens em comum.</p><div class="tw"><table class="matrix"><thead><tr><th></th>${ds.map(d=>`<th title="${esc(nm(d))}">${esc(nm(d).split(' ').map(w=>w[0]).join('').slice(0,4))}</th>`).join('')}</tr></thead><tbody>${ds.map(a=>`<tr><th class="rl">${chip(a.id)}</th>${ds.map(b=>{if(a.id===b.id)return'<td class="mu">·</td>';const n=(C.pairs[[a.id,b.id].sort().join('|')]||[]).length;if(!n)return'<td></td>';const col=share(a.id,b.id)?'--g':'--b';return`<td style="background:color-mix(in srgb,var(${col}) ${15+60*n/mxp}%,transparent)">${n}</td>`}).join('')}</tr>`).join('')}</tbody></table></div></section>
  <section class="sec"><h3>Parcerias por obra</h3><p class="mu sm">Cada grupo reúne todos os docentes do programa que assinam as mesmas obras.</p>${GR.slice(0,200).map(g=>`<details class="hl"><summary>${g.ids.map(chip).join('')} <span class="pill">${g.v.length} ${g.v.length>1?'itens':'item'}</span> ${ctag(g.c)}</summary><ul class="sm">${g.v.map(i=>`<li>${i.y} · ${TL[i.t]} · ${esc(i.ti)}</li>`).join('')}</ul></details>`).join('')||'<p class="mu">Nenhuma colaboração no período.</p>'}</section>`};
