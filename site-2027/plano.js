/* Do OKR ao portfólio: mesmos dados e mesmo motor da simulação completa. E o campo de força da página de mudança. */
(()=>{'use strict';const D=document,$=(s,e=D)=>e.querySelector(s),$$=(s,e=D)=>[...e.querySelectorAll(s)],calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(t,c,h)=>{const n=D.createElement(t);if(c)n.className=c;if(h!=null)n.innerHTML=h;return n};
/* textos em português; cada idioma troca o que precisa em window.GT_T.plano */
const n0=['nenhuma','uma','duas','três','quatro','cinco','seis','sete','oito','nove','dez','onze','doze','treze','quatorze'],E=(k,s,p)=>`${n0[k]} ${k>1?p:s}`;
const T=Object.assign({loc:'pt-BR',e:' e ',v:', ',min:t=>/^.[A-Z]/.test(t)?t:t[0].toLowerCase()+t.slice(1),fase:[['Exploração','PMRL 1 a 3','Protótipos e ciclos curtos, para confirmar o problema e a solução.'],['Entrega','PMRL 4 a 6','Entregas frequentes, com ajuste a cada retorno de quem usa.'],['Escala','PMRL 7 a 9','Plano detalhado, padrão e medição de eficiência.']],
semb:'linha de base em apuração',mi:x=>`R$ ${x} mi`,milh:x=>`R$ ${x} milhões`,pt:'pontos',mil:'R$ milhões',de:n=>`de ${n}`,
geral:(o,f,k,v,q)=>`Com ${o}, ${f?'a fronteira eficiente escolhe':'a lista por ordem de valor escolhe'} <b>${E(k,'iniciativa','iniciativas')}</b>, com ${v} pontos de valor e risco ${q}.`,
sem:(l,k)=>` ${k>1?'Ficam':'Fica'} sem iniciativa: <b>${l}</b>.`,todas:' Todas as metas têm ao menos uma iniciativa.',falta:' Neste orçamento, nenhuma combinação atende todas as metas com ligação forte. Aumente o orçamento para ver a diferença.',compara:(v,q)=>` A fronteira chega a ${v} pontos com risco ${q}, no mesmo orçamento.`,
obj:(t,m,i)=>`<b>${t}</b> depende de ${E(m,'meta','metas')} e de ${E(i,'iniciativa','iniciativas')} do portfólio.`,
meta:(t,l,k,r)=>`<b>${t}.</b> ${k>1?'Sustentam':'Sustenta'} esta meta: ${l}.${r?` Mais ${n0[r]} contribu${r>1?'em':'i'} de forma moderada.`:''}`,metan:t=>`<b>${t}.</b> Nenhuma iniciativa deste portfólio sustenta a meta. Exija ligação forte em todas as metas ou aumente o orçamento.`,
ini:(t,n,f,d,fora)=>`<b>${t}</b> está no nível ${n} do PMRL, em ${f}: ${d}${fora?' Neste cenário, ela está fora do portfólio.':''}`,
fas:(f,n,d,k)=>`<b>${f}, ${n}.</b> ${d} ${k?`Neste portfólio: ${E(k,'iniciativa','iniciativas')}.`:'Nenhuma iniciativa deste portfólio está nesta fase.'}`,
fav:'a favor',con:'contra',eq:'em equilíbrio',som:'forças somadas',maior:(r,a)=>`Maior restrição: <b>${r}</b>. ${a}`,baixa:'As restrições estão baixas: a mudança tem espaço para avançar.',menos:'O saldo melhora e a tensão diminui.',mais:'O saldo melhora, e a tensão na equipe aumenta.',lim:'A pressão chegou ao limite desta escala.'},(window.GT_T||{}).plano||{});
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(T.v)+T.e+a[a.length-1];
const raiz=$('[data-plano]');if(raiz&&window.MOTOR)monta(raiz);
function monta(R){const M=window.MOTOR,X=M.D,nf=(x,d=0)=>x.toLocaleString(T.loc,{minimumFractionDigits:d,maximumFractionDigits:d}),COR=['#FF8A4C','#F0B94A','#62B9BE','#C58FB6','#94BF82'];
 const FASE=['#C58FB6','#62B9BE','#F0B94A'].map((c,k)=>({id:'P'+(k+1),c,t:T.fase[k][0],n:T.fase[k][1],d:T.fase[k][2]}));
 const fase=i=>FASE[i.pmrl<4?0:i.pmrl<7?1:2],cor={};X.obj.forEach((o,k)=>cor[o.id]=COR[k%5]);const oPr=m=>Object.keys(m.o).sort((a,b)=>m.o[b]-m.o[a])[0];X.met.forEach(m=>cor[m.id]=cor[oPr(m)]);const mPr=i=>Object.keys(i.m).sort((a,b)=>i.m[b]-i.m[a])[0];X.ini.forEach(i=>cor[i.id]=cor[mPr(i)]);FASE.forEach(f=>cor[f.id]=f.c);
 const nos={},cols={o:$('.o ul',R),k:$('.k ul',R),i:$('.i ul',R),p:$('.p ul',R)};
 const no=(id,col,h)=>{const li=el('li'),b=el('button','no',h);b.type='button';b.style.setProperty('--c',cor[id]);b.dataset.id=id;b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>{sel=sel===id?null:id;pinta()});li.append(b);cols[col].append(li);nos[id]=b};
 X.obj.forEach(o=>no(o.id,'o',`<span>${o.t}</span>`));X.met.forEach(m=>{const k=X.ind.find(q=>q.m===m.id);no(m.id,'k',`<span>${m.c}</span><small>${k&&/\d/.test(k.de)?`${k.de} → ${k.para}`:T.semb}</small><i class="st"></i>`)});
 X.ini.forEach(i=>no(i.id,'i',`<span>${i.t}</span><small>${T.mi(nf(i.custo,1))}</small>`));FASE.forEach(f=>no(f.id,'p',`<span>${f.t}</span><small>${f.n}</small><em></em>`));
 const LIG=[];X.met.forEach(m=>Object.entries(m.o).forEach(([o,f])=>LIG.push({a:o,b:m.id,f,c:cor[o]})));X.ini.forEach(i=>{Object.entries(i.m).forEach(([m,f])=>LIG.push({a:m,b:i.id,f,c:cor[m],ini:i.id}));LIG.push({a:i.id,b:fase(i).id,f:3,c:fase(i).c,ini:i.id})});
 const svg=$('.pln-g svg',R),NS='http://www.w3.org/2000/svg';LIG.forEach(l=>{l.p=D.createElementNS(NS,'path');l.p.setAttribute('class','ln'+(l.f<3?' md':''));l.p.style.stroke=l.c;svg.append(l.p)});
 let modo='f',teto=X.teto,exige=false,sel=null,P=null,falta=false;
 const escolhe=()=>{falta=false;if(modo==='v')return M.porValor(teto);const F=M.fronteira(M.filtra({teto,exige:exige?2:0}));if(F.length)return F[F.length-1];falta=exige;const G=M.fronteira(M.filtra({teto}));return G[G.length-1]||null};
 const dentro=id=>{const k=X.ini.findIndex(i=>i.id===id);return P&&P.m>>k&1};
 const liga=l=>!l.ini||dentro(l.ini);
 const cadeia=id=>{const S=new Set([id]),t=id[0];const ativas=X.ini.filter(i=>dentro(i.id)||i.id===id);const met=q=>X.met.find(m=>m.id===q);
  if(t==='O'){X.met.filter(m=>m.o[id]).forEach(m=>{S.add(m.id);ativas.filter(i=>i.m[m.id]).forEach(i=>{S.add(i.id);S.add(fase(i).id)})})}
  else if(t==='M'){Object.keys(met(id).o).forEach(o=>S.add(o));ativas.filter(i=>i.m[id]).forEach(i=>{S.add(i.id);S.add(fase(i).id)})}
  else if(t==='I'){const i=X.ini.find(q=>q.id===id);S.add(fase(i).id);Object.keys(i.m).forEach(m=>{S.add(m);Object.keys(met(m).o).filter(o=>met(m).o[o]===3).forEach(o=>S.add(o))})}
  else{ativas.filter(i=>fase(i).id===id).forEach(i=>{S.add(i.id);Object.keys(i.m).filter(m=>i.m[m]===3).forEach(m=>{S.add(m);S.add(oPr(met(m)))})})}return S};
 const frases=()=>{const I=X.ini.filter(i=>dentro(i.id)),semI=X.met.filter((m,k)=>!(P.l>>k&1));
  if(!sel){const a=T.geral(T.milh(nf(teto,teto%1?1:0)),modo==='f',I.length,nf(P.v),nf(P.r));
   let b=falta?T.falta:semI.length?T.sem(lst(semI.map(m=>T.min(m.c.replace(/[:：].*/,'')))),semI.length):T.todas;
   if(modo==='v'){const G=M.fronteira(M.filtra({teto}));const g=G[G.length-1];if(g&&g.r<P.r-1)b+=T.compara(nf(g.v),nf(g.r))}return a+b}
  const S=cadeia(sel),t=sel[0],ii=X.ini.filter(i=>S.has(i.id)&&dentro(i.id));
  if(t==='O')return T.obj(X.obj.find(q=>q.id===sel).t,X.met.filter(m=>m.o[sel]).length,ii.length);
  if(t==='M'){const m=X.met.find(q=>q.id===sel);if(!ii.length)return T.metan(m.t);const F=ii.filter(i=>i.m[sel]===3),q=F.length?F:ii;return T.meta(m.t,lst(q.map(i=>T.min(i.t))),q.length,ii.length-q.length)}
  if(t==='I'){const i=X.ini.find(q=>q.id===sel),f=fase(i);return T.ini(i.t,i.pmrl,f.t,T.min(f.d),!dentro(sel))}
  const f=FASE.find(q=>q.id===sel);return T.fas(f.t,f.n,f.d,ii.length)};
 const pinta=()=>{const S=sel?cadeia(sel):null;Object.entries(nos).forEach(([id,b])=>{const fora=id[0]==='I'&&!dentro(id);b.classList.toggle('fora',fora);b.classList.toggle('ap',!!S&&!S.has(id));b.classList.toggle('at',!!S&&S.has(id));b.setAttribute('aria-pressed',sel===id)});
  X.met.forEach((m,k)=>{const b=nos[m.id];b.classList.toggle('fo',!!(P.f>>k&1));b.classList.toggle('sm',!(P.l>>k&1))});FASE.forEach(f=>$('em',nos[f.id]).textContent=X.ini.filter(i=>dentro(i.id)&&fase(i)===f).length);
  LIG.forEach(l=>{const v=liga(l)||(sel===l.ini);l.p.classList.toggle('no1',!v);const on=!!S&&v&&S.has(l.a)&&S.has(l.b);l.p.classList.toggle('on',on);l.p.classList.toggle('ap',!!S&&!on)});$('.pln-l',R).innerHTML=frases()};
 const calc=()=>{P=escolhe()||P;$('[data-o]',R).textContent=T.milh(nf(teto,teto%1?1:0));$('[data-v]',R).innerHTML=`${nf(P.v)}<small>${T.pt}</small>`;$('[data-r]',R).innerHTML=`${nf(P.r)}<small>${T.pt}</small>`;$('[data-c]',R).innerHTML=`${nf(P.c,1)}<small>${T.mil}</small>`;const n=X.met.filter((m,k)=>P.l>>k&1).length;$('[data-k]',R).innerHTML=`${n}<small>${T.de(X.met.length)}</small>`;const x=$('[data-ir=x]',R);x.href=x.href.split('?')[0]+'?p='+P.m;const g=$('input[type=range]',R);g.style.setProperty('--w',(teto-g.min)/(g.max-g.min)*100+'%');pinta()};
 const traca=()=>{const g=$('.pln-g',R),q=g.getBoundingClientRect();svg.setAttribute('viewBox',`0 0 ${q.width} ${q.height}`);if(getComputedStyle(svg).display==='none')return;LIG.forEach(l=>{const a=nos[l.a].getBoundingClientRect(),b=nos[l.b].getBoundingClientRect(),x1=a.right-q.left,y1=a.top+a.height/2-q.top,x2=b.left-q.left,y2=b.top+b.height/2-q.top,m=(x2-x1)*.48;l.p.setAttribute('d',`M${x1.toFixed(1)} ${y1.toFixed(1)}C${(x1+m).toFixed(1)} ${y1.toFixed(1)} ${(x2-m).toFixed(1)} ${y2.toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`)})};
 $$('[data-modo]',R).forEach(b=>b.addEventListener('click',()=>{modo=b.dataset.modo;$$('[data-modo]',R).forEach(q=>q.setAttribute('aria-pressed',q===b));const e=$('.pln-e',R),c=$('input',e);c.disabled=modo==='v';e.classList.toggle('des',modo==='v');calc()}));
 $('input[type=range]',R).addEventListener('input',e=>{teto=+e.target.value;calc()});$('.pln-e input',R).addEventListener('change',e=>{exige=e.target.checked;calc()});
 calc();traca();new ResizeObserver(traca).observe($('.pln-g',R));D.fonts&&D.fonts.ready.then(traca);
 if(!calmo){const seq=['O1','M3','I6',null];let k=0,vivo=true;['pointerdown','keydown','focusin'].forEach(e=>R.addEventListener(e,()=>{vivo=false},{once:true}));let v=false;new IntersectionObserver(e=>v=e[0].isIntersecting,{threshold:.3}).observe($('.pln-g',R));setInterval(()=>{if(vivo&&v){sel=seq[k++%seq.length];pinta()}},4600)}}
/* campo de força */
const C=$('[data-campo]');if(C){const fs=$$('input',C),ini=fs.map(f=>f.value),L=$('.pln-l',C);const soma=l=>fs.filter(f=>f.dataset.l===l).reduce((a,f)=>a+ +f.value,0);let nota='';
 const atual=()=>{const f=soma('f'),r=soma('r'),s=f-r;fs.forEach(q=>{q.closest('li').style.setProperty('--f',q.value/5);q.style.setProperty('--w',(q.value-1)/4*100+'%')});$('.ex',C).style.setProperty('--s',Math.max(-1,Math.min(1,s/8)));$('[data-s]',C).innerHTML=`${s>0?'+':s<0?'−':''}${Math.abs(s)}<small>${s>0?T.fav:s<0?T.con:T.eq}</small>`;$('[data-t]',C).innerHTML=`${f+r}<small>${T.som}</small>`;
  const m=fs.filter(q=>q.dataset.l==='r').sort((a,b)=>b.value-a.value)[0];L.innerHTML=(nota?nota+' ':'')+(+m.value>1?T.maior(T.min(m.closest('label').querySelector('span').textContent),m.dataset.a):T.baixa)};
 fs.forEach(f=>f.addEventListener('input',()=>{nota='';atual()}));
 $$('[data-f]',C).forEach(b=>b.addEventListener('click',()=>{const t=b.dataset.f;if(t==='0'){fs.forEach((f,i)=>f.value=ini[i]);nota=''}else{const g=fs.filter(f=>f.dataset.l===t);const a=t==='r'?g.sort((x,y)=>y.value-x.value)[0]:g.filter(f=>+f.value<5).sort((x,y)=>x.value-y.value)[0];if(a&&(t==='f'||+a.value>1)){a.value=+a.value+(t==='r'?-1:1);nota=t==='r'?T.menos:T.mais}else nota=t==='f'?T.lim:''}atual()}));atual()}
})();
