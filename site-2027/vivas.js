/* figuras vivas: rede com eletricidade, fronteira que se forma e janela com a revoada */
(()=>{
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches,TAU=Math.PI*2,rnd=(a,b)=>a+Math.random()*(b-a);
class Viva{
 constructor(cv){this.cv=cv;this.x=cv.getContext('2d');this.t=0;this.vis=false;this.cria();new ResizeObserver(()=>this.mede()).observe(cv);
  new IntersectionObserver(e=>{const v=e[0].isIntersecting;if(v&&!this.vis)this.entra?.();this.vis=v;if(v)this.anda()},{threshold:.12}).observe(cv)}
 mede(){const r=this.cv.getBoundingClientRect();if(!r.width)return;const k=Math.min(2,devicePixelRatio||1);this.w=r.width;this.h=r.height;this.cv.width=r.width*k;this.cv.height=r.height*k;this.x.setTransform(k,0,0,k,0,0);this.ajusta?.();if(calmo){this.parada();this.pinta(0)}}
 parada(){}
 anda(){if(this.on||calmo)return;this.on=true;let a=0;const q=t=>{if(!this.vis){this.on=false;return}const dt=Math.min(50,a?t-a:16);a=t;this.t+=dt;if(this.w)this.pinta(dt);requestAnimationFrame(q)};requestAnimationFrame(q)}
}
/* ---------- rede: descargas partem de quem conecta e acendem a organização ---------- */
class Rede extends Viva{
 cria(){let s=11;const r=(a,b)=>{s=(s*16807)%2147483647;return a+(s/2147483647)*(b-a)};const N=this.N=[{u:.5,v:.5,r:26,c:'#E5662C'}];
  for(let i=0;i<6;i++){const a=(i*60+10)*Math.PI/180;N.push({u:.5+.227*Math.cos(a),v:.5+.25*Math.sin(a),r:15,c:i%3===1?'#FFF3E0':'#C9A24D'})}
  for(let i=0;i<13;i++){const a=i*27.7*Math.PI/180;N.push({u:.5+.42*Math.cos(a)+r(-.025,.025),v:.5+.425*Math.sin(a)+r(-.025,.025),r:8,c:'#9CC3C4'})}
  N.forEach((n,i)=>{n.q=0;n.f=i*1.7;n.viz=[]});
  this.L=[...[1,2,3,4,5,6].map(i=>[0,i]),...Array.from({length:13},(_,i)=>[1+i%6,7+i]),[1,2],[3,4],[5,6],[7,8],[12,13],[16,17]];this.L.forEach(([a,b])=>{N[a].viz.push(b);N[b].viz.push(a)});
  this.raios=[];this.fila=[];this.prox=900;this.lugar=1;
  this.cv.addEventListener('pointermove',e=>{const n=this.perto(e);this.cv.style.cursor=n>=0?'pointer':'';if(n>=0&&n!==this.ult){this.ult=n;if(this.t-(this.tu||-1e4)>700){this.tu=this.t;this.solta(n)}}else if(n<0)this.ult=-1});
  this.cv.addEventListener('pointerdown',e=>{const n=this.perto(e);if(n>=0)this.solta(n)})}
 perto(e){const r=this.cv.getBoundingClientRect(),X=e.clientX-r.left,Y=e.clientY-r.top;let m=-1,d=34;this.N.forEach((n,i)=>{const k=Math.hypot(n.x-X,n.y-Y);if(k<d+n.k){d=k;m=i}});return m}
 ajusta(){this.e=this.w/520;this.N.forEach(n=>n.k=n.r*Math.max(.72,this.e));this.lugar_()}
 lugar_(){for(const n of this.N){n.x=n.u*this.w+(calmo?0:Math.sin(this.t*.00055+n.f)*6*this.e);n.y=n.v*this.h+(calmo?0:Math.cos(this.t*.00047+n.f*1.3)*6*this.e)}}
 solta(i){this.N[i].q=1;this.visto=new Set([i]);this.espalha(i,0)}
 espalha(i,g){if(g>2)return;for(const j of this.N[i].viz)if(!this.visto.has(j)){this.visto.add(j);this.fila.push({a:i,b:j,g,em:this.t+rnd(20,g?230:150)})}}
 torto(r){const A=this.N[r.a],B=this.N[r.b],dx=B.x-A.x,dy=B.y-A.y,d=Math.hypot(dx,dy)||1,n=Math.max(6,d/13|0),am=Math.min(13,d*.11)*(r.a===0||r.b===0?1.1:.85);r.p=[];let o=0;for(let i=0;i<=n;i++){const u=i/n;o=o*.45+rnd(-1,1)*am*.8;const k=Math.sin(u*Math.PI)**.6*o;r.p.push([A.x+dx*u-dy/d*k,A.y+dy*u+dx/d*k])}r.g2=Math.random()<.5?{i:1+Math.random()*(n-2)|0,a:Math.atan2(dy,dx)+rnd(.5,1.1)*(Math.random()<.5?-1:1),l:rnd(12,26)*this.e}:null;r.tr=this.t+rnd(34,62)}
 risca(r,de,ate,f){const x=this.x,n=r.p.length-1,i0=Math.max(0,de*n|0),i1=Math.min(n,Math.ceil(ate*n));if(i1<=i0)return;const cam=()=>{x.beginPath();x.moveTo(...r.p[i0]);for(let i=i0+1;i<=i1;i++)x.lineTo(...r.p[i]);if(r.g2&&r.g2.i<i1&&r.g2.i>i0){const q=r.p[r.g2.i];x.moveTo(...q);x.lineTo(q[0]+Math.cos(r.g2.a)*r.g2.l*.55+rnd(-2,2),q[1]+Math.sin(r.g2.a)*r.g2.l*.55+rnd(-2,2));x.lineTo(q[0]+Math.cos(r.g2.a+.35)*r.g2.l,q[1]+Math.sin(r.g2.a+.35)*r.g2.l)}};
  for(const[l,c]of[[9,`rgba(255,132,54,${.13*f})`],[4.4,`rgba(255,184,104,${.34*f})`],[1.7,`rgba(255,244,222,${.95*f})`]]){cam();x.lineWidth=l;x.strokeStyle=c;x.stroke()}}
 pinta(dt){const x=this.x;x.clearRect(0,0,this.w,this.h);this.lugar_();x.lineCap=x.lineJoin='round';
  for(const[a,b]of this.L){const A=this.N[a],B=this.N[b];x.beginPath();x.moveTo(A.x,A.y);x.lineTo(B.x,B.y);x.lineWidth=a===0?2.2:1.4;x.strokeStyle=`rgba(233,207,162,${a===0?.62:.34})`;x.stroke()}
  if((this.prox-=dt)<0){this.prox=rnd(3300,4300);this.solta(Math.random()<.68?0:1+Math.random()*6|0)}
  this.fila=this.fila.filter(q=>{if(q.em>this.t)return true;this.raios.push({...q,t:0,dur:rnd(170,270)});return false});
  x.save();x.globalCompositeOperation='lighter';
  this.raios=this.raios.filter(r=>{r.t+=dt;if(!r.p||this.t>r.tr)this.torto(r);const k=r.t/r.dur;if(k<1)this.risca(r,Math.max(0,k-.75),k,1);else{if(!r.ok){r.ok=1;this.N[r.b].q=1;this.espalha(r.b,r.g+1)}const f=1-(r.t-r.dur)/430;if(f>0)this.risca(r,0,1,f*f*(Math.random()<.16?.35:1))}return r.t<r.dur+430});
  for(const n of this.N)if(n.q>.02){const R=n.k*(2.1+n.q*1.5),g=x.createRadialGradient(n.x,n.y,n.k*.4,n.x,n.y,R);g.addColorStop(0,`rgba(255,190,110,${.62*n.q})`);g.addColorStop(1,'rgba(255,140,60,0)');x.fillStyle=g;x.beginPath();x.arc(n.x,n.y,R,0,TAU);x.fill()}
  x.restore();
  this.N.forEach((n,i)=>{n.q*=Math.exp(-dt/520);const p=i?0:1.6*Math.sin(this.t*.0024);x.fillStyle=n.c;x.beginPath();x.arc(n.x,n.y,n.k+p+n.q*2.4,0,TAU);x.fill();if(n.q>.03){x.fillStyle=`rgba(255,246,228,${.72*n.q})`;x.fill();x.strokeStyle=`rgba(255,226,176,${n.q})`;x.lineWidth=1.6;x.beginPath();x.arc(n.x,n.y,n.k+(1-n.q)*20+3,0,TAU);x.stroke()}})}
}
/* ---------- fronteira eficiente: os portfólios aparecem e a curva se forma sobre eles ---------- */
class Fronteira extends Viva{
 cria(){let s=2027;const r=()=>{s=(s*16807)%2147483647;return s/2147483647};this.P=Array.from({length:118},(_,i)=>{const c=.04+.94*r()**.92,F=.1+.86*(1-Math.exp(-2.9*c)),b=i%8===0?r()*.05:r()**.85*.68;return{c,v:F*(1-b),f1:r()*TAU,f2:r()*TAU,em:350+r()*4600,h:0}});this.entra()}
 entra(){this.t=0;this.Y=null;this.dica=null;this.pd=7600;this.P.forEach(p=>p.h=0)}
 parada(){this.t=1e5}
 ajusta(){const cel=this.w<440;this.a={x0:cel?30:40,x1:this.w-10,y0:this.h-(cel?34:40),y1:14}}
 X(c){return this.a.x0+(this.a.x1-this.a.x0)*c}
 Yv(v){return this.a.y0-(this.a.y0-this.a.y1)*v}
 pinta(dt){const x=this.x,a=this.a,t=this.t;x.clearRect(0,0,this.w,this.h);
  const k0=Math.min(1,t/700);x.strokeStyle='rgba(246,226,190,.75)';x.lineWidth=1.8;x.lineCap='round';x.beginPath();x.moveTo(a.x0,a.y0-(a.y0-a.y1)*k0);x.lineTo(a.x0,a.y0);x.lineTo(a.x0+(a.x1-a.x0)*k0,a.y0);x.stroke();
  x.fillStyle='#F3E3CB';x.font=`600 ${this.w<440?13:15}px Poppins,sans-serif`;x.textAlign='center';x.globalAlpha=k0;x.fillText((window.GT_T?.vivas||['Custo do portfólio'])[0],(a.x0+a.x1)/2,this.h-8);x.save();x.translate(this.w<440?14:18,(a.y0+a.y1)/2);x.rotate(-Math.PI/2);x.fillText((window.GT_T?.vivas||['','Valor esperado'])[1],0,0);x.restore();x.globalAlpha=1;
  const am=calmo?0:Math.min(1,Math.max(0,(t-5200)/2500));
  const vs=[];for(const p of this.P){const n=t-p.em;if(n<0)continue;const e=1-Math.pow(1-Math.min(1,n/620),3);p.e=e;p.cx=p.c+am*.016*Math.sin(t*.00042+p.f1);p.cv=(p.v+am*.036*Math.sin(t*.00036+p.f2)+am*.022*Math.sin(t*.0002+p.c*5))*(.55+.45*e);vs.push(p)}
  /* envoltória superior dos portfólios visíveis */
  const o=[...vs].sort((p,q)=>p.cx-q.cx),topo=o.reduce((m,p)=>!m||p.cv>m.cv?p:m,null),H=[];if(topo)for(const p of o){if(p.cx>topo.cx)break;while(H.length>1){const m=H[H.length-1],l=H[H.length-2];if((m.cv-l.cv)*(p.cx-l.cx)<=(p.cv-l.cv)*(m.cx-l.cx))H.pop();else break}H.push(p)}
  const K=72;if(H.length>2){const n=H.length,dx=[],m=[],tg=[];for(let i=0;i<n-1;i++){dx.push(Math.max(1e-4,H[i+1].cx-H[i].cx));m.push((H[i+1].cv-H[i].cv)/dx[i])}tg[0]=m[0];tg[n-1]=m[n-2];for(let i=1;i<n-1;i++)tg[i]=m[i-1]*m[i]<=0?0:2*m[i-1]*m[i]/(m[i-1]+m[i]);
   const xa=H[0].cx,xb=H[n-1].cx,al=[];let j=0;for(let k=0;k<=K;k++){const X=xa+(xb-xa)*k/K;while(j<n-2&&X>H[j+1].cx)j++;const u=(X-H[j].cx)/dx[j],u2=u*u,u3=u2*u;al.push((2*u3-3*u2+1)*H[j].cv+(u3-2*u2+u)*dx[j]*tg[j]+(-2*u3+3*u2)*H[j+1].cv+(u3-u2)*dx[j]*tg[j+1])}
   if(!this.Y){this.Y=al.map(()=>al[0]*.4);this.xa=xa;this.xb=xa+.02}const q=calmo?1:1-Math.exp(-dt/260);this.xa+=(xa-this.xa)*q;this.xb+=(xb-this.xb)*q;for(let k=0;k<=K;k++)this.Y[k]+=(al[k]-this.Y[k])*q}
  const cy=c=>{const u=(c-this.xa)/(this.xb-this.xa)*K;if(u<=0)return this.Y[0];if(u>=K)return this.Y[K];const i=u|0;return this.Y[i]+(this.Y[i+1]-this.Y[i])*(u-i)};
  if(this.Y){const g=x.createLinearGradient(0,a.y1,0,a.y0);g.addColorStop(0,'rgba(255,186,96,.24)');g.addColorStop(1,'rgba(255,186,96,0)');x.beginPath();for(let k=0;k<=K;k++)x.lineTo(this.X(this.xa+(this.xb-this.xa)*k/K),this.Yv(this.Y[k]));x.lineTo(this.X(this.xb),a.y0);x.lineTo(this.X(this.xa),a.y0);x.closePath();x.fillStyle=g;x.fill()}
  for(const p of vs){const fr=H.includes(p);p.h+=((fr?1:0)-p.h)*(calmo?1:1-Math.exp(-dt/240));if(p.h<.5){x.fillStyle=`rgba(236,196,118,${(.30+.3*(1-p.e))*p.e})`;x.beginPath();x.arc(this.X(p.cx),this.Yv(p.cv),(3.6+(1-p.e)*7)*(this.w<440?.85:1),0,TAU);x.fill()}}
  if(this.Y){const l=()=>{x.beginPath();for(let k=0;k<=K;k++)x.lineTo(this.X(this.xa+(this.xb-this.xa)*k/K),this.Yv(this.Y[k]))};x.lineJoin='round';l();x.lineWidth=11;x.strokeStyle='rgba(255,150,70,.16)';x.stroke();l();x.lineWidth=3.6;x.strokeStyle='#FFC98A';x.stroke();
   if(!calmo){const u=(t*.00016)%1.15;for(let i=0;i<20;i++){const v=u-i*.0075;if(v<0||v>1)continue;const c=this.xa+(this.xb-this.xa)*v;x.fillStyle=`rgba(255,250,236,${.9*(1-i/20)})`;x.beginPath();x.arc(this.X(c),this.Yv(cy(c)),3.7-i*.14,0,TAU);x.fill()}}}
  for(const p of vs)if(p.h>.04){const X=this.X(p.cx),Y=this.Yv(p.cv);x.fillStyle='#E5662C';x.strokeStyle='#FFF3E0';x.lineWidth=2.4*p.h;x.beginPath();x.arc(X,Y,2+5.6*p.h,0,TAU);x.fill();x.stroke()}
  /* o mesmo custo, com mais valor */
  if(!calmo&&this.Y){this.pd-=dt;if(!this.dica&&this.pd<0){const c=vs.filter(p=>p.h<.05&&p.cx>.16&&p.cx<this.xb-.12&&cy(p.cx)-p.cv>.2&&cy(p.cx)-p.cv<.46);if(c.length)this.dica={p:c[Math.random()*c.length|0],t:0}}
   if(this.dica){const d=this.dica,p=d.p;d.t+=dt;const X=this.X(p.cx),Y0=this.Yv(p.cv),Y1=this.Yv(cy(p.cx)),e=Math.min(1,Math.max(0,(d.t-450)/1300)),k=e*e*(3-2*e),f=Math.min(1,d.t/300)*Math.min(1,Math.max(0,(4300-d.t)/500)),Yk=Y0+(Y1-Y0)*k;x.globalAlpha=f;x.strokeStyle='rgba(255,243,224,.85)';x.lineWidth=1.8;x.setLineDash([5,6]);x.beginPath();x.moveTo(X,Y0);x.lineTo(X,Yk);x.stroke();x.setLineDash([]);x.beginPath();x.arc(X,Y0,7.5,0,TAU);x.stroke();x.fillStyle='#FFF3E0';x.beginPath();x.arc(X,Yk,6,0,TAU);x.fill();if(k>=1){const r=(d.t-1750)/900;if(r<1){x.strokeStyle=`rgba(255,243,224,${1-r})`;x.beginPath();x.arc(X,Yk,7+r*20,0,TAU);x.stroke()}}
    const tx=(window.GT_T?.vivas||['','','mesmo custo, mais valor'])[2];x.font=`600 ${this.w<440?13:15}px Poppins,sans-serif`;const lw=x.measureText(tx).width,dir=X+lw+34<this.w,bx=dir?X+16:X-lw-32,by=Math.min(a.y0-26,Math.max((Y0+Y1)/2+10,...[0,.25,.5,.75,1].map(q=>this.Yv(cy(Math.max(this.xa,Math.min(this.xb,(bx-10+(lw+20)*q-a.x0)/(a.x1-a.x0)))))+38)));x.fillStyle='rgba(31,21,5,.82)';x.beginPath();x.roundRect(bx-10,by-18,lw+20,28,14);x.fill();x.fillStyle='#FFE3B8';x.textAlign='left';x.fillText(tx,bx,by+1);x.globalAlpha=1;if(d.t>4300){this.dica=null;this.pd=2300}}}}
}
/* ---------- janela: camadas da foto, vento no capim e milhares de pássaros ---------- */
const VQ=`attribute vec2 p;varying vec2 u;uniform vec4 v;void main(){u=v.xy+(p*vec2(.5,-.5)+.5)*v.zw;gl_Position=vec4(p,0.,1.);}`;
const FQ=`precision highp float;varying vec2 u;uniform sampler2D c,f;uniform float t,m;
void main(){vec2 q=u;float g=smoothstep(.782,1.,u.y),k=smoothstep(.782,.80,u.y);
float r=sin(u.x*9.-t*.9+sin(u.x*23.+t*.5)*.7)*.6+sin(u.x*31.+t*1.7+u.y*14.)*.4;float raj=.55+.45*sin(t*.31+u.x*2.4);
q.x+=k*(.0008+.0042*g)*r*raj*(.4+.6*sin(u.y*170.+sin(u.x*60.)));
float ag=smoothstep(.835,.86,u.x)*smoothstep(.918,.928,u.y);q.y+=ag*.0022*sin(u.y*520.+t*2.4+u.x*40.);
float cp=smoothstep(.60,.70,u.y)*(1.-k);q.x+=cp*.0011*sin(t*1.1+u.x*30.+u.y*20.)*raj;
vec3 cor=texture2D(c,q).rgb;float al=texture2D(f,q).r;
cor*=1.+k*.07*raj*sin(u.x*7.-t*.8);if(m>.5)gl_FragColor=vec4(cor,al);else gl_FragColor=vec4(cor,1.);}`;
const VP=`precision highp float;attribute vec4 a;attribute vec3 b;uniform float t,tam;uniform vec4 v;varying vec3 o;varying float w;
vec3 centro(float t){return vec3(.50+.13*sin(t*.137)+.06*sin(t*.31+1.),.232+.038*sin(t*.193+.6)+.022*sin(t*.43),.0);}
vec3 ave(float t){float s=a.x;vec3 c=centro(t-(1.-s)*2.6);
 float an=.42*sin(t*.151)+.30*sin(t*.233+s*1.3),L=.335+.085*sin(t*.171+.4);vec2 e=vec2(cos(an),sin(an)*.42);
 float pf=pow(max(0.,1.-s*s),.62),R=(.165+.036*sin(t*.23+s*2.6)+.036*sin(s*4.3-t*.52)+.018*sin(s*8.-t*.9))*pf;
 float th=a.z+1.7*sin(s*1.7+t*.29)+t*.13,ch=.70+.24*sin(t*.21+s*1.7);
 vec2 q=vec2(cos(th),sin(th)*ch)*R*a.y;float ro=.7*sin(t*.17+s*1.9);q=mat2(cos(ro),sin(ro),-sin(ro),cos(ro))*q;
 vec3 p=vec3(c.xy+e*s*L+vec2(-e.y,e.x)*q.y+e*q.x*.55,c.z+sin(th+1.2)*R*a.y*4.5);
 p.xy+=.024*sin(p.yx*vec2(17.,13.)+t*vec2(.62,.81)+vec2(0.,1.7))+.010*sin(p.yx*vec2(41.,35.)+t*vec2(1.5,1.2)+s*3.);
 p.xy+=(.003+.007*b.x*b.x)*vec2(sin(t*(1.1+b.y*1.9)+b.z*40.),cos(t*(1.3+b.x*1.7)+b.y*40.));return p;}
void main(){vec3 p=ave(t),n=ave(t+.05);vec2 d=n.xy-p.xy;vec2 uv=vec2(p.x,p.y*1.5);
 vec2 k=(uv-v.xy)/v.zw;gl_Position=vec4(k.x*2.-1.,1.-k.y*2.,0.,1.);
 float on=.72+.62*smoothstep(.15,1.,sin(a.x*7.5-t*1.7+a.z*.35));float z=clamp(p.z,-1.,1.);
 gl_PointSize=tam*(.78+.5*b.z)*(1.+.34*z)*on;float l=length(d)+1e-6;
 o=vec3(d/l,.5+.5*sin(t*(13.+b.y*7.)+b.x*40.));w=(.74+.24*z)*(.76+.24*b.z);}`;
const FP=`precision highp float;varying vec3 o;varying float w;void main(){vec2 g=(gl_PointCoord-.5)*2.;vec2 r=vec2(dot(g,o.xy),dot(g,vec2(-o.y,o.x)));
 float c=1.-smoothstep(.55,1.,length(r*vec2(1.12,3.6)));float y=abs(r.y),as=.36+.58*o.z;float x=r.x+.10+y*.42;float s=(1.-smoothstep(.12,.34,abs(x)))*(1.-smoothstep(as-.12,as+.1,y));
 float k=max(c,s*.95);if(k<.03)discard;gl_FragColor=vec4(.085,.062,.078,k*w);}`;
function janela(cx){const cv=cx.querySelector('canvas'),foto=cx.querySelector('img'),sec=cx.closest('section');let gl;
 const abre=new IntersectionObserver(e=>{if(e[0].isIntersecting){sec.classList.add('aberta');abre.disconnect()}},{threshold:.42});abre.observe(cx);if(calmo){sec.classList.add('aberta');return}
 try{gl=cv.getContext('webgl',{alpha:false,antialias:false,powerPreference:'high-performance'})}catch(e){}if(!gl)return;
 const cel=innerWidth<=700,tamT=cel?1300:2400,carrega=n=>new Promise((s,f)=>{const i=new Image;i.onload=()=>s(i);i.onerror=f;i.src=`${cv.dataset.base}${n}-${tamT}.webp`});
 const prog=(a,b)=>{const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,a],[gl.FRAGMENT_SHADER,b]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);return p};
 let vis=false,on=false,t=rnd(20,60),px=0,py=0,ax=0,ay=0;
 const inicia=(im)=>{const pq=prog(VQ,FQ),pp=prog(VP,FP),U=(p,n)=>gl.getUniformLocation(p,n),tex=(i,u)=>{const x=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,x);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,i);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v)};
  tex(im[0],0);tex(im[1],1);const bq=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
  const N=cel?7500:15000,A=new Float32Array(N*7);for(let i=0;i<N;i++){const s=Math.max(-.995,Math.min(.995,(Math.random()+Math.random()+Math.random())/1.5-1)*1),r=Math.pow(Math.random(),.78)*(Math.random()<.07?rnd(1.05,1.7):1);A.set([s,r,Math.random()*TAU,Math.random(),Math.random(),Math.random(),Math.random()],i*7)}
  const bp=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.bufferData(gl.ARRAY_BUFFER,A,gl.STATIC_DRAW);
  const lp=gl.getAttribLocation(pq,'p'),la=gl.getAttribLocation(pp,'a'),lb=gl.getAttribLocation(pp,'b'),uq={v:U(pq,'v'),t:U(pq,'t'),m:U(pq,'m'),c:U(pq,'c'),f:U(pq,'f')},up={v:U(pp,'v'),t:U(pp,'t'),tam:U(pp,'tam')};
  const mede=()=>{const r=cv.getBoundingClientRect(),k=Math.min(2,devicePixelRatio||1);cv.width=Math.max(2,cv.offsetWidth*k|0);cv.height=Math.max(2,cv.offsetHeight*k|0)};new ResizeObserver(mede).observe(cv);mede();
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  const pinta=()=>{const W=cv.width,H=cv.height,ar=W/H,zoom=.90;let vw=zoom,vh=vw*1.5/ar;if(vh>zoom){vh=zoom;vw=vh*ar/1.5}const mx=(1-vw)/2,my=(1-vh)/2,V=[mx+ax*Math.min(mx,.05),Math.max(0,Math.min(1-vh,my*1.5+ay*.04)),vw,vh];gl.viewport(0,0,W,H);
   const quad=m=>{gl.useProgram(pq);gl.bindBuffer(gl.ARRAY_BUFFER,bq);gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);gl.uniform4f(uq.v,...V);gl.uniform1f(uq.t,t);gl.uniform1f(uq.m,m);gl.uniform1i(uq.c,0);gl.uniform1i(uq.f,1);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)};
   gl.disable(gl.BLEND);quad(0);gl.enable(gl.BLEND);gl.useProgram(pp);gl.bindBuffer(gl.ARRAY_BUFFER,bp);gl.enableVertexAttribArray(la);gl.enableVertexAttribArray(lb);gl.vertexAttribPointer(la,4,gl.FLOAT,false,28,0);gl.vertexAttribPointer(lb,3,gl.FLOAT,false,28,16);gl.uniform4f(up.v,...V);gl.uniform1f(up.t,t);gl.uniform1f(up.tam,Math.max(3.2,W/vw*(cel?.0066:.0044)));gl.drawArrays(gl.POINTS,0,N);quad(1)};
  let u=0;const q=n=>{if(!vis){on=false;u=0;return}const dt=Math.min(60,u?n-u:16)/1000;u=n;t+=dt*.9;ax+=(px-ax)*.05;ay+=(py-ay)*.05;pinta();requestAnimationFrame(q)};
  new IntersectionObserver(e=>{vis=e[0].isIntersecting;if(vis&&!on){on=true;requestAnimationFrame(q)}},{rootMargin:'60px'}).observe(cv);pinta();cv.classList.add('ok');cv.addEventListener('webglcontextlost',e=>{e.preventDefault();vis=false;cv.classList.remove('ok')})};
 sec.addEventListener('pointermove',e=>{const r=sec.getBoundingClientRect();px=-((e.clientX-r.left)/r.width*2-1);py=-((e.clientY-r.top)/r.height*2-1)});
 addEventListener('scroll',()=>{if(matchMedia('(hover:none)').matches){const r=cx.getBoundingClientRect();py=Math.max(-1,Math.min(1,(r.top+r.height/2-innerHeight/2)/innerHeight*1.6))}},{passive:true});
 Promise.all([carrega('janela-cena'),carrega('janela-frente')]).then(im=>{try{inicia(im)}catch(e){console.warn('janela',e.message)}}).catch(()=>{})}
const TIPOS={rede:Rede,fronteira:Fronteira};
addEventListener('load',()=>{document.querySelectorAll('canvas[data-viva]').forEach(c=>new TIPOS[c.dataset.viva](c));document.querySelectorAll('.vao').forEach(janela)});
})();
