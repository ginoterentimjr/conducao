/* assinatura escrita a nanquim: cada traço aparece na ordem da mão, com a pena à frente */
(()=>{const D=document,$$=(s,r=D)=>[...r.querySelectorAll(s)],calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const prepara=(svg,vel,pena)=>{const ps=$$('mask path',svg),L=ps.map(p=>{const z=D.createElementNS('http://www.w3.org/2000/svg','path');z.setAttribute('d',p.getAttribute('d'));return{p,z,l:z.getTotalLength()}}),fim=()=>{svg.classList.remove('esc-on');svg.classList.add('esc-fim')};let ro=0;
 const zera=()=>{ps.forEach(p=>{p.style.strokeDasharray='1 2';p.style.strokeDashoffset=1.02});svg.classList.remove('esc-fim')};
 const s0=()=>{cancelAnimationFrame(ro);svg.classList.remove('esc-on')};
 const vai=()=>{if(calmo){fim();return}cancelAnimationFrame(ro);zera();svg.classList.add('esc-on');const g=pena&&svg.querySelector('.pena');let i=0,ini=0,ant=null;const passo=a=>{if(!ini)ini=a;const o=L[i],dur=Math.max(90,o.l*vel),t=Math.min(1,(a-ini)/dur),e=t<.5?2*t*t:1-2*(1-t)*(1-t),k=.35*t+.65*e;o.p.style.strokeDashoffset=1.02-k*1.02;
   if(g){const q=o.z.getPointAtLength(o.l*k);if(ant&&t<.12){q.x=ant.x+(q.x-ant.x)*t/.12;q.y=ant.y+(q.y-ant.y)*t/.12}g.setAttribute('transform',`translate(${q.x} ${q.y}) rotate(${Math.sin(a/130)*2.2})`);if(t>=1)ant=q}
   if(t>=1){i++;ini=0;if(i>=L.length){fim();return}}ro=requestAnimationFrame(passo)};ro=requestAnimationFrame(passo)};
 if(!calmo)zera();vai.zera=()=>{s0();zera()};return vai};
$$('[data-escrita]').forEach(s=>{const v=prepara(s,s.closest('.mundo')?.98:1.55,true);s.gtEscreve=v;s.gtZera=v.zera;if(s.closest('.mundo'))return;new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();setTimeout(v,350)}},{threshold:.4}).observe(s);s.addEventListener('click',v)});
$$('[data-chita]').forEach(s=>new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();s.classList.add('viva')}},{threshold:.12}).observe(s));
$$('.lgm').forEach(l=>l.closest('.mundo')||new IntersectionObserver((e,o)=>{if(e[0].isIntersecting){o.disconnect();l.classList.add('nasce')}},{threshold:.35}).observe(l));
/* colmeia do MBA: a trilha acende as suas disciplinas; as trilhas se alternam até a primeira escolha */
$$('[data-col7]').forEach(z=>{const gs=$$('.cel7',z),bs=$$('.bt7 button',z),ds=$$('.ls7>div',z);let at=+bs.find(b=>b.getAttribute('aria-pressed')==='true').dataset.t,tm=0,livre=true,ve=false;
 const so=n=>{gs.forEach(g=>g.classList.toggle('so',g.dataset.n===n));$$('.ls7 li',z).forEach(l=>l.classList.toggle('so',l.dataset.n===n))};
 const vai=t=>{at=t;so('');bs.forEach(b=>b.setAttribute('aria-pressed',+b.dataset.t===t));ds.forEach(d=>d.hidden=+d.dataset.t!==t);let k=0;gs.forEach(g=>{const on=+g.dataset.t===t;g.classList.toggle('on',on);if(on)g.style.setProperty('--k',k++)});z.style.setProperty('--tr',getComputedStyle(bs.find(b=>+b.dataset.t===t)).getPropertyValue('--c'))};
 const roda=()=>{clearInterval(tm);if(livre&&ve&&!calmo)tm=setInterval(()=>vai((at+1)%bs.length),5200)},escolhe=()=>{livre=false;clearInterval(tm)};
 bs.forEach(b=>b.addEventListener('click',()=>{escolhe();vai(+b.dataset.t)}));
 gs.forEach(g=>{g.addEventListener('click',()=>{escolhe();if(+g.dataset.t!==at)vai(+g.dataset.t);so(g.dataset.n)});g.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'){escolhe();if(+g.dataset.t!==at)vai(+g.dataset.t);so(g.dataset.n)}});g.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')so('')})});
 vai(at);new IntersectionObserver(e=>{ve=e[0].isIntersecting;roda()},{threshold:.2}).observe(z)})})();
