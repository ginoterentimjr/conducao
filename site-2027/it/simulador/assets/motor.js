/* Motor de cálculo: enumera as combinações viáveis e encontra a fronteira eficiente.
   Valor = soma de peso × força, mais as perdas e os ganhos prováveis. Risco = desvio-padrão do valor. */
window.MOTOR=(()=>{'use strict';
const D=window.DADOS,n=D.ini.length,ix=Object.fromEntries(D.ini.map((i,k)=>[i.id,k])),bit=id=>1<<ix[id];
const custo=D.ini.map(i=>Math.round(i.custo*10)),dep=D.ini.map(i=>i.dep.reduce((a,d)=>a|bit(d),0)),exc=D.exc.map(e=>bit(e[0])|bit(e[1]));
const forte=D.ini.map(i=>D.met.reduce((a,m,g)=>a|(i.m[m.id]===3?1<<g:0),0)),liga=D.ini.map(i=>D.met.reduce((a,m,g)=>a|(i.m[m.id]?1<<g:0),0)),TODAS=(1<<D.met.length)-1;
const viavel=m=>{for(let k=0;k<n;k++)if(m>>k&1&&(m&dep[k])!==dep[k])return false;return !exc.some(e=>(m&e)===e)};
const mede=m=>{let c=0,v=0,f=0,l=0;const s=D.ris.map(()=>0);for(let k=0;k<n;k++)if(m>>k&1){c+=custo[k];v+=D.ini[k].ve;f|=forte[k];l|=liga[k];D.ris.forEach((r,j)=>{s[j]+=r.imp[k]})}
  return{m,c:c/10,v,r:Math.sqrt(D.ris.reduce((a,r,j)=>a+r.p*(1-r.p)*s[j]*s[j],0)),f,l}};
let T=null;const todas=()=>{if(!T){T=[];for(let m=1;m<1<<n;m++)if(viavel(m))T.push(mede(m))}return T};
const filtra=({teto=99,exige=0,trava=0,fora=0}={})=>todas().filter(t=>t.c<=teto+1e-9&&(t.m&trava)===trava&&!(t.m&fora)&&(!exige||(exige===1?t.l:t.f)===TODAS));
const fronteira=L=>{const F=[];let b=-1;for(const t of [...L].sort((a,b)=>Math.abs(a.r-b.r)>1e-6?a.r-b.r:b.v-a.v))if(t.v>b+1e-9){F.push(t);b=t.v}return F};
const porValor=(teto,trava=0,fora=0)=>{let m=0;const tenta=q=>{if(viavel(q)&&!(q&fora)&&mede(q).c<=teto+1e-9)m=q};if(trava)tenta(trava);
  D.ini.map((i,k)=>k).sort((a,b)=>D.ini[b].v-D.ini[a].v).forEach(k=>tenta(m|1<<k|dep[k]));return m?mede(m):null};
const lista=m=>D.ini.filter((i,k)=>m>>k&1);
const nf=(x,d=0)=>x.toLocaleString('pt-BR',{minimumFractionDigits:d,maximumFractionDigits:d});
return{D,n,todas,filtra,fronteira,porValor,mede,lista,viavel,nf,bit,TODAS}})();
/* Textos do cliente: os números entram por marcadores {chave}, calculados aqui pelo mesmo motor, para que texto e gráfico nunca divirjam. */
window.TEXTO=(()=>{'use strict';const M=window.MOTOR,D=M.D,nf=M.nf,T=D.T;
const EXT=["zero", "uno", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove", "venti"];
const EXTF=["zero", "una", "due", "tre", "quattro", "cinque", "sei", "sette", "otto", "nove", "dieci", "undici", "dodici", "tredici", "quattordici", "quindici", "sedici", "diciassette", "diciotto", "diciannove", "venti"];
const ext=(k,f)=>(f?EXTF:EXT)[k]??nf(k),Ext=(k,f)=>{const s=ext(k,f);return s[0].toUpperCase()+s.slice(1)};
const lst=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a[a.length-1];
const pct=(a,b)=>nf(Math.abs(a/b-1)*100);
const A=M.mede(D.ref.A),B=M.mede(D.ref.B),C=M.mede(D.ref.C),L0=M.filtra({teto:D.teto}),F0=M.fronteira(L0);
const Ep=F0.filter(q=>q.r<=B.r+1e-6).pop()||C;
const nome=m=>m.fr||`a meta "${m.c}"`,semForte=p=>D.met.filter((m,k)=>!(p.f>>k&1)).map(nome),semLig=p=>D.met.filter((m,k)=>!(p.l>>k&1)).map(nome),LAC=T.lacuna?M.mede(D.ref[T.lacuna]):null;
const tf=x=>nf(x,x%1?1:0),dv=(a,b)=>Math.round(a.v)-Math.round(b.v);
const F={cliente:T.cliente,curto:T.h.curto,longo:T.h.longo,colegiado:T.rot.colegiado,forum:T.rot.forum,cadencia:T.rot.cadencia,referencial:T.rot.referencial,
  n:D.ini.length,n_ext:ext(D.ini.length,1),N_ext:Ext(D.ini.length,1),nmetas:D.met.length,nmetas_ext:ext(D.met.length,1),nobj:D.obj.length,nris:D.ris.length,nris_ext:ext(D.ris.length),
  pesos:D.met.reduce((a,m)=>a+m.peso,0),teto:tf(D.teto),comb:nf(L0.length),nfront:F0.length,
  Bv:nf(B.v),Br:nf(B.r),Bc:nf(B.c,1),Cv:nf(C.v),Cr:nf(C.r),Cc:nf(C.c,1),Ev:nf(Ep.v),Er:nf(Ep.r),dEB:nf(Math.round(Ep.v)-Math.round(B.v)),Av:nf(A.v),Ar:nf(A.r),Ac:nf(A.c,1),
  dCB:nf(Math.abs(dv(C,B))),dCB_sinal:dv(C,B)>=0?'in più':'in meno',pCB:pct(C.r,B.r),pCB_sinal:C.r<=B.r?'in meno':'in più',pCB_comp:C.r<=B.r?'più basso':'più alto',dCA:nf(dv(C,A)),pAC:pct(A.r,C.r),
  custoCB:Math.abs(C.c-B.c)<.05?'lo stesso costo':`R$ ${nf(Math.abs(C.c-B.c),1)} milioni ${C.c<B.c?'in meno':'in più'}`,
  faltaC:lst(semForte(C)),faltaC_n:semForte(C).length,faltaB:lst(semLig(B)),faltaLac:LAC?lst(semLig(LAC)):'',faltaB_n:semLig(B).length,faltaB_forte:lst(semForte(B)),
  atendA:D.met.filter((m,k)=>A.l>>k&1).length,atendB:D.met.filter((m,k)=>B.l>>k&1).length,atendC:D.met.filter((m,k)=>C.l>>k&1).length};
const fmt=s=>s==null?'':String(s).replace(/\{(\w+)\}/g,(z,k)=>k in F?F[k]:z);
return{F,fmt,ext,Ext,lst,pct,A,B,C,L0,F0}})();
