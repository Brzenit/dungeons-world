import{V,clamp,lerp,suave}from'./base.js';
import{voz}from'./vozes.js';
/* Chegada da Morgana: a cena que toca quando a carta dela é escolhida.
   As falas são em japonês e a voz é a que está em uso no menu (vozes.js); todas têm os mesmos tempos. */
// t: quando a fala começa na cena, f: quando a legenda sai, a e d: o trecho do arquivo de voz
export const FALAS=[{t:1.95,f:4.15,a:.15,d:2.4,ja:'私を呼んだのは、あなた？',pt:'Foi você quem me chamou?'},{t:6.16,f:10.65,a:3.42,d:4.6,ja:'我が名はモルガナ。虚ろなる階の、女王。',pt:'Meu nome é Morgana. A rainha do Andar Vazio.'},{t:10.95,f:13.65,a:8.95,d:2.85,ja:'月さえも、私に跪くのよ。',pt:'Até a lua se ajoelha diante de mim.'}];
// risadinha do sorriso: sai do pacote de falas de combate dela
export const RISO={t:13.86,fala:'e3'};
const VG={a:'aa',i:'ih',u:'ou',e:'ee',o:'oh'},ABRE={a:.55,i:.5,u:.55,e:.5,o:.55};
export const falando=t=>FALAS.find(f=>t>=f.t-.08&&t<f.f);
export const boca=t=>{const f=falando(t);return f?bocaDe(voz.v.boca,t-f.t+f.a):null};
export const bocaDe=(b,t)=>{let v='-';for(const[s,c]of b){if(s>t+.03)break;v=c}return VG[v]?[VG[v],ABRE[v]]:v=='n'?['ih',.18]:null};
/* ---------- o que aparece em cada instante ---------- */
const passa=(t,a,b)=>suave(clamp((t-a)/(b-a)));
export const SURGE=1.34,FOICE=4.5;
// torre: um fio de luz avisa, a rajada cai em um décimo de segundo, respira e estoura quando ela pousa
export const torreEm=t=>{if(t<.5||t>4.6)return{R:.1,forca:0,frente:40,rasga:0};if(t<1.06)return{R:.035+.03*passa(t,.9,1.06),forca:passa(t,.5,.62)*(.75+.25*Math.sin(t*70)),frente:0,rasga:0};const cai=clamp((t-1.06)/.085),ab=1-Math.exp(-(t-1.1)*7),so=1+.07*Math.exp(-(t-1.12)*3)*Math.sin((t-1.12)*24)+.018*Math.sin(t*9),fe=passa(t,3.55,3.84),es=clamp((t-3.84)/.6);
 return{R:(.12+.9*ab*so)*(1-.42*fe)+(es>0?2.6*(1-Math.pow(1-es,3)):0),forca:es>0?Math.pow(1-es,1.2):1,frente:cai<1?44*(1-cai):0,rasga:es>0?.15+.85*es:0}};
// silhueta: [força, altura até onde a cor já voltou]
export const silEm=t=>t<SURGE-.1||t>4.5?[0,0]:[1,t<3.84?-1:-.1+2.3*suave(clamp((t-3.84)/.55))];
/* ---------- câmera ----------
   em volta dela: yaw 0 é de frente, positivo é o lado esquerdo dela. Entre dois planos a câmera corta.
   [t, altura do alvo, yaw, pitch, distância, lente, alvo para o lado esquerdo dela] */
