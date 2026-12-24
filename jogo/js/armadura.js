import * as T from 'three';
import{C,Peca,lerp,clamp,chapa,espelhada,gema,tubo}from'./base.js';
/* Armadura colada: lâminas finas de aço que revestem o corpo feito segunda pele. Cada uma é medida no corpo, termina em ponta
   com um fio polido na borda e fica presa no osso da parte dela, então o corpo dobra e elas escorregam umas sobre as outras.
   Por cima vão o sobretudo rasgado, a gola de asa e o capuz, com o forro cor de sangue. */
const PI2=6.28319,acaso=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},perto=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const ACO={escuro:'#0d0e14',meio:'#262936',claro:'#727a90',fio:'#aeb6ca'};
/* eixo 'y' (tronco e pernas) ou 'x' (braços, com sinal s). em = meio da placa, h = altura, abre = quanto a barra de baixo afasta,
   bojo = barriga, pontas = [[ângulo, quanto desce, largura]], crista = [[ângulo, quanto sai, largura]], ini/fim = arco em radianos */
export const placa=(h,p,o)=>{const{eixo='y',em,h:H,folga=.005,abre=.003,bojo=.002,esp=.004,liso=1,ini=0,fim=PI2,pontas=[],crista=[],cx=0,cy=0,cz=0,lim=.2,tipos=[0,1,2],lado,s=1,R,n=84,sem=1,aco=ACO}=o,vy=eixo=='y',m=v=>h.mede({eixo,em:vy?v:s*v,cx,cy,cz,lim,tipos,lado,alt:.022,n:36}),d0=R?null:m(em+(vy?H/2:-H/2)),d1=R?null:m(em+(vy?-H/2:H/2));
 const le=(d,a)=>{const f=((a/PI2)%1+1)%1*d.length,i=f|0;return lerp(d[i%d.length],d[(i+1)%d.length],f-i)},soma=(L,a)=>L.reduce((q,[b,k,w])=>q+k*Math.max(0,1-perto(a,b)/w),0);
 const VV=[0,.16,.36,.58,.78,.91,1],NV=6,ps=[],col=[],ix=[],E=C(aco.escuro),M=C(aco.meio),L=C(aco.claro),F=C(aco.fio),c=C('#fff');
 for(let i=0;i<=n;i++){const a=ini+(fim-ini)*i/n,po=soma(pontas,a),cr=soma(crista,a),r0=R?R(a,0):le(d0,a),r1=R?R(a,1):le(d1,a),risco=acaso(i%n*3.7+sem*11.3);
  for(let k=0;k<=NV+1;k++){const v=VV[Math.min(NV,k)],fora=k>NV?-esp:0,raio=lerp(r0,r1,v)+folga+abre*v*v+bojo*Math.sin(v*Math.PI)+cr*(.4+.6*v)+fora,ao=-H/2+H*v+po*v*v;
   if(vy)ps.push(cx+Math.sin(a)*raio,em-ao,cz+Math.cos(a)*raio);else ps.push(s*(em+ao),cy+Math.sin(a)*raio,cz+Math.cos(a)*raio);
   // risco de lima por cima do aço escuro, claro na crista e na borda
   const q=acaso(i%n*7.1+sem*5.9);c.copy(E).lerp(M,.1+.62*v+(liso?.12:.55)*(risco-.5));if(q>.9)c.lerp(L,(liso?.12:.42)*Math.sin(v*2.6));c.lerp(L,clamp(cr*22)*.6);if(k>=NV)c.copy(k>NV?E:F).lerp(M,k>NV?.4:.35+.35*risco);if(k==NV-1)c.copy(E);col.push(c.r,c.g,c.b)}}
 const W=NV+2,vira=(vy||s>0)==(fim>ini);for(let i=0;i<n;i++)for(let k=0;k<W-1;k++){const a=i*W+k,b=a+1,e=a+W,f=e+1;vira?ix.push(a,b,e,b,f,e):ix.push(a,e,b,b,e,f)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('cor',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
 // alisa ao longo da volta, sem perder a quina da borda
 {const g2=new T.BufferGeometry;g2.setAttribute('position',new T.Float32BufferAttribute(ps,3));g2.setIndex(ix);g2.computeVertexNormals();const N=g2.attributes.normal,A=g.attributes.normal;for(let i=0;i<ix.length;i++){const k=ix[i]%W;if(k<NV)A.setXYZ(i,N.getX(ix[i]),N.getY(ix[i]),N.getZ(ix[i]))}}
 const q=g.attributes.cor,cc=C('#fff');p.aco(g,(x,y,z,i)=>cc.setRGB(q.getX(i),q.getY(i),q.getZ(i)))};
// pano firme dos dois lados: f(u,v) dá o ponto; de dentro ele mostra o forro. bordas = linhas (u,v) que levam fio de aço
const dobra=(p,f,nu,nv,fora,forro,esp=.004,inv=0)=>{const g=(vira,cor,d)=>{const ps=[],ix=[],q=[];for(let i=0;i<=nu;i++)for(let k=0;k<=nv;k++)q.push(f(i/nu,k/nv));const G=new T.BufferGeometry,W=nv+1;for(let i=0;i<nu;i++)for(let k=0;k<nv;k++){const a=i*W+k,b=a+1,e=a+W,h=e+1;(vira^inv)?ix.push(a,b,e,b,h,e):ix.push(a,e,b,b,e,h)}for(const v of q)ps.push(...v);G.setAttribute('position',new T.Float32BufferAttribute(ps,3));G.setIndex(ix);G.computeVertexNormals();if(d){const P=G.attributes.position,N=G.attributes.normal;for(let i=0;i<P.count;i++)P.setXYZ(i,P.getX(i)+N.getX(i)*d,P.getY(i)+N.getY(i)*d,P.getZ(i)+N.getZ(i)*d)}const uv=q.map((_,i)=>[(i/W|0)/nu,i%W/nv]),I=G.index.array;return p.pano(G,(x,y,z,i)=>cor(...uv[I[i]]))};g(0,fora,0);g(1,forro,esp)};
const espinho=(p,pos,rot,a=.02,b=.09,c=.014)=>p.aco(chapa(espelhada([[0,b],[a*.45,b*.35],[a,0],[a*.5,-b*.22],[0,-b*.3]]),c,.003),(x,y)=>C(ACO.escuro).lerp(C(ACO.claro),clamp(y/b)*.8),pos,rot);
const PRETO='#15161d',PRETO2='#08080c',SANGUE='#7a0f20',SANGUE2='#2a040b';
export function armadura(h){const r=h.rep,up=h.o.upperChest?'upperChest':'chest',PI=Math.PI,n=r.neck.y,q=r.hips.y,mist=(a,b,k)=>C(a).lerp(C(b),clamp(k));
 /* ---------- tronco: escamas em V, a de cima cobre a de baixo ---------- */
 {const p=new Peca,o={tipos:[1],lim:.2};
  placa(h,p,{...o,em:n-.262,h:.07,folga:.006,pontas:[[0,.045,.9],[PI,.03,.9]],sem:1});
  placa(h,p,{...o,em:n-.212,h:.075,folga:.009,abre:.004,pontas:[[0,.05,.9],[PI,.03,.9]],crista:[[0,.004,.16]],sem:2});
  placa(h,p,{...o,em:n-.142,h:.115,folga:.012,abre:.004,bojo:.004,pontas:[[0,.055,1.0],[PI,.04,.9]],crista:[[0,.006,.14],[PI,.005,.2]],sem:3});
  placa(h,p,{R:(a,v)=>lerp(.075,.105,v)*(1+.12*Math.abs(Math.sin(a))),cz:-.006,em:n-.03,h:.07,folga:.004,abre:.012,bojo:0,pontas:[[0,.04,.8],[PI,.03,.8]],crista:[[0,.005,.2]],sem:4});
  h.veste(up,p,.0014);
  // a fenda no peito: o que ele carrega dentro
  const z=h.raioEm({em:n-.17,tipos:[1],lim:.2},0)+.030,f=new Peca;f.luz(chapa(s=>{[[0,.075],[.008,.036],[.003,.022],[.012,-.012],[.004,-.03],[0,-.10],[-.005,-.034],[-.010,-.01],[-.003,.02],[-.007,.04]].forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v))},.008,0),(x,y)=>C('#ffb09a').lerp(C('#ff1a2c'),clamp(Math.abs(y)*14)),[0,n-.17,z],[-.05,0,0]);for(const[x,y,a,k]of[[.026,-.012,-.9,.42],[-.025,.012,1.0,.36],[.02,.045,-.6,.28]])f.luz(chapa(espelhada([[0,.06],[.006,0],[0,-.05]]),.006,0),'#ff3a40',[x,n-.17+y,z-.004],[-.05,x*2,a],k);h.veste(up,f,0)}
 {const b=h.o.spine?'spine':'chest',p=new Peca,o={tipos:[1,2],lim:.2};for(let i=4;i>=0;i--)placa(h,p,{...o,em:r.spine.y+.062-i*.034,h:.05,folga:.006-i*.0004,abre:.002,bojo:.001,pontas:[[0,.032,.9],[PI,.022,.8]],crista:[[0,.003,.14]],sem:10+i});h.veste(b,p,.0012)}
 /* ---------- sobretudo: o colete aberto na frente (a barra, com física, fica em trajes.js) ---------- */
 {const o={lim:.172,cz:0},le=(d,a)=>{const f=((a/PI2)%1+1)%1*d.length,i=f|0;return lerp(d[i%d.length],d[(i+1)%d.length],f-i)},fim=q+.075,alto=n-.045,Y=v=>lerp(alto,fim,v),NY=12,R=Array.from({length:NY+1},(_,i)=>{const y=Y(i/NY),d=h.mede({em:y,...o,tipos:y>r.spine.y+.05?[1]:[1,2],alt:.022});return d.map((x,k)=>(d[(k+35)%36]+2*x+d[(k+1)%36])/4)});
  const f=(u,v)=>{const k=v*NY,i=Math.min(NY-1,k|0),ab=.60+.30*Math.pow(Math.sin(Math.min(1,v*1.02)*PI),1.3)-.10*v,a=ab+(PI2-2*ab)*u,d=lerp(le(R[i],a),le(R[i+1],a),k-i)+.017+.010*v*v;return[Math.sin(a)*d,Y(v),Math.cos(a)*d]},meio=(alto-(r.spine.y+.03))/(alto-fim);
  for(const[osso,v0,v1]of[[up,0,meio+.04],[h.o.spine?'spine':'chest',meio-.02,1]]){const p=new Peca,g=(u,v)=>{const w=f(u,lerp(v0,v1,v));if(osso!=up){const k=1-.004/Math.hypot(w[0],w[2]);w[0]*=k;w[2]*=k}return w};
   dobra(p,g,60,10,(u,v)=>mist(PRETO,PRETO2,.45+.35*Math.sin(u*44)),()=>C(SANGUE2),.004,1);for(const u of[0,1])p.aco(tubo(Array.from({length:13},(_,i)=>g(u,i/12)),.0030,30,6),ACO.fio);
   for(const u of[.33,.42,.58,.67])p.aco(tubo(Array.from({length:11},(_,i)=>{const w=g(u,i/10);w[2]-=.002;return w}),.0013,24,4),ACO.meio);h.veste(osso,p,.0013)}}
 /* ---------- pernas ---------- */
 for(const s of[1,-1]){const L=s>0?'left':'right',co=r[L+'UpperLeg'],jo=r[L+'LowerLeg'],pe=r[L+'Foot'],em=(y,a,b)=>{const k=(y-b.y)/(a.y-b.y);return{cx:lerp(b.x,a.x,k),cz:lerp(b.z,a.z,k)}};
  {const p=new Peca;for(let i=2;i>=0;i--){const y=co.y-.135-i*.098;placa(h,p,{em:y,h:.135,...em(y,co,jo),lim:.13,tipos:[2],lado:s,folga:.009-i*.001,abre:.003,bojo:.002,ini:-s*1.0,fim:s*2.5,pontas:[[s*.3,.05,.8],[s*1.7,.02,.6]],crista:[[s*.3,.006,.16]],n:40,sem:30+i+s})}h.veste(L+'UpperLeg',p,.0013)}
  {const p=new Peca;for(let i=3;i>=0;i--){const y=jo.y-.13-i*.082;placa(h,p,{em:y,h:.125,...em(y,jo,pe),lim:.12,tipos:[2,3],lado:s,folga:.008-i*.0006,abre:.003,bojo:.002,ini:-PI,fim:PI,pontas:[[0,.045,.8],[PI,.02,.8]],crista:[[0,.007,.16]],n:44,sem:40+i+s})}
   const e=em(jo.y,jo,pe);placa(h,p,{em:jo.y+.004,h:.115,...e,lim:.12,tipos:[2],lado:s,folga:.012,abre:0,bojo:.010,ini:-1.15,fim:1.15,pontas:[[0,.055,.7]],crista:[[0,.010,.2]],n:30,sem:50+s});espinho(p,[e.cx,jo.y+.05,e.cz+h.raioEm({em:jo.y,...e,lim:.12,tipos:[2],lado:s},0)+.020],[.12,0,0],.017,.062,.007);h.veste(L+'LowerLeg',p,.0013)}
  {const p=new Peca;for(let i=0;i<6;i++){const k=i/5,g=new T.SphereGeometry(1,18,10,0,PI2,0,1.42);g.scale(.056-.013*k*k,.080-.040*k,.052);p.aco(g,(x,y)=>C(ACO.escuro).lerp(C(y<.018?ACO.fio:ACO.meio),y<.018?.75:.75),[pe.x+s*.003,.034-.014*k,pe.z+.026+i*.031],[.30,0,0])}p.aco(new T.ConeGeometry(.032,.085,6),(x,y)=>C(ACO.escuro).lerp(C(ACO.claro),clamp(y*14)),[pe.x+s*.003,.026,pe.z+.212],[1.5,0,0],[1,1,.62]);h.veste(L+'Foot',p,.0012)}
  /* ---------- braços (o corpo está de braços abertos: para cima aqui é para fora depois) ---------- */
  const om=r[L+'UpperArm'],ct=r[L+'LowerArm'],mo=r[L+'Hand'],X=v=>Math.abs(v.x),C0=(x)=>{const k=clamp((x-X(ct))/(X(mo)-X(ct)));return{cy:lerp(ct.y,mo.y,k),cz:lerp(ct.z,mo.z,k)}};
  {const p=new Peca,g=s>0?1.08:.92;// ombreira fina em três escamas; a da esquerda termina em lâmina
   for(let i=2;i>=0;i--)placa(h,p,{eixo:'x',s,em:X(om)+.014+i*.036*g,h:.062*g,cy:om.y-.008-i*.003,cz:om.z,R:a=>(.077-i*.006)*g*(1+.10*Math.max(0,Math.sin(a))),folga:0,abre:.006,bojo:.005,ini:-.35,fim:PI+.35,pontas:[[PI/2,.034*g,.8]],crista:[[PI/2,.010*g,.2]],n:44,sem:60+i+s*3});
   espinho(p,[s*(X(om)+.026),om.y+.088*g,om.z],[0,0,-s*.95],.016,s>0?.125:.06,.008);if(s>0)espinho(p,[X(om)+.066,om.y+.074,om.z],[0,0,-1.25],.012,.08,.007);
   for(let i=1;i>=0;i--){const x=X(om)+.132+i*.034;placa(h,p,{eixo:'x',s,em:x,h:.044,cy:om.y,cz:om.z,lim:.11,tipos:[0,1],folga:.005,abre:.002,bojo:.001,pontas:[[PI/2,.014,.6]],n:36,sem:75+i+s})}h.veste(L+'UpperArm',p,.0013)}
  {const p=new Peca,x0=X(ct),x1=X(mo);placa(h,p,{eixo:'x',s,em:x0+.010,h:.07,...C0(x0),lim:.11,tipos:[0,1],folga:.009,abre:.001,bojo:.006,pontas:[[PI/2,.02,.6]],crista:[[PI/2,.008,.25]],n:36,sem:80+s});
   for(let i=2;i>=0;i--){const x=x0+.075+i*.040;placa(h,p,{eixo:'x',s,em:x,h:.058,...C0(x),lim:.1,tipos:[0],folga:.006,abre:.003,bojo:.002,pontas:[[PI/2,.020,.6]],crista:[[PI/2,.005,.18]],n:36,sem:84+i+s})}
   // punho do sobretudo, aberto, com o forro aparecendo
   const cc=C0(x1-.05),F=(u,v)=>{const a=u*PI2,d=lerp(.043,.066,v*v)+.016*v*Math.max(0,Math.sin(a))+.004*Math.sin(a*2);return[s*(x1-.105+.075*v+.018*v*Math.max(0,-Math.sin(a))),cc.cy+Math.sin(a)*d,cc.cz+Math.cos(a)*d*.92]};
   dobra(p,s>0?F:(u,v)=>F(1-u,v),36,6,(u,v)=>mist(PRETO,PRETO2,.3+.3*Math.sin(u*25)),(u,v)=>mist(SANGUE2,SANGUE,v),.003,s>0?1:1);p.aco(tubo(Array.from({length:37},(_,i)=>F(i/36,1)),.0026,72,5),ACO.fio);p.aco(tubo(Array.from({length:37},(_,i)=>F(i/36,.02)),.0026,72,5),ACO.claro);h.veste(L+'LowerArm',p,.0013)}
  {const d=r[L+'MiddleProximal'],p=new Peca;for(let i=0;i<3;i++)placa(h,p,{eixo:'x',s,em:X(mo)+.018+i*.024,h:.032,cy:mo.y+.004,cz:mo.z+.004,lim:.07,tipos:[0],folga:.004,abre:.002,bojo:.001,ini:.35,fim:PI-.35,pontas:[[PI/2,.008,.7]],n:16,sem:95+i});for(let i=0;i<4;i++)p.aco(gema(.010,.009,.009),ACO.claro,[s*(X(d)+.004),d.y+.012,d.z+.032-i*.022]);h.veste(L+'Hand',p,.001)}}
 gola(h,up);capuz(h)}
