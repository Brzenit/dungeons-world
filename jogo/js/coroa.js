import * as T from 'three';
import{ESTOURO}from'./luta.js';
import{V,C,clamp,lerp,suave}from'./base.js';
import{marcaFx}from'./brilho.js';
import{riscos,raios,borboletas}from'./magia.js';
/* Coroa da Meia-noite: a cena do poder da Morgana. Crava a foice e a noite fecha, os olhos abrem, ela sobe levando a luz
   do campo na lâmina, a lua vira eclipse e ganha uma coroa, e tudo desce junto num corte só.
   Tudo aqui é função do tempo do movimento, então dá para pausar, voltar e adiantar. */
export const CORTE=4.4,GOLPE=4.6,SOLTA=5.62,FALA=[.1,3.6],NOME={t:[2.58,3.22],nome:'Coroa da Meia-noite',ja:'真夜中の冠'};
const passa=(t,a,b)=>suave(clamp((t-a)/(b-a)));
/* [t, altura do alvo, yaw, pitch, distância, lente, alvo para a esquerda dela, alvo para a frente dela, inclinação da câmera]
   cada plano entra correndo, freia e já sai na direção do próximo: o corte cai no meio do movimento */
export const PLANOS=[
 // 1. crava a foice: a câmera despenca junto e para torta, perto do chão
 {p:[[0,1.25,84,8,5.4,38,0,0,0],[.32,1.0,54,-7,3.2,46,0,0,-11],[.86,1.12,34,-8,2.75,44,.03,0,-8],[1.02,1.2,20,-6,2.3,42,.03,0,-3]]},
 // 2. só os olhos
 {p:[[1.02,.05,30,-4,.74,27,0,0,13],[1.14,.045,13,-2,.56,24,0,0,8],[1.48,.045,6,-1,.49,22,0,0,5]],cab:1},
 // 3. sobe girando, e a câmera dá a volta para o outro lado
 {p:[[1.48,.8,74,-3,3.3,50,0,0,-12],[1.78,1.4,34,-9,3.4,54,0,0,9],[2.2,2.35,-18,-9,4.0,50,0,0,6],[2.52,2.85,-52,-6,4.8,46,0,0,-4]]},
 // 4. chega na pose de uma vez e segura
 {p:[[2.52,2.95,-58,-4,4.9,44,-.3,0,-16],[2.74,2.96,2,-6,6.0,35,-.75,0,-7],[3.3,3.0,-5,-4,5.35,33,-.72,0,-4],[3.36,3.0,-9,-4,5.0,34,-.7,0,-4]]},
 // 5. o sorriso
 {p:[[3.36,.05,52,6,1.42,30,0,0,14],[3.5,.055,30,3,1.2,27,0,0,8],[3.92,.05,19,1,1.06,25,0,0,5],[4.0,.05,15,0,.98,26,0,0,4]],cab:1},
 // 6. pendura no ar, e aí ela vem com tudo para cima da câmera
 {p:[[4.0,3.12,30,-9,4.3,40,0,0,-13],[4.18,3.14,17,-8,3.7,42,0,0,-7],[4.4,2.8,2,-4,1.5,66,0,0,12]]},
 // 7. o impacto: perto e torta, empurrada para trás pela onda
 {p:[[4.4,1.0,46,2,5.0,50,0,1.2,-12],[4.62,1.05,50,3,5.0,50,0,1.2,-12],[4.86,1.2,60,6,7.7,42,0,1.35,-4],[5.7,1.2,78,8,7.8,35,0,1.4,0]]}];