const PLANOS=[
 // 1. o campo vazio, a luz chega
 {p:[[0,1.5,-34,-3,8.2,40,0],[1.0,1.8,-30,-5,7.4,40,0],[1.2,2.2,-29,-7,7.9,44,0],[1.9,1.9,-26,-7,7.0,42,0]]},
 // 2. de baixo, entrando na luz até a silhueta
 {p:[[1.9,1.95,20,-13,5.0,36,0],[2.5,1.65,13,-11,3.9,35,0],[3.1,1.5,7,-9,3.2,34,0]]},
 // 3. só os olhos acesos no escuro
 {p:[[3.1,.1,20,-4,1.15,26,0],[3.62,.06,8,-2,1.0,25,0]],cab:1},
 // 4. pousa, a luz estoura, ela levanta
 {p:[[3.62,1.0,-30,-5,4.6,38,0],[3.9,.75,-26,-3,4.0,40,0],[4.25,.8,-18,-2,3.5,38,0],[4.62,1.0,-8,-2,3.3,36,-.1]]},
 // 5. o braço estendido, a terra racha e a foice sobe na mão dela
 {p:[[4.62,.95,-34,-7,3.0,42,-.34,0,-6],[4.88,.98,-28,-9,2.7,44,-.36,0,-8],[5.12,1.22,-22,-10,2.9,46,-.34,0,-5],[5.4,1.2,-16,-7,3.2,42,-.24,0,0]]},
 // 6. gira no ar e desliza no pouso
 {p:[[5.4,1.2,-30,-5,3.3,43,-.1],[5.95,1.75,-4,-8,4.4,43,0],[6.36,1.05,14,-4,3.9,40,0],[6.7,.8,24,-1,3.1,36,.05],[7.02,1.1,26,-3,3.3,36,0]]},
 // 7. crava a foice e a câmera abre com o nome
 {p:[[7.02,1.32,14,-6,2.2,34,0],[7.46,1.3,12,-6,2.0,34,0],[7.9,1.2,14,-5,3.3,36,-.5],[9.2,1.16,17,-4,3.6,35,-.66],[10.8,1.18,20,-3,3.7,34,-.66]]},
 // 8. o rosto: a última fala e o sorriso
 {p:[[10.8,.0,34,3,1.3,25,0],[12.2,.0,26,2,1.16,25,0],[13.6,.0,18,1,1.05,25,0],[15.2,.0,15,0,1.0,25,0]],cab:1}];
const ps=(P,t)=>{let i=0;while(i<P.length-2&&t>P[i+1][0])i++;const a=P[i],b=P[i+1],u=clamp((t-a[0])/(b[0]-a[0])),h=b[0]-a[0];const z=P[i-1],w=P[i+2];return a.map((v,k)=>{if(!k)return t;const m0=z?(b[k]-z[k])/(b[0]-z[0])*h:(b[k]-v)*.9,m1=w?(w[k]-v)/(w[0]-a[0])*h:0,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*v+(u3-2*u2+u)*m0+(-2*u3+3*u2)*b[k]+(u3-u2)*m1})};
let seg=null,qual=null;
export function filma(cam,t,p,yaw,calmo,cab,planos=PLANOS){const n=planos.findLastIndex(q=>t>=q.p[0][0]),P=planos[Math.max(0,n)];const c=calmo?P.p[P.p.length>3?2:P.p.length-1]:ps(P.p,t),[,y,a,x,d0,f,ox=0,oz=0,ro=0]=c,G=Math.PI/180;const as=cam.aspect,d=d0*(as<1?1+(1-as)*.7:1),r=yaw+(a+(calmo?0:.5*Math.sin(t*1.3)))*G,xx=(x+(calmo?0:.35*Math.sin(t*1.7+1)))*G,cx=Math.cos(xx);
 let al;if(P.cab&&cab){if(!seg||qual!=P)seg=cab.clone();seg.lerp(cab,.09);al=seg.clone();al.y+=y}else al=V(p.x+Math.cos(yaw)*ox+Math.sin(yaw)*oz,y,p.z-Math.sin(yaw)*ox+Math.cos(yaw)*oz);qual=P;
 cam.position.set(al.x+Math.sin(r)*cx*d,Math.max(.14,al.y+Math.sin(xx)*d),al.z+Math.cos(r)*cx*d);cam.lookAt(al);if(ro)cam.rotateZ(ro*G);if(Math.abs(cam.fov-f)>.01){cam.fov=f;cam.updateProjectionMatrix()}}
/* ---------- rosto ---------- */
export const olhos=t=>t<2.6?1:t<3.3?1-suave((t-2.6)/.5):0;
export const pisca=t=>[4.3,7.3,9.4,11.9].some(q=>t>q&&t<q+.16);
// sorriso: nasce na última palavra, fecha os olhos rindo e termina numa piscadela
export const rosto=t=>({happy:t>13.72&&t<14.36?.95:0,relaxed:t<3.84?.1:t<6.9?.05:t<10.9?.35:t<13.3?.45:.8,angry:t>4.9&&t<6.9?.5:0});
export const pisco=t=>t>14.5&&t<14.86?suave(clamp((t-14.5)/.07))*(1-suave(clamp((t-14.76)/.1))):0;