/* gola de asa: sobe em volta do capuz e abre em duas pontas para fora; a da esquerda é mais alta e a da direita está rasgada */
function gola(h,up){const n=h.rep.neck,PI=Math.PI,p=new Peca,ini=.50,w=(a,s)=>{const b=Math.abs(Math.atan2(Math.sin(a),Math.cos(a)));return Math.exp(-Math.pow((b-1.28)/.42,2))*(s>0?1:.8)};
 const f=(u,v)=>{const a=ini+(PI2-2*ini)*u,s=Math.sin(a),k=w(a,s),ras=s<0?.012*k*Math.sin(u*150)*v:0,d=lerp(.112,.150+.125*k,v),y=-.045+v*(.052+.085*k)-.03*(1-v)*Math.max(0,Math.cos(a))+ras+.03*v*Math.max(0,-Math.cos(a));return[Math.sin(a)*d*1.06,n.y+y,n.z-.004+Math.cos(a)*d*(.86)]};
 dobra(p,f,96,8,(u,v)=>C(PRETO).lerp(C(PRETO2),.55-.4*v),(u,v)=>C(SANGUE2).lerp(C(SANGUE),v*v),.005);const b=(v,r,c)=>p.aco(tubo(Array.from({length:65},(_,i)=>f(i/64,v)),r,128,5),c);b(1,.0032,ACO.fio);b(.0,.003,ACO.claro);for(const u of[0,1])p.aco(tubo([0,.33,.66,1].map(v=>f(u,v)),.0032,10,5),ACO.fio);
 // ombros do sobretudo, por baixo da gola
 const m=(u,v)=>{const a=ini*.9+(PI2-1.8*ini)*u,d=lerp(.10,.165,v),c=Math.abs(Math.sin(a));return[Math.sin(a)*d*(1+.22*v*c),n.y-.028-.062*v-.02*v*v*(1-c),n.z-.006+Math.cos(a)*d*.78]};dobra(p,m,64,6,(u,v)=>C(PRETO).lerp(C(PRETO2),v*.6),()=>C(SANGUE2),.004,1);p.aco(tubo(Array.from({length:49},(_,i)=>m(i/48,1)),.0026,96,5),ACO.claro);
 // presilhas de aço nas duas pontas da frente, ligadas por uma corrente curta
 for(const u of[.012,.988]){const c=m(u,.25);p.aco(chapa(espelhada([[0,.032],[.012,.008],[.008,-.014],[0,-.03]]),.007,.002),ACO.fio,[c[0],c[1]-.004,c[2]+.010],[-.3,0,0])}h.veste(up,p,.0014)}