// velocidade do tempo: corre na subida, segura na pose, pendura antes de cair e pesa depois do golpe
const RIT=[[0,1.15],[.3,1.25],[.42,.8],[.7,1.15],[1.02,1.05],[1.46,1.05],[1.6,.8],[1.75,1.35],[2.4,1.45],[2.68,1.1],[2.86,.62],[3.16,.7],[3.3,1.25],[3.42,1.1],[3.6,.95],[3.92,1.0],[4.02,.62],[4.17,.5],[4.24,1.3],[4.4,1.5],[4.58,1.35],[4.64,.3],[4.84,.38],[5.0,1.05],[5.4,1.2],[5.7,1.5]];
export const ritmoPoder=t=>{if(t>=5.7)return 1.5;let i=0;while(t>RIT[i+1][0])i++;const a=RIT[i],b=RIT[i+1];return lerp(a[1],b[1],suave((t-a[0])/(b[0]-a[0])))};
// faixa que varre a tela nas duas trocas mais secas: entra antes do corte e sai depois
export const faixaEm=t=>{for(const c of[1.02,3.36]){const u=(t-c+.085)/.2;if(u>0&&u<1)return u}return-1};
// quadro de impacto: um instante só em duas cores, no acerto
export const quadroEm=t=>t>=GOLPE&&t<GOLPE+.034;
// lua: [força, tamanho na tela (1 = meia altura), eclipse, coroa, desvio x, desvio y a partir do peito dela]
export const luaEm=t=>t<1.6||t>CORTE+.06?[0,.4,0,0,0,0]:t<2.52?[passa(t,1.62,2.0),lerp(.3,.58,passa(t,1.6,2.52)),0,0,.06,.1]:t<3.36?[1,lerp(.5,.56,passa(t,2.52,3.36)),passa(t,2.62,3.02),passa(t,2.94,3.22),0,-.02]:t<4.0?[1,lerp(.7,.76,passa(t,3.36,4)),1,1,.55,1.25]:[1,lerp(.52,.95,Math.pow(clamp((t-4)/.4),2)),1,1,0,-.02];
// silhueta contra a lua, e penumbra no close dos olhos
export const silPoder=t=>t>1.02&&t<1.48?.72*(1-passa(t,1.2,1.48)*.4):t>2.52&&t<3.36?.88*(1-passa(t,2.7,2.92)):0;
// abre em dois tempos: uma fresta, e depois o olhar inteiro. No close do sorriso, uma piscada lenta enquanto vira
export const olhosPoder=t=>t<.35?passa(t,.12,.35):t<1.16?1:t<1.6?1-.62*passa(t,1.16,1.24)-.38*passa(t,1.28,1.4):t>3.38&&t<3.7?.74*passa(t,3.38,3.47)*(1-passa(t,3.49,3.66)):0;
export const rostoPoder=t=>t<1.1?{relaxed:.35}:t<1.6?{angry:.42}:t<2.5?{angry:.3}:t<3.98?{relaxed:t<3.36?.45:.9,angry:.16}:{angry:.95};
export const auraPoder=t=>t<1.02?.32:t<1.48?.03:t<2.52?.4:t<3.36?.24:t<3.96?.03:t<4.5?.6:.3;
// corte na tela: de 0 a 1; fora disso não aparece
export const corteEm=t=>t<CORTE||t>CORTE+.3?-1:(t-CORTE)/.3;
export const noitePoder=t=>t<GOLPE?passa(t,.3,.75):0;
export const luaDoCeu=t=>t<GOLPE?1-passa(t,1.02,1.1):passa(t,5.4,6.2);

