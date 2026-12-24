import * as T from 'three';
import{mergeGeometries}from'three/addons/utils/BufferGeometryUtils.js';
import{ESTOURO}from'./luta.js';
import{V,C,clamp,lerp,suave}from'./base.js';
import{marcaFx}from'./brilho.js';
import{corpo,riscos}from'./magia.js';import{gotas,brasas}from'./sangue.js';
/* Veredito Final: a cena do poder do Kael. Ele crava a espada, encara, arranca a lâmina do chão e ergue; em volta dela
   nasce a mesma espada, do tamanho de uma torre, e as duas descem juntas. Mesma forma da cena da Morgana (coroa.js):
   tudo é função do tempo do movimento. */
export const CORTE=3.42,GOLPE=3.5,SOLTA=4.42,FALA=[.12,2.0],NOME={t:[2.24,3.08],nome:'Veredito Final',ja:'最終判決'};
const passa=(t,a,b)=>suave(clamp((t-a)/(b-a)));
export const PLANOS=[
 // 1. crava a espada: a câmera cai junto
 {p:[[0,1.5,66,10,5.8,38,0,0,0],[.3,1.05,44,-5,3.5,46,0,0,10],[.9,1.1,26,-7,3.0,43,0,0,6],[1.02,1.15,18,-5,2.6,42,0,0,2]]},
 // 2. levanta os olhos
 {p:[[1.02,.0,-66,8,1.25,27,0,0,-12],[1.14,.0,-46,14,.98,24,0,0,-8],[1.42,.0,-38,15,.88,22,0,0,-5]],cab:1},
 // 3. arranca a lâmina e ergue, com a câmera rente ao chão
 {p:[[1.42,.85,-74,-3,3.9,50,0,0,12],[1.72,1.3,-42,-9,4.0,54,0,0,-8],[2.2,2.0,-6,-13,4.8,52,0,0,-4]]},
 // 4. a torre de aço nasce em cima dele
 {p:[[2.2,3.4,-26,-12,9.5,46,0,0,-10],[2.42,6.2,-13,-17,16.5,46,0,0,-5],[3.2,6.5,-4,-16,15.6,45,0,0,-3]]},
 // 5. vem para cima da câmera
 {p:[[3.2,2.9,16,-10,7.4,56,0,0,12],[3.42,2.1,5,-5,4.6,68,0,0,-8]]},
 // 6. o impacto
 {p:[[3.42,1.1,50,4,6.2,50,0,1.8,12],[3.6,1.15,54,5,6.4,50,0,2,11],[3.86,1.4,64,9,10.2,42,0,2.6,3],[4.5,1.4,80,10,10.4,35,0,2.6,0]]}];
const RIT=[[0,1.25],[.28,1.35],[.38,.7],[.7,1.25],[1.02,1.1],[1.4,1.1],[1.5,.85],[1.68,1.35],[2.12,1.25],[2.3,.85],[2.9,.85],[3.14,1.2],[3.28,1.5],[3.46,1.4],[3.52,.28],[3.74,.36],[3.92,1.1],[4.4,1.35],[4.7,1.5]];
export const ritmoPoder=t=>{if(t>=4.7)return 1.5;let i=0;while(t>RIT[i+1][0])i++;const a=RIT[i],b=RIT[i+1];return lerp(a[1],b[1],suave((t-a[0])/(b[0]-a[0])))};
export const faixaEm=t=>{for(const c of[1.02,2.2]){const u=(t-c+.085)/.2;if(u>0&&u<1)return u}return-1};
export const quadroEm=t=>t>=GOLPE&&t<GOLPE+.034;
export const silPoder=t=>t>1.02&&t<1.42?.6*(1-passa(t,1.14,1.4)*.5):t>2.2&&t<3.2?.5:0;
export const olhosPoder=t=>t<.35?passa(t,.1,.3):t<1.1?1:t<1.3?1-passa(t,1.12,1.24):0;
export const rostoPoder=()=>({angry:.95});
export const auraPoder=t=>t<1.02?.6:t<1.42?.2:t<3.3?1.25:t<4?1.1:.5;
export const corteEm=t=>t<CORTE||t>CORTE+.3?-1:(t-CORTE)/.3;
export const noitePoder=t=>t<GOLPE?passa(t,.1,.45):0;
export const luaDoCeu=()=>1;
const R3=`float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float r3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const TAM=7.4;
export class Lamina{
 constructor(fx){this.fx=fx;this.ac=0;const u=this.u={tm:{value:0},f:{value:0},k:{value:0},c:{value:0},cor:{value:C('#ff3048')}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:true,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:'varying vec3 l,n,e;varying float wy;void main(){l=position;vec4 w=modelMatrix*vec4(position,1.);wy=w.y;vec4 q=viewMatrix*w;e=-q.xyz;n=mat3(viewMatrix)*mat3(modelMatrix)*normal;gl_Position=projectionMatrix*q;}',fragmentShader:`varying vec3 l,n,e;varying float wy;uniform float tm,f,k,c;uniform vec3 cor;${R3}
