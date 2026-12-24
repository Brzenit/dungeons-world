import * as T from 'three';
import{C,Peca,lerp,clamp,chapa,espelhada,gema}from'./base.js';
/* Armadura de placas sobrepostas: cada placa é medida no corpo, tem barriga, ponta e fio polido na borda, e fica presa
   no osso da parte dela, então o corpo dobra e as placas escorregam umas sobre as outras. */
const PI2=6.28319,acaso=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)},perto=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
export const ACO={escuro:'#0e0f15',meio:'#2b2e3b',claro:'#8b93a8',fio:'#c9d0e0'};
/* eixo 'y' (tronco e pernas) ou 'x' (braços, com sinal s). em = meio da placa, h = altura, abre = quanto a barra de baixo afasta,
   bojo = barriga, pontas = [[ângulo, quanto desce, largura]], crista = [[ângulo, quanto sai, largura]], ini/fim = arco em radianos */
export const placa=(h,p,o)=>{const{eixo='y',em,h:H,folga=.008,abre=.008,bojo=.006,esp=.007,ini=0,fim=PI2,pontas=[],crista=[],cx=0,cy=0,cz=0,lim=.2,tipos=[0,1,2],lado,s=1,R,n=84,sem=1,aco=ACO}=o,vy=eixo=='y',m=v=>h.mede({eixo,em:vy?v:s*v,cx,cy,cz,lim,tipos,lado,alt:.022,n:36}),d0=R?null:m(em+(vy?H/2:-H/2)),d1=R?null:m(em+(vy?-H/2:H/2));
 const le=(d,a)=>{const f=((a/PI2)%1+1)%1*d.length,i=f|0;return lerp(d[i%d.length],d[(i+1)%d.length],f-i)},soma=(L,a)=>L.reduce((q,[b,k,w])=>q+k*Math.max(0,1-perto(a,b)/w),0);
 const VV=[0,.16,.36,.58,.78,.91,1],NV=6,ps=[],col=[],ix=[],E=C(aco.escuro),M=C(aco.meio),L=C(aco.claro),F=C(aco.fio),c=C('#fff');
 for(let i=0;i<=n;i++){const a=ini+(fim-ini)*i/n,po=soma(pontas,a),cr=soma(crista,a),r0=R?R(a,0):le(d0,a),r1=R?R(a,1):le(d1,a),risco=acaso(i%n*3.7+sem*11.3);
  for(let k=0;k<=NV+1;k++){const v=VV[Math.min(NV,k)],fora=k>NV?-esp:0,raio=lerp(r0,r1,v)+folga+abre*v*v+bojo*Math.sin(v*Math.PI)+cr*(.4+.6*v)+fora,ao=-H/2+H*v+po*v*v;
   if(vy)ps.push(cx+Math.sin(a)*raio,em-ao,cz+Math.cos(a)*raio);else ps.push(s*(em+ao),cy+Math.sin(a)*raio,cz+Math.cos(a)*raio);
   // risco de lima por cima do aço escuro, claro na crista e na borda
   const q=acaso(i%n*7.1+sem*5.9);c.copy(E).lerp(M,.12+.5*v+.55*(risco-.5));if(q>.8)c.lerp(L,.42*Math.sin(v*2.6));c.lerp(L,clamp(cr*11)*.55);if(k>=NV)c.copy(k>NV?E:F).lerp(M,k>NV?.4:.35+.35*risco);if(k==NV-1)c.copy(E);col.push(c.r,c.g,c.b)}}
 const W=NV+2,vira=(vy||s>0)==(fim>ini);for(let i=0;i<n;i++)for(let k=0;k<W-1;k++){const a=i*W+k,b=a+1,e=a+W,f=e+1;vira?ix.push(a,b,e,b,f,e):ix.push(a,e,b,b,e,f)}
 let g=new T.BufferGeometry;g.setAttribute('position',new T.Float32BufferAttribute(ps,3));g.setAttribute('cor',new T.Float32BufferAttribute(col,3));g.setIndex(ix);g=g.toNonIndexed();g.computeVertexNormals();
 // alisa ao longo da volta, sem perder a quina da borda
 {const g2=new T.BufferGeometry;g2.setAttribute('position',new T.Float32BufferAttribute(ps,3));g2.setIndex(ix);g2.computeVertexNormals();const N=g2.attributes.normal,A=g.attributes.normal;for(let i=0;i<ix.length;i++){const k=ix[i]%W;if(k<NV)A.setXYZ(i,N.getX(ix[i]),N.getY(ix[i]),N.getZ(ix[i]))}}
 const q=g.attributes.cor,cc=C('#fff');p.aco(g,(x,y,z,i)=>cc.setRGB(q.getX(i),q.getY(i),q.getZ(i)))};
