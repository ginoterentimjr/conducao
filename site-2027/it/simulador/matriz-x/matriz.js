(()=>{'use strict';
const M=MOTOR,B=M.D,nf=M.nf,NS='http://www.w3.org/2000/svg',$=s=>document.querySelector(s);
const el=(t,a={},p)=>{const e=document.createElementNS(NS,t);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const h=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const T=B.T,TX=TEXTO,PAL=['#FF7D3D','#C39BE8','#3FBFAE','#9CCB6B','#7FA9E6','#F2C14E','#E98AA8','#8FD3E8'];
const COR={f:'#FFB52E',o:'#4CC9F0'},NOME={f:'Forte',o:'Moderato'},TOM=Object.fromEntries(B.obj.map((o,k)=>[o.id,o.cor||PAL[k%PAL.length]]));
const REG={S:T.rot.objetivo,O:T.rot.meta,N:T.rot.iniciativa,L:T.rot.indicador,A:T.rot.area},PAPEL={A:'Approva',R:'Responsabile dell’esecuzione',C:'Consultata'};
const COL=Object.fromEntries(B.met.map(m=>[m.id,m.cc||m.c]));
const RW=600,RH=45,CW=61,CH=292,SH=46,PAD=22,AW=54;
let N,E,Q,BOX,X0,X1,Y0,Y1,svg=$('#rede'),world,view={x:0,y:0,k:1},sel=null,mode='',anim=0,P,passoK=-1,extra;
const mc=document.createElement('canvas').getContext('2d');
function wrap(t,max,size,w=500){mc.font=`${w} ${size}px Poppins, sans-serif`;const out=[];let l='';for(const p of t.split(' ')){const n=l?l+' '+p:p;if(mc.measureText(n).width>max&&l){out.push(l);l=p}else l=n}out.push(l);return out}
const obj1=m=>Object.entries(m.o).sort((a,b)=>b[1]-a[1])[0][0],met=id=>B.met.find(m=>m.id===id),lig=v=>v===3?'f':'o';
const cx=n=>n.x+n.w/2,cy=n=>n.y+n.h/2,by=r=>Object.values(N).filter(n=>n.r===r);

function monta(m){P=M.mede(m);N={};E=[];svg.replaceChildren();sel=null;const I=M.lista(m),no=(id,r,t,g,d)=>{N[id]={id,r,t,g,d,up:[],dn:[]}};
  B.obj.forEach(o=>no(o.id,'S',o.t,TOM[o.id],o));B.met.forEach(q=>{no(q.id,'O',q.t,TOM[obj1(q)],q);N[q.id].s=COL[q.id]});
  I.forEach(i=>no(i.id,'N',i.t,TOM[obj1(met(Object.entries(i.m).sort((a,b)=>b[1]-a[1]||met(b[0]).peso-met(a[0]).peso)[0][0]))],i));
  B.ind.forEach(k=>no(k.id,'L',k.t,TOM[obj1(met(k.m))],k));B.areas.forEach((a,k)=>no('A'+k,'A',a,'#C9A24D',{k}));
  const elo=(a,b,v,c)=>{const e={a,b,t:lig(v),c};E.push(e);N[a].up.push(e);N[b].dn.push(e)};
  I.forEach(i=>{Object.entries(i.m).forEach(([g,v])=>elo(i.id,g,v,'NO'));Object.entries(i.k).forEach(([k,v])=>elo(k,i.id,v,'NE'))});
  B.met.forEach(q=>Object.entries(q.o).forEach(([o,v])=>elo(q.id,o,v,'SO')));B.ind.forEach(k=>Object.entries(met(k.m).o).forEach(([o,v])=>elo(k.id,o,v,'SE')));
  const W=by('O'),Nn=by('N'),L=by('L'),S=by('S'),A=by('A');
  X0=W.length*CW+PAD;X1=X0+RW;Y0=Nn.length*RH+PAD;Y1=Y0+CH;const yS=Y1+PAD,xA=X1+PAD+L.length*CW+20,TW=xA+A.length*AW,TH=yS+S.length*SH;BOX=[0,0,TW,TH];
  Nn.forEach((n,i)=>Object.assign(n,{x:X0,y:i*RH,w:RW,h:RH-6}));S.forEach((n,i)=>Object.assign(n,{x:X0,y:yS+i*SH,w:RW,h:SH-7}));
  W.forEach((n,i)=>Object.assign(n,{x:i*CW,y:Y0,w:CW-6,h:CH,v:1}));L.forEach((n,i)=>Object.assign(n,{x:X1+PAD+i*CW,y:Y0,w:CW-6,h:CH,v:1}));A.forEach((n,i)=>Object.assign(n,{x:xA+i*AW,y:Y0,w:AW-6,h:CH,v:1}));
  world=el('g',{},svg);const g0=el('g',{class:'trilhos'},world);
  Nn.forEach(n=>el('path',{d:`M0 ${cy(n)}H${X0}M${X1} ${cy(n)}H${TW}`},g0));W.forEach(n=>el('path',{d:`M${cx(n)} 0V${Y0}M${cx(n)} ${Y1}V${TH}`},g0));L.forEach(n=>el('path',{d:`M${cx(n)} 0V${Y0}M${cx(n)} ${Y1}V${TH}`},g0));A.forEach(n=>el('path',{d:`M${cx(n)} 0V${Y0}`},g0));S.forEach(n=>el('path',{d:`M0 ${cy(n)}H${X0}M${X1} ${cy(n)}H${xA-20}`},g0));
  const c=el('g',{class:'nucleo'},world),mx=X0+RW/2,my=Y0+CH/2,d=`M${X0+12} ${Y0+12}L${X1-12} ${Y1-12}M${X1-12} ${Y0+12}L${X0+12} ${Y1-12}`;
  el('rect',{x:X0,y:Y0,width:RW,height:CH,rx:16,class:'caixa'},c);el('path',{d,class:'xis'},c);el('path',{d,class:'xis pulso'},c);[66,51].forEach((r,i)=>el('circle',{cx:mx,cy:my,r,class:'anel a'+i},c));
  const tx=(x,y,t,cl)=>{el('text',{x,y,class:cl,'text-anchor':'middle'},c).textContent=t};tx(mx,my+1,T.h.curto,'sig');if(T.h.longo&&T.h.longo!==T.h.curto)tx(mx,my+23,'al '+T.h.longo,'sig2');
  [[mx,Y0+36,T.rot.iniciativas,`${Nn.length} nel portafoglio`],[mx,Y1-42,T.rot.objetivos,`${S.length} nel ciclo`],[X0+104,my-6,T.rot.metas,`${W.length} traguardi, ${TX.F.pesos} punti`],[X1-104,my-6,T.rot.indicadores,`${L.length} misure`]].forEach(r=>{tx(r[0],r[1],r[2],'pt');tx(r[0],r[1]+25,r[3],'pt2')});
  const wires=el('g',{},world),jn=el('g',{},world);
  E.forEach(e=>{const a=N[e.a],b=N[e.b];
    if(e.c==='NO')e.d=`M${a.x} ${cy(a)}H${cx(b)}V${b.y}`,e.j=[cx(b),cy(a)];else if(e.c==='NE')e.d=`M${cx(a)} ${a.y}V${cy(b)}H${b.x+b.w}`,e.j=[cx(a),cy(b)];
    else if(e.c==='SO')e.d=`M${cx(a)} ${a.y+a.h}V${cy(b)}H${b.x}`,e.j=[cx(a),cy(b)];else e.d=`M${cx(a)} ${a.y+a.h}V${cy(b)}H${b.x+b.w}`,e.j=[cx(a),cy(b)];
    const g=e.g=el('g',{class:'elo '+e.t,style:`--c:${COR[e.t]}`},wires);['halo','fio','corrente'].forEach(k=>el('path',{d:e.d,class:k,pathLength:100},g));
    e.jg=el('g',{class:'jun '+e.t,style:`--c:${COR[e.t]}`},jn);el('circle',{cx:e.j[0],cy:e.j[1],r:18,class:'jh'},e.jg);el('circle',{cx:e.j[0],cy:e.j[1],r:e.t==='f'?9:8,class:'jp'},e.jg)});
  Q=[];Nn.forEach(n=>[...n.d.raci].forEach((p,k)=>{if(p==='-')return;const a=N['A'+k],g=el('g',{class:'raci'},jn);el('circle',{cx:cx(a),cy:cy(n),r:15,class:p},g);el('text',{x:cx(a),y:cy(n)+6,class:'t'+p},g).textContent=p;Q.push({n:n.id,a:a.id,p,g})}));
  extra=el('g',{},world);const gn=el('g',{},world);
  Object.values(N).forEach(n=>{const g=n.el=el('g',{class:'no',tabindex:0,role:'button','aria-label':`${REG[n.r]}: ${n.t}`,style:`--g:${n.g}`,transform:`translate(${n.x} ${n.y})`},gn);
    el('rect',{width:n.w,height:n.h,rx:9,class:'nh'},g);el('rect',{width:n.w,height:n.h,rx:9,class:'nb'},g);el('rect',n.v?{x:0,y:0,width:n.w,height:6,rx:3,class:'ng'}:{width:7,height:n.h,rx:3,class:'ng'},g);
    const fw=n.r==='S'?700:500,mxw=(n.v?n.h:n.w)-32,un=mc;const tt=n.s||n.t;let fs=n.v?21:24,ln=wrap(tt,mxw,fs,fw);while((n.v?ln.length>2:ln.length>1)&&fs>16){fs-=.5;ln=wrap(tt,mxw,fs,fw)}
    const lh=fs*1.14,t=el('text',{class:'nt','font-size':fs,'font-weight':fw},g),mid=n.v?n.w/2+2:n.h/2,st=mid-(ln.length-1)*lh/2+fs*.35;if(n.v)t.setAttribute('transform',`translate(0 ${n.h}) rotate(-90)`);ln.forEach((s,i)=>{el('tspan',{x:n.v?16:20,y:st+i*lh},t).textContent=s});
    g.addEventListener('pointerenter',ev=>{if(ev.pointerType!=='mouse')return;const q=$('#dica');q.textContent=n.t;q.style.borderColor=n.g;q.hidden=false;const b=g.getBoundingClientRect();q.style.left=Math.max(12,Math.min(innerWidth-q.offsetWidth-12,b.left+b.width/2-q.offsetWidth/2))+'px';const up=b.top-q.offsetHeight-10;q.style.top=(up>70?up:b.bottom+10)+'px'});g.addEventListener('pointerleave',()=>{$('#dica').hidden=true});
    g.addEventListener('click',ev=>{ev.stopPropagation();if(!moved){passoK=-1;pick(sel===n.id?null:n.id)}});g.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();passoK=-1;pick(n.id)}})});
  document.querySelectorAll('#pf button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.p===m));
  const cust=$('#pf .cust');if(cust){const pad=[B.ref.A,B.ref.B,B.ref.C].includes(m);cust.hidden=pad&&!cust.dataset.fixo;if(!pad){cust.dataset.p=m;cust.dataset.fixo=1;cust.hidden=false;cust.setAttribute('aria-pressed',true)}}
  history.replaceState(null,'',m===B.ref.A?location.pathname:'?p='+m)}

function cadeia(id){const ns=new Map([[id,0]]),es=new Map(),go=(k,nx)=>{let q=[id];while(q.length){const c=q.shift();N[c][k].forEach(e=>{const o=e[nx],d=ns.get(c);es.set(e,d);if(!ns.has(o)){ns.set(o,d+1);q.push(o)}})}};go('up','b');go('dn','a');return{ns,es}}
let vivos=new Set();
function pinta(ns,es,papeis){vivos=new Set(ns.keys());svg.classList.add('foco');
  Object.values(N).forEach(n=>{const on=ns.has(n.id);n.el.classList.remove('on','alvo','falta','tenue');n.el.style.setProperty('--d',(on?ns.get(n.id)*.5:0)+'s');const l=[...n.up,...n.dn].filter(e=>es.has(e));n.el.style.setProperty('--c',l.some(e=>e.t==='f')?COR.f:l.length?COR.o:'#fff');if(on){void n.el.getBoundingClientRect();n.el.classList.add('on')}});
  E.forEach(e=>{const on=es.has(e);[e.g,e.jg].forEach(g=>{g.classList.remove('on','rev');g.style.setProperty('--d',(on?es.get(e)*.5:0)+'s')});if(on){const rev=(ns.get(e.a)??0)>(ns.get(e.b)??0);void e.g.getBoundingClientRect();e.g.classList.add('on');if(rev)e.g.classList.add('rev');e.jg.classList.add('on')}});
  Q.forEach(q=>{const on=papeis&&papeis(q);q.g.classList.toggle('on',!!on);if(on)N[q.a].el.classList.add('on')})}
function apaga(){svg.classList.remove('foco');Object.values(N).forEach(n=>n.el.classList.remove('on','alvo','falta','tenue'));E.forEach(e=>{e.g.classList.remove('on','rev');e.jg.classList.remove('on')});Q.forEach(q=>q.g.classList.remove('on'));extra.replaceChildren()}
const so=(f,ef)=>{const ns=new Map(),es=new Map();Object.values(N).filter(f).forEach(n=>ns.set(n.id,0));E.forEach(e=>{if(ns.has(e.a)&&ns.has(e.b)&&(!ef||ef(e)))es.set(e,0)});return[ns,es]};
function area(){let a=1e9,b=1e9,c=-1e9,d=-1e9;vivos.forEach(i=>{const n=N[i];if(!n)return;a=Math.min(a,n.x);b=Math.min(b,n.y);c=Math.max(c,n.x+n.w);d=Math.max(d,n.y+n.h)});return a>1e8?BOX:[a-24,b-24,c-a+48,d-b+48]}
function marca(){document.querySelectorAll('#modos button').forEach(b=>b.setAttribute('aria-pressed',!sel&&passoK<0&&b.dataset.m===mode||passoK>=0&&b.dataset.m==='tour'))}
const lac=()=>B.met.map((m,k)=>({id:m.id,z:!(P.l>>k&1),t:!(P.f>>k&1)&&!!(P.l>>k&1)}));
function abertas(){const L=lac(),ns=new Map();L.filter(l=>l.z||l.t).forEach(l=>{ns.set(l.id,0);Object.keys(met(l.id).o).forEach(o=>ns.set(o,1));B.ind.filter(k=>k.m===l.id).forEach(k=>ns.set(k.id,1));N[l.id].dn.forEach(e=>ns.set(e.a,1))});const es=new Map();E.forEach(e=>{if(L.some(l=>(l.z||l.t)&&(e.b===l.id||e.a===l.id)))es.set(e,0)});pinta(ns,es);
  L.filter(l=>l.z).forEach(l=>{const n=N[l.id];n.el.classList.add('falta');el('path',{d:`M${cx(n)} ${Y0}V6`,class:'quebra'},extra);B.ind.filter(k=>k.m===l.id).forEach(k=>{const q=N[k.id];q.el.classList.add('falta');el('path',{d:`M${cx(q)} ${Y0}V6`,class:'quebra'},extra)})});L.filter(l=>l.t).forEach(l=>N[l.id].el.classList.add('tenue'));return L}
function setMode(m){mode=m;sel=null;passoK=-1;marca();$('#painel').classList.remove('ab');apaga();
  if(m==='tudo'){pinta(...so(()=>1),()=>1);resumo('Rete completa',`${E.length} legami tra obiettivi, traguardi, iniziative e indicatori: ${E.filter(e=>e.t==='f').length} forti e ${E.filter(e=>e.t==='o').length} moderati.`)}
  else if(m==='resp'){pinta(...so(n=>n.r==='N'||n.r==='A'),()=>1);resumo('Chi approva, chi è responsabile','Ogni iniziativa ha un solo approvatore e un solo responsabile dell’esecuzione. Fai clic su un’area per vedere le sue iniziative.',by('A').map(a=>a.id),by('A').map(a=>{const c=p=>Q.filter(q=>q.a===a.id&&q.p===p).length;return[['A','Approva'],['R','Responsabile di'],['C','Consultata in']].filter(([p])=>c(p)).map(([p,t])=>`${t} ${c(p)}`).join(' · ')||'Senza ruolo in questo portafoglio'}))}
  else if(m==='aberto'){const L=abertas(),z=L.filter(l=>l.z||l.t);if(z.length)resumo('Traguardi da rafforzare','La linea rossa indica un traguardo senza iniziativa nel portafoglio. Il contorno giallo tratteggiato indica solo un legame moderato.',z.map(l=>l.id),z.map(l=>l.z?'Senza iniziativa nel portafoglio':'Solo legame moderato'));else{pinta(...so(()=>1));resumo('Tutti i traguardi hanno un’iniziativa','In questo portafoglio, ogni traguardo può contare su almeno un’iniziativa con legame forte. Cambia portafoglio, in alto nella pagina, e confronta.')}}
  fit(BOX)}
function item(id,cor,nota){const n=N[id],b=h('button','item');b.style.setProperty('--c',cor);b.append(h('span','it',n.t),h('span','ic',nota));b.onclick=()=>{passoK=-1;pick(id)};return b}
const abre=()=>{$('#corpo').scrollTop=0;$('#painel').classList.add('ab')};
function placar(L){const p=h('div','placar');L.forEach(([v,t])=>{const q=h('div');q.append(h('b','',v),h('span','',t));p.append(q)});return p}
function resumo(t,x,ids,notas){const c=$('#corpo');c.replaceChildren(h('h2','',t),h('p','',x));c.append(placar(T.paginas.fronteira?[[nf(P.v),'punti di valore'],[nf(P.r),'punti di rischio'],['R$ '+nf(P.c,1),'milioni']]:[[nf(B.ini.filter((i,k)=>P.m>>k&1).reduce((a,i)=>a+i.v,0)),'punti di valore'],[M.lista(P.m).length,'iniziative']]));if(ids){c.append(h('h3','','Dettaglio'));const s=h('div','lista');ids.forEach((i,k)=>s.append(item(i,N[i].g,notas[k])));c.append(s)}abre()}
const FASE=n=>n<=3?'Esplorazione: sperimentare in cicli brevi':n<=6?'Consegna: sviluppare per incrementi':'Escala: planejar, padronizar e otimizar';
function pick(id){if(!id){setMode('');return}extra.replaceChildren();
  sel=id;mode='';marca();const n=N[id],c=$('#corpo');c.replaceChildren(h('div','kick',REG[n.r]),h('h2','',n.t));
  const sec=(t,l)=>{if(!l.length)return;c.append(h('h3','',t));const s=h('div','lista');l.forEach(([i,cor,nt])=>s.append(item(i,cor,nt)));c.append(s)},de=(L,k)=>L.map(e=>[e[k],COR[e.t],'Legame '+NOME[e.t].toLowerCase()]);
  if(n.r==='A'){const qs=Q.filter(q=>q.a===id);pinta(new Map([[id,0],...qs.map(q=>[q.n,1])]),new Map(),q=>q.a===id);n.el.classList.add('alvo');['A','R','C'].forEach(p=>sec(PAPEL[p],qs.filter(q=>q.p===p).map(q=>[q.n,p==='A'?'#FFB52E':p==='R'?'#7FC98B':'#C9B8AA','Valore '+N[q.n].d.v+' punti'])));abre();fit(area());return}
  const{ns,es}=cadeia(id);pinta(ns,es,q=>n.r==='N'?q.n===id:ns.has(q.n));n.el.classList.add('alvo');const d=n.d;
  if(n.r==='N'){c.append(placar([[d.v,'punti di valore'],...(T.paginas.fronteira?[['R$ '+nf(d.custo,1),'milioni']]:[]),...(d.pmrl?[[d.pmrl,'livello PMRL']]:[])]));if(d.pmrl)c.append(h('h3','','Modalità di gestione'),h('p','',FASE(d.pmrl)+'.'));const l=h('dl');['A','R','C'].forEach(p=>{const a=[...d.raci].map((q,k)=>q===p?B.areas[k]:0).filter(Boolean);if(a.length)l.append(h('dt','',p==='A'?'Approva':p==='R'?'Responsabile':'Consultate'),h('dd','',a.join(', ')))});c.append(l)}
  if(n.r==='O'){const k=B.met.indexOf(d);c.append(placar([[d.peso,'punti di peso'],[n.dn.filter(e=>e.c==='NO').length,'iniciativas']]));if(!(P.l>>k&1)){n.el.classList.add('falta');c.append(h('p','','Nessuna iniziativa di questo portafoglio contribuisce al traguardo.'))}}
  if(n.r==='S'&&d.macro)c.append(h('h3','',T.rot.macro),h('p','',d.macro));
  if(n.r==='L')c.append(placar([[d.de==='in rilevazione'?'–':d.de,d.de==='in rilevazione'?'valore iniziale in rilevazione':'valore iniziale'],[d.para,T.rot.meta.toLowerCase()]]));
  if(n.r==='N'){sec('Contribuisce ai traguardi',de(n.up,'b'));sec('Misurato da',de(n.dn,'a'))}
  else if(n.r==='O'){sec('Contribuisce agli obiettivi',de(n.up,'b'));sec('Iniziative che sostengono il traguardo',de(n.dn,'a'));sec('Indicatori del traguardo',B.ind.filter(k=>k.m===id).map(k=>[k.id,n.g,`Da ${k.de} a ${k.para}`.replace('Da in rilevazione a','Traguardo:')]))}
  else if(n.r==='S'){sec(T.rot.metas,de(n.dn.filter(e=>e.c==='SO'),'a'))}
  else{sec('Misura il traguardo',[[d.m,N[d.m].g,T.rot.meta]]);sec('Iniziative che muovono l’indicatore',de(n.up.filter(e=>e.c==='NE'),'b'))}
  abre();fit(area())}

// percurso guiado
const canto=(a,b)=>n=>n.r===a||n.r===b,ef=c=>e=>e.c===c;
const CAD=T.cadeia,FIG={1:1,2:1};
const CF={objetivos:()=>pinta(...so(n=>n.r==='S')),metas:()=>pinta(...so(canto('O','S'),ef('SO'))),iniciativas:()=>pinta(...so(canto('N','O'),ef('NO'))),
  indicadores:()=>pinta(...so(n=>n.r==='N'||n.r==='L'||n.r==='S',e=>e.c==='NE'||e.c==='SE')),responsaveis:()=>pinta(...so(n=>n.r==='N'||n.r==='A'),()=>1),
  cadeia:()=>{const{ns,es}=cadeia(CAD.i);pinta(ns,es,q=>q.n===CAD.i);N[CAD.i].el.classList.add('alvo')},lacuna:()=>{abertas()},analise:()=>pinta(...so(()=>1),()=>1)};
const PS=T.pm.filter(q=>q.k!=='lacuna'||T.lacuna).map(q=>[TX.fmt(q.t),TX.fmt(q.p),CF[q.k],q.k==='lacuna'?T.lacuna:undefined,q.k]);
function passo(k){if(k<0){passoK=-1;if(P.m!==B.ref.A)monta(B.ref.A);setMode('');return}
  const[t,x,f,p]=PS[k],m=B.ref[p||'A'];if(P.m!==m)monta(m);passoK=k;sel=null;mode='tour';marca();apaga();f();const u=k===PS.length-1,c=$('#corpo');
  c.replaceChildren(h('div','kick',`Passo ${k+1} di ${PS.length}`),h('h2','',t),h('p','',x));
  if(PS[k][4]==='metas'||PS[k][4]==='iniciativas'){const q=h('div','fig');q.innerHTML='<svg viewBox="0 0 320 62"><g font-family="Poppins" font-size="15" fill="#F8EDE4"><circle cx="14" cy="16" r="9" fill="#FFB52E"/><text x="34" y="21">Legame forte: vale 3</text><circle cx="14" cy="46" r="8" fill="none" stroke="#4CC9F0" stroke-width="3"/><text x="34" y="51">Legame moderato: vale 1</text></g></svg>';c.append(q)}
  if(PS[k][4]==='cadeia'){const s=h('div','lista'),kk=B.ind.find(q=>q.id===CAD.k);[[CAD.i,T.rot.iniciativa],[CAD.m,T.rot.meta+' · legame forte'],[CAD.k,T.rot.indicador+(kk&&kk.de!=='in rilevazione'?` · da ${kk.de} a ${kk.para}`:'')],[CAD.o,T.rot.objetivo+' · legame forte']].forEach(([i,z])=>s.append(item(i,COR.f,z)));c.append(s)}
  const na=h('div','na'),pt=h('div','pts');PS.forEach((q,i)=>pt.append(h('i',i<=k?'a':'')));na.append(pt);const b=(t,c,fn)=>{const q=h('button',c,t);q.onclick=fn;na.append(q);return q};b(u?'Esplora la matrice':'Avanti','bt',()=>passo(u?-1:k+1));if(k)b('Indietro','v',()=>passo(k-1));if(!u)b('Chiudi','v',()=>passo(-1));c.append(na);abre();fit(u?BOX:area())}

function aplica(){world.setAttribute('transform',`translate(${view.x} ${view.y}) scale(${view.k})`)}
function vai(x,y,k,now){$('#dica').hidden=true;cancelAnimationFrame(anim);if(now||matchMedia('(prefers-reduced-motion:reduce)').matches){view={x,y,k};aplica();return}const s={...view},t0=performance.now();(function f(t){const u=Math.max(0,Math.min(1,(t-t0)/850)),e=1-Math.pow(1-u,4);view={x:s.x+(x-s.x)*e,y:s.y+(y-s.y)*e,k:s.k+(k-s.k)*e};aplica();if(u<1)anim=requestAnimationFrame(f)})(t0)}
function fit([x,y,w,hh],now){const r=svg.getBoundingClientRect(),ab=$('#painel').classList.contains('ab'),lg=innerWidth>900,dx=ab&&lg?400:0,dy=ab&&!lg?r.height*.5:0,m=lg?22:8,pe=lg?52:0,vw=r.width-dx-2*m,vh=r.height-dy-m-pe-(lg?0:40),k=Math.min(vw/w,vh/hh,1.5);vai(m+(vw-w*k)/2-x*k,(lg?6:42)+(vh-hh*k)/2-y*k,k,now)}
function zoom(f,px,py,now){const r=svg.getBoundingClientRect();px??=r.width/2;py??=r.height/2;const k=Math.max(.12,Math.min(5,view.k*f)),q=k/view.k;vai(px-(px-view.x)*q,py-(py-view.y)*q,k,now)}
let moved=false;
function gestos(){const ps=new Map();let ini=null;
  svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoom(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX-r.left,e.clientY-r.top,true)},{passive:false});
  svg.addEventListener('pointerdown',e=>{cancelAnimationFrame(anim);if(!ps.size)moved=false;ps.set(e.pointerId,[e.clientX,e.clientY]);ini=[e.clientX,e.clientY]});
  addEventListener('pointermove',e=>{if(!ps.has(e.pointerId))return;const a=ps.get(e.pointerId),o=[...ps.entries()].find(([i])=>i!==e.pointerId);if(!moved&&ps.size===1&&Math.hypot(e.clientX-ini[0],e.clientY-ini[1])<6)return;moved=true;if(o){const r=svg.getBoundingClientRect(),b=o[1],d0=Math.hypot(a[0]-b[0],a[1]-b[1]),d1=Math.hypot(e.clientX-b[0],e.clientY-b[1]);zoom(d1/(d0||1),(e.clientX+b[0])/2-r.left,(e.clientY+b[1])/2-r.top,true)}else{view.x+=e.clientX-a[0];view.y+=e.clientY-a[1];aplica()}ps.set(e.pointerId,[e.clientX,e.clientY])});
  ['pointerup','pointercancel'].forEach(t=>addEventListener(t,e=>{ps.delete(e.pointerId);setTimeout(()=>{if(!ps.size)moved=false},0)}))}