void main(){if(l.y<.17||wy<.0)discard;float h=(l.y-.17)/1.56;float a=r3(l*vec3(16.,7.,16.)-vec3(0.,tm*.7,0.)),b=r3(l*vec3(44.,18.,44.)+vec3(0.,tm*1.6,3.));float g=f<1.?r3(l*vec3(52.,22.,52.)+7.)*.7+b*.3:a*.65+b*.35;
// nasce de baixo para cima com a borda em brasa, e no fim se desfaz em cinza
float fr=k*1.25-h-(g-.5)*.22;if(fr<0.||g<(1.-f)*1.05-.04)discard;float bo=exp(-fr*22.)*step(k,.99)+smoothstep(.09,0.,g-(1.-f)*1.05)*step(f,.98);
float rim=pow(1.-abs(dot(normalize(n),normalize(e))),2.2);float ve=1.-smoothstep(0.,.05,abs(a-.5));vec3 q=mix(vec3(.05,.004,.012),cor*.34,smoothstep(.3,.8,g)*.7);q+=cor*ve*(.55+.35*sin(tm*9.+l.y*14.))+mix(cor,vec3(1.,.82,.72),.5)*rim*.8+mix(cor,vec3(1.,.9,.8),.7)*bo*1.5;gl_FragColor=vec4(q,.94);}`});
  const o=this.o=marcaFx(new T.Mesh(new T.PlaneGeometry(1,1),m));o.frustumCulled=false;o.renderOrder=2;o.visible=false;fx.cena.add(o)}
 // a forma vem da espada que ele está usando
 monta(h){const a=h.gArma?.children[0];if(!a||a==this.de)return;this.de=a;a.updateMatrixWorld(true);const inv=a.matrixWorld.clone().invert(),gs=[];a.traverse(x=>{if(!x.isMesh||x.material.isOutline||x.isSprite||x.material.isShaderMaterial&&!x.material.isMToonMaterial)return;let g=x.geometry.clone();for(const k of Object.keys(g.attributes))if(!/^(position|normal)$/.test(k))g.deleteAttribute(k);if(g.index)g=g.toNonIndexed();if(!g.attributes.normal)g.computeVertexNormals();gs.push(g.applyMatrix4(new T.Matrix4().multiplyMatrices(inv,x.matrixWorld)))});if(gs.length){this.o.geometry.dispose();this.o.geometry=mergeGeometries(gs)}}
 // em pé acima dele, larga para a câmera; na descida vira o fio para a frente e cai inteira
 poe(t,cam,h){const o=this.o,u=this.u;this.monta(h);u.cor.value=this.fx.cor;u.k.value=passa(t,2.12,2.62);u.f.value=t<GOLPE+.4?1:1-clamp((t-GOLPE-.4)/.55);o.visible=t>2.12&&t<GOLPE+.95;if(!o.visible)return;
  const y=h.raiz.rotation.y,fz=V(Math.sin(y),0,Math.cos(y)),la=V(fz.z,0,-fz.x),e=(t<3.24?lerp(90,104,passa(t,2.95,3.24)):lerp(104,-3.5,Math.pow(clamp((t-3.24)/.26),1.9)))*Math.PI/180,Y=fz.clone().multiplyScalar(Math.cos(e)).setY(Math.sin(e)),D=fz.clone().multiplyScalar(Math.sin(e)).setY(-Math.cos(e)),v=(1-passa(t,2.98,3.22))*Math.PI/2,X=D.clone().multiplyScalar(Math.cos(v)).addScaledVector(la,Math.sin(v)),Z=X.clone().cross(Y),m=h.o.rightHand.getWorldPosition(this.pm??=V());
  o.quaternion.setFromRotationMatrix((this.mt??=new T.Matrix4).makeBasis(X,Y,Z));const s=TAM*(1+.03*Math.sin(t*30)*passa(t,2.7,3));o.scale.set(s*1.15,s,s*1.3);o.position.copy(m).addScaledVector(Y,1-.2*s)}
 passo(t,dt,h){this.u.tm.value+=dt;if(!(dt>0)||t>CORTE)return;const fx=this.fx,p=h.raiz.position,ergue=t>1.5&&t<2.7;this.ac+=dt*(ergue?80:t<1.42?40:26)*fx.dens;while(this.ac>1){this.ac--;const a=Math.random()*6.283,s=Math.sin(a),c=Math.cos(a),cor=fx.cor.clone().lerp(C('#ffb27a'),Math.random()*.6);
   if(ergue){const r=1.4+Math.random()*4,w=3+Math.random()*3;fx.part.poe({p:V(p.x+s*r,.05,p.z+c*r),v:V(c*w,3+Math.random()*4,-s*w),puxa:V(p.x,3+Math.random()*7,p.z),fp:9,vida:.6+Math.random()*.5,tam:.09+Math.random()*.12,tam1:.02,tipo:Math.random()<.6?6:0,cor,ar:1.1,g:0,reto:1})}
   else{const r=.4+Math.random()*3;fx.part.poe({p:V(p.x+s*r,t>2.2?Math.random()*9:.05,p.z+c*r),v:V(s*.3,.8+Math.random()*2.2,c*.3),vida:.7+Math.random()*.9,tam:.03+Math.random()*.07,tam1:.008,tipo:0,cor,ar:.6,g:-.8,onda:.3})}}}
 apaga(){this.o.visible=false}
 evento(n,o,h,som,campo){const fx=this.fx,p=h.raiz.position.clone(),y=h.raiz.rotation.y,f=V(Math.sin(y),0,Math.cos(y)),em=(d,a=0)=>p.clone().addScaledVector(f,d).setY(a);
  if(n=='crava'){som.bate(2.2);som.varre(900,70,1.2,.24,{q:.5,sobe:.01,solta:.6});for(const[q,v]of[[36.7,.14],[55,.08],[73.4,.06]])som.tom('sawtooth',q,q*.98,3.4,v*.6,{sobe:.2});campo.sopra();fx.treme(.45);h.gel(-2.4,.8,0);fx.disco('onda',{pos:em(.6,.04),raio:5.5,dur:.7});fx.disco('fenda',{pos:em(.6,.03),raio:2.6,dur:2.2,k0:Math.random()});gotas(fx,em(.6,.2),14,5);fx.fumaca(p,12,3.4,'#6b5a5c',.6)}
  if(n=='olhar'){som.tom('sine',58,46,.6,.3,{sobe:.01});som.sino([233,311],.05,.8)}
  if(n=='arranca_lamina'){som.saca();som.bate(1.3);campo.sopra();h.gel(2,-1.2,0);fx.treme(.25);riscos(fx,em(.7,.2),16,9,V(0,1.2,0));brasas(fx,em(.6,.2),14,3)}
  if(n=='invoca'){som.varre(120,1600,1.0,.36,{q:.7,sobe:.7,solta:.12});for(const[q,v]of[[55,.12],[82.4,.09],[110,.07],[165,.04]])som.tom('sawtooth',q,q*1.01,1.5,v*.6,{sobe:.35});campo.sopra();h.gel(3.4,0,0);fx.treme(.3);fx.linhas=.5;fx.disco('onda',{pos:em(0,.04),raio:6,dur:.8});fx.disco('fenda',{pos:em(0,.03),raio:3,dur:1.8,k0:Math.random()});fx.fumaca(p,14,4,'#6b5a5c',.7)}
  if(n=='corte')som.sopro(3,.7);
  // a linha inteira do chão abre na frente dele, até onde a lâmina alcança
  if(n=='impacto'){fx.treme(1);fx.linhas=1.1;fx.escuro=.45;for(let i=0;i<6;i++){const d=1.6+i*1.9;fx.depois(i*.018,()=>{fx.disco('fenda',{pos:em(d,.03),raio:2.5,dur:2.4,k0:Math.random()});fx.disco('talho',{pos:em(d,.035),raio:2.3,dur:2,giro:y+Math.PI/2,k0:Math.random()});fx.espinhos(em(d),4,1.2,1.5);gotas(fx,em(d,.3),9,7.5,V(0,1,0));fx.fumaca(em(d),4,3.4,'#7a6668',.8)})}for(const l of[1,-1])for(let i=0;i<3;i++)fx.disco('crescente',{pos:em(2+i*3.2,.9).addScaledVector(V(f.z,0,-f.x),l*.6),raio:1.3,dur:.5,chao:false,rot:[0,y-Math.PI/2+l*1.57,0],anda:(m,t,dt)=>m.position.addScaledVector(V(f.z,0,-f.x),l*dt*9*(1-t*.6))});fx.disco('onda',{pos:em(4,.04),raio:8,dur:.8});riscos(fx,em(3,.5),26,14)}
  if(n=='eclipse'){fx.depois(ESTOURO,()=>{for(let i=0;i<4;i++)corpo(fx,'pilar',{pos:em(2.4+i*2.6,0),raio:.7,alto:4+Math.random()*2,dur:.6});fx.linhas=.8})}
  if(n=='gel')h.gel(o.s||0,o.x||0,o.z||0)}
}
export{Lamina as Cena};