const RU=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return rn(p)*.5+rn(p*2.1+3.)*.27+rn(p*4.3+7.)*.15+rn(p*8.7)*.08;}`;
const FUNDO=3.4;
export class Coroa{
 constructor(fx){this.fx=fx;const u=this.u={tm:{value:0},f:{value:0},k:{value:0},c:{value:0},cor:{value:C('#b45cff')}};
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float tm,f,k,c;uniform vec3 cor;${RU}
void main(){vec2 u=v*${FUNDO.toFixed(1)};float r=length(u);if(r>3.3)discard;float an=atan(u.x,u.y);vec3 cl=vec3(0.);float al=0.;
// véu de nuvem escura rodando em volta
if(r>.98){float giro=an+r*.55-tm*.10;float nu=fb(vec2(sin(giro)*2.4+r*.6,cos(giro)*2.4-tm*.05));float ve=smoothstep(.38,.72,nu)*exp(-max(r-1.,0.)*.95)*(1.-smoothstep(2.2,3.3,r))*smoothstep(.02,.75,r);cl=mix(vec3(.30,.10,.62),cor,smoothstep(.55,.8,nu))*ve*(.16+.12*k);al=ve*.2;}
// a lua, com mares e crateras
float cr2=.5;vec3 mo=vec3(0.);float d=1.-smoothstep(.992,1.002,r);if(r<1.9)cr2=fb(u*5.);if(r<1.01){float cr=fb(u*2.1+4.);mo=mix(vec3(1.,.95,.98),vec3(.60,.42,.86),smoothstep(.36,.64,cr))*(.62+.24*cr2);
vec2 q=u-vec2(mix(2.3,0.,k),mix(.9,0.,k));float so=1.-smoothstep(.985,1.03,length(q));mo=mix(mo,vec3(.030,.004,.065)+cor*.05*cr2,so);}
// anel de fogo e coroa solar em fios
float ra=.55+.6*rn(vec2(an*9.,tm*.5))*rn(vec2(an*23.,3.-tm*.3))*2.;float co=exp(-max(r-1.,0.)*mix(6.5,4.6,k)/ra)*step(.995,r);float bo=smoothstep(.955,1.,r)*(1.-smoothstep(1.,1.035,r));
// a coroa: cinco pontas de luz sobre o eclipse, com uma joia em cada uma
float pt=0.,jo=0.,li=0.;for(int i=0;i<5;i++){float x=float(i)-2.,a0=x*.40,h=(i==2?.74:(i==1||i==3)?.52:.40)*c;float da=(an-a0)*max(r,1.),w=.17*(1.-clamp((r-1.02)/max(h,.001),0.,1.));float den=step(1.02,r)*step(r,1.02+h);pt=max(pt,den*(1.-smoothstep(w-.012,w,abs(da))));li=max(li,den*smoothstep(w-.035,w-.008,abs(da))*(1.-smoothstep(w-.004,w+.008,abs(da))));vec2 g=u-vec2(sin(a0),cos(a0))*(1.07+h);float jd=abs(g.x)*1.5+abs(g.y);jo=max(jo,(1.-smoothstep(.05,.062,jd))*step(.6,c));jo=max(jo,exp(-length(g)*13.)*.55*smoothstep(.6,1.,c));}
float ar=(1.-smoothstep(.022,.034,abs(r-1.045)))*smoothstep(1.02,.94,abs(an))*c;
vec3 o=cl;o+=mo*d;o+=mix(cor,vec3(1.,.84,1.),.3+k*.35)*co*mix(.42,.72,k);o+=vec3(1.,.9,1.)*bo*k*.95;o+=mix(cor,vec3(1.,.8,1.),.35)*pt*(.55+.35*cr2);o+=vec3(1.,.93,1.)*(li*1.1+ar*1.2+jo*1.5);
al=max(al,d);al=max(al,co*.35);al=max(al,pt*.75);gl_FragColor=vec4(o*f,clamp(al,0.,1.)*f);}`});
  const o=this.o=marcaFx(new T.Mesh(new T.PlaneGeometry(2,2),m));o.frustumCulled=false;o.renderOrder=1;o.visible=false;fx.cena.add(o);this.ac=0}
 // presa na lente: do tamanho certo em qualquer plano, sempre atrás dela
 poe(t,cam,h){const[f,tam,k,c,x,y]=luaEm(t),o=this.o;o.visible=f>.002;if(!o.visible)return;const u=this.u;u.f.value=f;u.k.value=k;u.c.value=c;const d=this.d??=V(),r=this.r??=V(),s=this.s??=V(),q=h.o.chest.getWorldPosition(this.q??=V()).sub(cam.position);cam.updateMatrixWorld();cam.matrixWorld.extractBasis(r,s,d);const z=Math.max(.3,-q.dot(d)),D=z+5.5,m=Math.tan(cam.fov*Math.PI/360)*D;/* na mesma linha da lente até o peito dela */o.position.copy(cam.position).addScaledVector(q,D/z).addScaledVector(r,x*m).addScaledVector(s,y*m);o.quaternion.copy(cam.quaternion);o.scale.setScalar(tam*m*FUNDO)}
 // a luz do campo corre para a lâmina enquanto ela sobe
 passo(t,dt,h){this.u.tm.value+=dt;if(!(dt>0)||t<.4||t>CORTE)return;const fx=this.fx,P=fx.part,p=h.raiz.position,sobe=t>1.6&&t<2.7;this.ac+=dt*(sobe?70:t<1.02?22:t>2.7&&t<3.36?12:0)*fx.dens;const alvo=sobe?fx.ponta(h):null;
  while(this.ac>1){this.ac--;const a=Math.random()*6.283,s=Math.sin(a),c=Math.cos(a),cor=Math.random()<.45?C('#ffffff'):C('#c45cff').lerp(C('#ff9af0'),Math.random()*.6);
   if(sobe){const r=1.6+Math.random()*3.2,w=4+Math.random()*3;P.poe({p:V(p.x+s*r,.1+Math.random()*1.6,p.z+c*r),v:V(c*w,2+Math.random()*3,-s*w),puxa:alvo.clone(),fp:15,vida:.5+Math.random()*.4,tam:.07+Math.random()*.1,tam1:.02,tipo:Math.random()<.6?6:0,cor,ar:1.2,g:0,reto:1})}
   else{const r=.5+Math.random()*2.6;P.poe({p:V(p.x+s*r,t>2?1.4+Math.random()*3.4:.05,p.z+c*r),v:V(s*.25,.5+Math.random()*1.5,c*.25),vida:.7+Math.random()*.8,tam:.03+Math.random()*.06,tam1:.008,tipo:Math.random()<.3?2:0,cor,ar:.7,g:-.7})}}}
 apaga(){this.o.visible=false}
 evento(n,o,h,som,campo){const fx=this.fx,p=h.raiz.position.clone(),chao=y=>p.clone().setY(y);
  const ry=h.raiz.rotation.y,f=V(Math.sin(ry),0,Math.cos(ry)),atras=(l,d,y)=>p.clone().addScaledVector(f,-d).add(V(f.z*l,0,-f.x*l)).setY(y);
  // regra da cena: uma ideia por vez, e nada de luz entre a câmera e ela
  if(n=='crava'){som.anoitece();som.bate(1.4);campo.sopra();fx.treme(.3);h.gel(-2.2,.8,0);fx.disco('onda',{pos:chao(.04),raio:5,dur:.8});fx.disco('fenda',{pos:chao(.03),raio:1.7,dur:1.5,k0:Math.random()})}
  if(n=='olhar'){som.sino([1568,2349,3136],.05,1.1);const c=h.o.head.getWorldPosition(V()),l=V(f.z,0,-f.x);fx.disco('estrela',{pos:c.addScaledVector(f,.13).addScaledVector(l,.035).add(V(0,.055,0)),raio:.075,dur:.32,chao:false})}
  if(n=='sobe'){som.subida();campo.sopra();h.gel(4.4,-2.2,0);fx.treme(.3);fx.linhas=.45;fx.disco('onda',{pos:chao(.04),raio:4,dur:.7});riscos(fx,atras(0,.8,.3),10,9,V(0,1.1,0));borboletas(fx,atras(0,.9,1),7,2.4)}
  if(n=='coroa'){som.coroa();fx.treme(.18);borboletas(fx,atras(0,1.2,2.6),7,2.6);for(const l of[-3.6,3.9])raios(fx,atras(l,4.5,0),1,.1,5)}
  if(n=='mergulha'){som.sopro(2.2,.8);h.gel(3,0,-2.8);fx.linhas=.7;fx.depois(.2,()=>fx.vultos.tira(h,fx.cor,.22))}
  // um corte em pé, a rachadura e a onda: o golpe se lê, e ela continua aparecendo
  if(n=='impacto'){const q=p.clone().addScaledVector(f,1.5);fx.treme(.85);fx.linhas=1;fx.escuro=.4;fx.disco('onda',{pos:q.clone().setY(.04),raio:5.4,dur:.7});fx.disco('fenda',{pos:q.clone().setY(.03),raio:4,dur:2.1,k0:Math.random()});fx.disco('talho',{pos:q.clone().addScaledVector(f,.8).setY(.034),raio:3.6,dur:1.8,giro:ry,k0:Math.random()});fx.disco('crescente',{pos:q.clone().setY(1.5),raio:1.9,dur:.7,chao:false,rot:[0,ry-Math.PI/2,0],anda:(m,t,dt)=>m.position.addScaledVector(f,dt*7*(1-t*.6))});riscos(fx,q.clone().setY(.4),12,10);fx.espinhos(q.clone().addScaledVector(f,1.4),6,1.5,1.4)}
  if(n=='eclipse'){const q=p.clone().addScaledVector(f,2.9).setY(1.15);fx.escuro=.35;fx.depois(ESTOURO,()=>{fx.disco('onda',{pos:q.clone().setY(.04),raio:6.5,dur:.8});fx.disco('estrela',{pos:q.clone(),raio:2.6,dur:.4,chao:false});riscos(fx,q,24,14);borboletas(fx,q,16,4.4);fx.linhas=.6})}
  if(n=='corta_lua'){som.calaCena();som.corta()}
  if(n=='gel')h.gel(o.s||0,o.x||0,o.z||0);if(n=='vulto')fx.vultos.tira(h,fx.cor,o.v||.34)}
}
export{Coroa as Cena};