// espinho facetado, para ombro, cotovelo e joelho
const espinho=(p,pos,rot,a=.02,b=.09,c=.014)=>p.aco(chapa(espelhada([[0,b],[a*.45,b*.35],[a,0],[a*.5,-b*.22],[0,-b*.3]]),c,.004),(x,y)=>C(ACO.escuro).lerp(C(ACO.claro),clamp(y/b)*.8),pos,rot);
export function armadura(h){const r=h.rep,up=h.o.upperChest?'upperChest':'chest',PI=Math.PI,n=r.neck.y,q=r.hips.y;
 /* ---------- tronco ---------- */
 {const p=new Peca,o={tipos:[1],lim:.215,cz:.0};// de baixo para cima: a de cima cobre a de baixo
  placa(h,p,{...o,em:n-.285,h:.085,folga:.014,abre:.006,pontas:[[0,.05,.9],[PI,.04,.9]],sem:1});
  placa(h,p,{...o,em:n-.225,h:.09,folga:.020,abre:.008,bojo:.009,pontas:[[0,.055,.8],[PI,.05,.8]],crista:[[0,.01,.22]],sem:2});
  placa(h,p,{...o,em:n-.15,h:.12,folga:.026,abre:.010,bojo:.014,pontas:[[.62,.045,.62],[-.62,.045,.62],[PI,.07,.9]],crista:[[0,.012,.2],[PI,.012,.3]],sem:3});
  // gola de aço que sobe até o queixo
  placa(h,p,{R:(a,v)=>lerp(.098,.150,v)*(1+.12*Math.abs(Math.sin(a))),cz:-.004,em:n-.035,h:.075,folga:.006,abre:.03,bojo:.0,pontas:[[0,.055,.8],[PI,.05,.8]],crista:[[0,.012,.25]],sem:4});
  placa(h,p,{R:(a,v)=>lerp(.100,.090,v)*(1+.1*Math.abs(Math.sin(a))),cz:-.002,em:n+.012,h:.05,folga:.006,abre:.004,bojo:.0,ini:-2.5,fim:2.5,sem:5});
  h.veste(up,p,.0018);
  // a fenda no peito: o que ele carrega dentro
  const z=h.raioEm({em:n-.17,tipos:[1],lim:.215},0)+.052,f=new Peca;f.luz(chapa(s=>{[[0,.085],[.011,.04],[.004,.026],[.016,-.012],[.005,-.03],[0,-.10],[-.006,-.034],[-.013,-.01],[-.004,.02],[-.009,.045]].forEach((v,i)=>i?s.lineTo(...v):s.moveTo(...v))},.012,0),(x,y)=>C('#ffb09a').lerp(C('#ff1a2c'),clamp(Math.abs(y)*14)),[0,n-.17,z],[-.06,0,0]);for(const[x,y,a,k]of[[.034,-.012,-.9,.5],[-.032,.012,1.0,.42],[.026,.05,-.6,.32]])f.luz(chapa(espelhada([[0,.06],[.006,0],[0,-.05]]),.008,0),'#ff3a40',[x,n-.17+y,z-.007],[-.05,x*2,a],k);h.veste(up,f,0)}
 {const b=h.o.spine?'spine':'chest',p=new Peca,o={tipos:[1,2],lim:.21};for(let i=3;i>=0;i--)placa(h,p,{...o,em:r.spine.y+.055-i*.043,h:.062,folga:.012-i*.0008,abre:.006,bojo:.004,pontas:[[0,.032,.75],[PI,.028,.8]],crista:[[0,.006,.16]],sem:10+i});h.veste(b,p,.0014)}
 /* ---------- quadril: saiote curto de placas e o cinto ---------- */
 {const p=new Peca,o={tipos:[1,2],lim:.24};for(const s of[1,-1]){placa(h,p,{...o,em:q-.005,h:.13,folga:.026,abre:.028,bojo:.006,ini:s*.22,fim:s*1.35,pontas:[[s*.72,.05,.55]],crista:[[s*.72,.01,.2]],n:26,sem:20+s});placa(h,p,{...o,em:q+.0,h:.11,folga:.024,abre:.03,bojo:.006,ini:PI-s*.12,fim:PI-s*1.5,pontas:[[PI-s*.8,.05,.6]],n:26,sem:24+s})}h.veste('hips',p,.0016)}
 /* ---------- pernas ---------- */
 for(const s of[1,-1]){const L=s>0?'left':'right',co=r[L+'UpperLeg'],jo=r[L+'LowerLeg'],pe=r[L+'Foot'],em=(y,a,b)=>{const k=(y-b.y)/(a.y-b.y);return{cx:lerp(b.x,a.x,k),cz:lerp(b.z,a.z,k)}};
  {const p=new Peca;for(let i=4;i>=0;i--){const y=co.y-.10-i*.082;placa(h,p,{em:y,h:.115,...em(y,co,jo),lim:.15,tipos:[2],lado:s,folga:.018-i*.0012,abre:.012,bojo:.006,ini:-s*.95,fim:s*2.75,pontas:[[s*.35,.036,.6],[s*1.7,.02,.6]],crista:[[s*.35,.010,.22]],n:40,sem:30+i+s})}h.veste(L+'UpperLeg',p,.0016)}
  {const p=new Peca;for(let i=4;i>=0;i--){const y=jo.y-.115-i*.075;placa(h,p,{em:y,h:.105,...em(y,jo,pe),lim:.13,tipos:[2,3],lado:s,folga:.018-i*.001,abre:.009,bojo:.005,ini:-2.4,fim:2.4,pontas:[[0,.034,.6]],crista:[[0,.013,.2]],n:44,sem:40+i+s})}
   // joelheira com ponta
   const e=em(jo.y,jo,pe);placa(h,p,{em:jo.y-.01,h:.15,...e,lim:.13,tipos:[2],lado:s,folga:.028,abre:.0,bojo:.022,ini:-1.25,fim:1.25,pontas:[[0,.05,.6]],crista:[[0,.02,.28]],n:30,sem:50+s});espinho(p,[e.cx,jo.y+.045,e.cz+h.raioEm({em:jo.y,...e,lim:.13,tipos:[2],lado:s},0)+.055],[.5,0,0],.022,.085);h.veste(L+'LowerLeg',p,.0016)}
  {const p=new Peca,z0=pe.z;for(let i=0;i<5;i++){const g=new T.SphereGeometry(.062-i*.003,18,10,0,PI2,0,1.35);g.scale(.95,.78-i*.05,.8);p.aco(g,(x,y,z)=>C(ACO.escuro).lerp(C(y<.02?ACO.claro:ACO.meio),.75),[pe.x+s*.004,.052-i*.004,z0+.075+i*.036],[.55+i*.05,0,0])}p.aco(new T.ConeGeometry(.034,.09,8),(x,y)=>C(ACO.escuro).lerp(C(ACO.claro),clamp(y*12)),[pe.x+s*.004,.036,z0+.262],[1.45,0,0],[1,1,.7]);h.veste(L+'Foot',p,.0014)}
  /* ---------- braços (o corpo está de braços abertos: para cima aqui é para fora depois) ---------- */
  const om=r[L+'UpperArm'],ct=r[L+'LowerArm'],mo=r[L+'Hand'],X=v=>Math.abs(v.x),C0=(x)=>{const k=clamp((x-X(ct))/(X(mo)-X(ct)));return{cy:lerp(ct.y,mo.y,k),cz:lerp(ct.z,mo.z,k)}};
  {const p=new Peca,g=s>0?1.12:.94;// ombreiras em leque, a da esquerda maior e com chifre
   for(let i=4;i>=0;i--)placa(h,p,{eixo:'x',s,em:X(om)-.012+i*.042*g,h:.075*g,cy:om.y-.012-i*.004,cz:om.z,R:a=>(.112-i*.0075)*g*(1+.10*Math.max(0,Math.sin(a))),folga:0,abre:.016,bojo:.012,ini:-.55,fim:PI+.55,pontas:[[PI/2,.045*g,.7]],crista:[[PI/2,.026*g,.3],[.45,.010,.3],[PI-.45,.010,.3]],n:44,sem:60+i+s*3});
   placa(h,p,{eixo:'x',s,em:X(om)-.075,h:.08*g,cy:om.y+.004,cz:om.z,R:(a,v)=>lerp(.075,.112,v)*g,folga:.006,abre:.006,bojo:.008,ini:.35,fim:PI-.35,crista:[[PI/2,.02,.3]],n:30,sem:70+s});
   for(let i=0;i<(s>0?3:1);i++)espinho(p,[s*(X(om)-.03+i*.052),om.y+.168-i*.012,om.z],[0,0,-s*(.28+i*.3)],.026-i*.004,s>0?.15-i*.03:.08,.018);
   for(let i=2;i>=0;i--){const x=X(om)+.135+i*.032;placa(h,p,{eixo:'x',s,em:x,h:.045,cy:om.y,cz:om.z,lim:.13,tipos:[0,1],folga:.010,abre:.005,bojo:.003,pontas:[[PI/2,.012,.6]],n:36,sem:75+i+s})}h.veste(L+'UpperArm',p,.0016)}
  {const p=new Peca;placa(h,p,{eixo:'x',s,em:X(ct)+.012,h:.10,...C0(X(ct)),lim:.13,tipos:[0,1],folga:.018,abre:.004,bojo:.016,pontas:[[PI/2,.03,.6]],crista:[[PI/2,.018,.35]],n:36,sem:80+s});
   for(let i=3;i>=0;i--){const x=X(ct)+.092+i*.045;placa(h,p,{eixo:'x',s,em:x,h:.062,...C0(x),lim:.12,tipos:[0],folga:.014,abre:.010-i*.001,bojo:.004,pontas:[[PI/2,.022,.55],[-PI/2,.010,.5]],crista:[[PI/2,.012,.24]],n:36,sem:84+i+s})}
   espinho(p,[s*(X(ct)-.012),ct.y+.078,ct.z-.02],[-.35,0,s*.75],.022,.10);// lâminas do antebraço
   for(let i=0;i<3;i++)p.aco(chapa(t=>{t.moveTo(0,0);t.lineTo(-.018,.055-i*.008);t.lineTo(.045,.004);t.lineTo(.05,-.01);t.lineTo(0,-.012)},.010,.003),(x,y)=>C(ACO.escuro).lerp(C(ACO.fio),clamp(y*16)),[s*(X(ct)+.09+i*.05),ct.y+.062-i*.004,ct.z-.035],[-.6,0,0],[s,1,1]);h.veste(L+'LowerArm',p,.0016)}
  {const d=r[L+'MiddleProximal'],p=new Peca;for(let i=0;i<3;i++)placa(h,p,{eixo:'x',s,em:X(mo)+.018+i*.026,h:.036,cy:mo.y+.004,cz:mo.z+.004,lim:.07,tipos:[0],folga:.006,abre:.004,bojo:.002,ini:.25,fim:PI-.25,pontas:[[PI/2,.008,.7]],n:16,sem:95+i});for(let i=0;i<4;i++)p.aco(gema(.013,.012,.011),ACO.claro,[s*(X(d)+.004),d.y+.014,d.z+.034-i*.024]);h.veste(L+'Hand',p,.0012)}}}