/* capuz: seções na horizontal, abertas na frente, que fecham em bico em cima da testa */
export const CAPUZ={rx:.146,tras:.162,alto:.318,abre:.212,z:-.012};
function capuz(h){const c=h.rep.head,K=CAPUZ,PI=Math.PI,p=new Peca,S=x=>{x=clamp(x);return x*x*(3-2*x)};
 // y da nuca até o topo; a abertura vai do queixo até .abre. O pano sobra atrás, em bico, e enruga dos lados
 const f=(u,v)=>{const y=lerp(-.085,K.alto,v),t=clamp((y-K.abre)/(K.alto-K.abre)),yy=clamp((y+.085)/(K.alto+.085)),cor=Math.pow(Math.max(0,1-Math.pow(clamp((yy-.46)/.54),2.1)),.62),bx=lerp(.112,K.rx,S(yy/.42))*cor,bz=lerp(.108,K.tras,S(yy/.45))*cor,ab=y<K.abre?1.02*Math.pow(clamp(1-Math.pow(clamp((y+.03)/(K.abre+.03)),2.3)),.72)*lerp(.72,1,S((y+.085)/.09)):0,a=ab+(PI2-2*ab)*u,co=Math.cos(a),si=Math.sin(a),an=Math.abs(Math.atan2(si,co)),fr=Math.max(0,co),
  bico=.040*Math.exp(-Math.pow(an/.30,2))*S((y-.12)/.08)*(1-t*t),ponta=.050*Math.exp(-Math.pow((PI-an)/.42,2))*Math.exp(-Math.pow((yy-.74)/.15,2)),ruga=1+.016*Math.sin(an*7+y*26+(si>0?1.3:0))*S((an-ab-.15)/.5)*cor;
  return[si*bx*ruga,c.y+y+.012*Math.exp(-Math.pow(an/.4,2))*t*cor,c.z+K.z+(co*(co>0?bx*.98+.012*fr:bz)*ruga)+(bico-ponta-.022*t)*Math.min(1,cor*2.2)]};
 dobra(p,f,80,34,(u,v)=>{const a=Math.abs(u-.5)*2;return C('#1b1c25').lerp(C(PRETO2),clamp(.35+.4*Math.sin(a*11+v*8)))},(u,v)=>C(SANGUE2).lerp(C(SANGUE),.75*Math.pow(Math.abs(u-.5)*2,6)),.005);
 const N=26,vm=(K.abre+.085)/(K.alto+.085),bo=[];for(let i=0;i<=N;i++)bo.push(f(0,vm*i/N));for(let i=N-1;i>=0;i--)bo.push(f(1,vm*i/N));p.aco(tubo(bo,.0036,120,6),ACO.fio);
 // costura do bico até a nuca
 p.aco(tubo(Array.from({length:14},(_,i)=>{const w=f(.5,.12+i/13*.80);w[2]-=.002;return w}),.0018,40,4),ACO.meio);
 const g=p.fim(.0015);h.capuz=g;h.veste('head',g)}
