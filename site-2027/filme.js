/* navegação filmada da Pionira: relógio próprio, câmera, cursor e sete cenas em CSS. Nada é lido da plataforma. */
(()=>{const D=document,$=(s,r=D)=>r.querySelector(s),$$=(s,r=D)=>[...r.querySelectorAll(s)],f=$('[data-filme]');if(!f)return;
const calmo=matchMedia('(prefers-reduced-motion:reduce)').matches,tela=$('.tela',f),cs=$$('.cn',f),bs=$$('.cap7 button',f),lg=$$('.leg>div',f),pp=$('.pp',f),el=(t,c,s,p)=>{const e=D.createElement(t);e.className=c;if(s)e.style.cssText=s;p.append(e);return e};
/* prepara: palavras uma a uma, pontos sobre a rota, cruzadas e toques */
$$('.pal',f).forEach(p=>{const t=p.textContent,u=/[\u4e00-\u9fff]/.test(t)?t.split(/(?<=[\s\S])/u):t.split(/(?<= )/);p.setAttribute('aria-label',t);p.textContent='';u.forEach((w,i)=>{const e=el('i','','--i:'+i*(u.length>30&&/[\u4e00-\u9fff]/.test(t)?.45:1),p);e.textContent=w})});
const r1=$('.r1',f);{const z=D.createElementNS('http://www.w3.org/2000/svg','path');z.setAttribute('d',r1.getAttribute('d'));const L=z.getTotalLength();$$('.no',f).forEach((n,i)=>{const q=z.getPointAtLength(L*n.dataset.f);n.style.cssText=`left:${q.x}px;top:${q.y}px;--k:${i};--t:${2.4+5.7*n.dataset.f}s`})}
$$('[data-cruz]',f).forEach(z=>{const v={};JSON.parse(z.dataset.cruz).forEach(([w,cx,cy,vt,t])=>[...w].forEach((l,i)=>{const x=cx+(vt?0:i),y=cy+(vt?i:0),k=x+','+y;(v[k]??={l,x,y,t:t+i*.09})}));Object.values(v).forEach(c=>{const e=el('i','',`left:${c.x*46}px;top:${(c.y+0)*46}px`,z);const b=el('b','',`--t:${c.t}s`,e);b.textContent=c.l})});
const dado=cs.map(c=>({d:+c.dataset.d,cam:JSON.parse(c.dataset.cam),cel:JSON.parse(c.dataset.cel),cur:JSON.parse(c.dataset.cur),m:$('.mundo',c),k:$('.cur',c)}));
dado.forEach(d=>{if(!d.cur.length)d.k.style.display='none';d.cur.forEach(c=>{if(c[3])c[4]=el('i','tq',`--t:${c[0]}s`,d.m)})});
const alvo=(d,c)=>{let e=c[3]&&$(c[3],d.m);if(!e||!e.offsetWidth)return;let x=Math.min(e.offsetWidth*.62,330),y=e.offsetHeight*.55;while(e&&e!==d.m){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}c[1]=x;c[2]=y;c[4].style.left=x+'px';c[4].style.top=y+'px'};
let n=0,t=0,ant=0,toca=false,quis=true,visivel=false,cam=null,cur=null,tr=0;
const mede=()=>{const W=tela.clientWidth,H=tela.clientHeight,d=dado[n],b=Math.max(W/1280,H/720),pe=W/H<1.2,pts=pe?d.cel.map(([t,x])=>[t,x,360,1]):d.cam,lim=(v,a)=>Math.min(0,Math.max(a,v));
 const q=pts.map(([t,x,y,z],i)=>{const s=b*z;return{offset:i===pts.length-1?1:Math.min(1,t/d.d),transform:`translate(${lim(W/2-x*s,W-1280*s)}px,${lim(H/2-y*s,H-720*s)}px) scale(${s})`,easing:'cubic-bezier(.45,0,.2,1)'}});if(q[0].offset)q.unshift({...q[0],offset:0});
 cam?.cancel();cur?.cancel();cam=d.m.animate(q,{duration:d.d*1000,fill:'both'});cam.pause();cam.currentTime=t*1000;
 if(d.cur.length){d.cur.forEach(c=>alvo(d,c));cur=d.k.animate(d.cur.map(([t,x,y],i,a)=>({offset:i===a.length-1?1:t/d.d,transform:`translate(${x}px,${y}px)`,easing:'cubic-bezier(.4,0,.2,1)'})),{duration:d.d*1000,fill:'both'});cur.pause();cur.currentTime=t*1000}else cur=null};
const mostra=(i,ani=true)=>{const v=cs[n];n=(i+cs.length)%cs.length;t=0;clearTimeout(tr);cs.forEach(c=>{if(c!==v)c.hidden=true;c.classList.remove('ent')});const c=cs[n];if(c===v){c.hidden=true;void c.offsetWidth}c.hidden=false;if(ani&&c!==v){c.classList.add('ent');tr=setTimeout(()=>{if(cs[n]!==v)v.hidden=true;c.classList.remove('ent')},1050)}else if(c!==v)v.hidden=true;
 bs.forEach((b,k)=>{b.setAttribute('aria-pressed',k===n);$('i',b).style.setProperty('--p',k<n?1:0)});lg.forEach((l,k)=>l.hidden=k!==n);const li=bs[n].parentElement,ol=li.parentElement;if(ol.scrollWidth>ol.clientWidth+4)ol.scrollTo({left:li.offsetLeft-ol.offsetLeft-20,behavior:'smooth'});mede()};
const estado=()=>{toca=quis&&visivel;f.classList.toggle('toca',toca);if(toca)f.classList.add('viu');pp.setAttribute('aria-label',quis?pp.dataset.pausa:pp.dataset.toca)};
const passo=a=>{const dt=Math.min(.1,(a-ant)/1000);ant=a;if(toca){t+=dt;const d=dado[n];if(t>=d.d)mostra(n+1);else{cam.currentTime=t*1000;if(cur)cur.currentTime=t*1000;$('i',bs[n]).style.setProperty('--p',t/d.d)}}requestAnimationFrame(passo)};
const liga=()=>{f.classList.remove('quieta');quis=true;estado()};
bs.forEach((b,i)=>b.addEventListener('click',()=>{if(!f.classList.contains('quieta')){liga();mostra(i)}else{mostra(i,false);cam.currentTime=dado[n].d*1000}}));pp.addEventListener('click',()=>{if(f.classList.contains('quieta')){liga();mostra(n,false);return}quis=!quis;estado()});$('.ini',f).addEventListener('click',()=>{liga();mostra(n,false)});
const fs=$('.fs',f);if(!f.requestFullscreen)fs.hidden=true;else fs.addEventListener('click',()=>D.fullscreenElement?D.exitFullscreen():f.requestFullscreen());
if(calmo){quis=false;f.classList.add('quieta')}
new IntersectionObserver(e=>{visivel=e[0].isIntersecting;estado()},{threshold:.3}).observe(tela);D.addEventListener('visibilitychange',()=>{ant=performance.now()});
new ResizeObserver(()=>mede()).observe(tela);mostra(0,false);if(calmo)cam.currentTime=dado[0].d*1000;requestAnimationFrame(a=>{ant=a;passo(a)});
window.GT_FILME={vai:(i,s)=>{quis=false;estado();mostra(i,false);t=s;mede();cs[i].getAnimations({subtree:true}).forEach(a=>{if(a!==cam&&a!==cur){a.pause();a.currentTime=s*1000}})}}})();