function comeca(){$('h1.oc').textContent=`Matrice X · ${T.cliente}`;if(!T.paginas.fronteira){document.querySelectorAll('a[href*="fronteira"]').forEach(a=>a.remove());$('#pf').hidden=true}if(!T.paginas.inicio)document.querySelectorAll('.nav a[href="../index.html"]').forEach(a=>a.remove());
  [['tour',`Percorri in ${TX.ext(PS.length)} passi`],['','Panoramica'],['tudo','Tutti i legami'],['resp','Responsabili'],['aberto','Traguardi senza iniziativa']].forEach(([m,t])=>{const b=h('button','',t);b.dataset.m=m;b.onclick=()=>m==='tour'?passo(0):setMode(m);$('#modos').append(b)});
  [[B.ref.A,T.rot.portA],[B.ref.C,'Valore massimo'],[B.ref.B,'Ordine di valore'],[0,'La tua scelta','cust']].filter((q,k)=>!k||q[0]!==B.ref.A||k===3).forEach(([m,t,c])=>{const b=h('button',c||'',t);b.dataset.p=m;if(c)b.hidden=true;b.onclick=()=>{const q=+b.dataset.p,md=passoK>=0?'':mode;monta(q);setMode(md)};$('#pf').append(b)});
  $('#mais').onclick=()=>zoom(1.35);$('#menos').onclick=()=>zoom(1/1.35);$('#fit').onclick=()=>fit(BOX);$('#fecha').onclick=()=>passoK>=0?passo(-1):setMode('');svg.addEventListener('click',()=>{if(!moved&&passoK<0)setMode('')});
  addEventListener('keydown',e=>{if(passoK>=0){if(e.key==='ArrowRight'&&passoK<PS.length-1)return passo(passoK+1);if(e.key==='ArrowLeft'&&passoK)return passo(passoK-1);if(e.key==='Escape')return passo(-1)}if(e.key==='Escape')setMode('');if(e.key==='+'||e.key==='=')zoom(1.35);if(e.key==='-')zoom(1/1.35);if(e.key==='0')fit(BOX)});
  gestos();addEventListener('resize',()=>fit(sel?area():BOX,true));
  const u=new URLSearchParams(location.search),p=+u.get('p');monta(p>0&&p<1<<M.n&&M.viavel(p)?p:B.ref.A);if(u.get('tour'))passo(0);else setMode('');fit(BOX,true)}
Promise.race([Promise.all(['500 16px Poppins','700 16px Poppins'].map(f=>document.fonts.load(f))),new Promise(r=>setTimeout(r,1500))]).then(comeca);
window.__m={passo,pick:i=>pick(i),setMode,monta}})();
