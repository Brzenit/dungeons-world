import * as T from 'three';
import{V,C,clamp,lerp,suave}from'./base.js';
import{marcaFx}from'./brilho.js';
import{corpo,riscos,raios,borboletas}from'./magia.js';
/* Torre de luz da chegada: a rajada que cai do céu, a silhueta dela lá dentro e a fenda de onde a foice sai. */
const PRE={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor};
const RU=`float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float rc(float a,float y,float n,float s){float x=a*n,i=floor(x),f=x-i;f=f*f*(3.-2.*f);return mix(rn(vec2(mod(i,n)*7.3+s,y)),rn(vec2(mod(i+1.,n)*7.3+s,y)),f);}`;
const LARG=9,ALT=46;
const VS='varying vec2 v;varying vec3 w;void main(){v=uv;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}';
/* ---------- silhueta: o corpo inteiro vira sombra contra a luz e volta a ter cor dos pés à cabeça ---------- */
export const SIL={value:new T.Vector4(0,0,0,0)}; // x força, y altura já revelada, z tempo, w tom vermelho
const COR_SIL=k=>`{vec3 pw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float on=sil.x*smoothstep(-.03,.03,pw.y-sil.y+.05*sin(pw.x*23.+sil.z*9.)+.04*sin(pw.x*51.-sil.z*13.));if(on>.001||sil.x>0.){float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.2);vec3 so=mix(vec3(.10,.02,.21),vec3(.27,.05,.42),clamp(pw.y*.45,0.,1.))+vec3(1.,.42,.95)*fr*.8;so=mix(so,mix(vec3(.10,.012,.02),vec3(.26,.03,.045),clamp(pw.y*.45,0.,1.))+vec3(1.,.34,.22)*fr*.8,sil.w);gl_FragColor.rgb=mix(gl_FragColor.rgb,${k?'max(gl_FragColor.rgb*mix(vec3(1.25,.8,1.5),vec3(1.4,.85,.85),sil.w),so)':'so'},on);gl_FragColor.rgb+=vec3(1.,.72,1.)*sil.x*exp(-abs(pw.y-sil.y)*26.)*.9;}}`;
export function silhueta(o){const feito=new Set;o.traverse(x=>{if(!x.isMesh)return;for(const m of[].concat(x.material)){if(feito.has(m)||!m.isMaterial||m.userData.sil)continue;feito.add(m);m.userData.sil=1;const k=/EYE(?!lash|line|brow)/i.test(m.name)&&!/white/i.test(m.name);
  if(m.isMToonMaterial){const i=m.fragmentShader.lastIndexOf('postCorrection();');if(i<0)continue;m.fragmentShader='uniform vec4 sil;\n'+m.fragmentShader.slice(0,i)+'postCorrection();'+COR_SIL(k)+m.fragmentShader.slice(i+17);m.uniforms.sil=SIL;m.needsUpdate=true}
  else if(/Mesh(Toon|Standard|Physical|Phong|Lambert)Material/.test(m.type)){const de=m.onBeforeCompile,ch=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=(s,r)=>{de?.call(m,s,r);s.uniforms.sil=SIL;s.fragmentShader='uniform vec4 sil;\n'+s.fragmentShader.replace('#include <dithering_fragment>','#include <dithering_fragment>\n'+COR_SIL(0))};m.customProgramCacheKey=()=>(ch?.()||'')+'sil';m.needsUpdate=true}}})}
/* ---------- a torre ---------- */
export class Torre{
 constructor(fx){this.fx=fx;const u=this.u={tm:{value:0},R:{value:.1},forca:{value:0},frente:{value:0},rasga:{value:0},cor:{value:C('#b13cff')},pe:{value:V()}};
  const m=(f,o)=>new T.ShaderMaterial({...PRE,uniforms:u,vertexShader:VS,fragmentShader:`varying vec2 v;varying vec3 w;uniform float tm,R,forca,frente,rasga;uniform vec3 cor,pe;${RU}void main(){vec3 c=vec3(0.);float al=0.;${f}gl_FragColor=vec4(c*forca,clamp(al*forca,0.,1.));}`,...o});
  const G=this.g=new T.Group,poe=(g,mt,ord)=>{const o=new T.Mesh(g,mt);o.frustumCulled=false;o.renderOrder=ord;G.add(marcaFx(o));return o};
  // miolo: branco por dentro, magenta na borda, fios de luz despencando
  const q=new T.PlaneGeometry(LARG*2,ALT);q.translate(0,ALT/2,0);
  this.f=poe(q,m(`float y=v.y*${ALT}.,X=(v.x*2.-1.)*${LARG}.;X+=(rn(vec2(y*.9+tm*13.,tm*3.))-.5)*.16*R+(rn(vec2(y*.22+tm*5.,7.))-.5)*.16*R;float x=X/R,a=abs(x);
float n=rn(vec2(x*7.+3.,y*.10+tm*6.5)),n2=rn(vec2(x*21.,y*.22+tm*11.)),n3=rn(vec2(x*2.6-tm*.6,y*.05+tm*3.));float on=smoothstep(frente-.5,frente+.7,y);
float co=1.-smoothstep(.80,1.,a),mi=1.-smoothstep(.10,.86,a+(n-.5)*.42);float bo=smoothstep(.66,.95,a)*(1.-smoothstep(.95,1.10,a));
vec3 ma=mix(vec3(.62,.14,1.),vec3(1.,.30,.86),n3);c=mix(ma,vec3(1.,.95,1.),clamp(mi*1.05+n2*.22,0.,1.))*co*(.74+.36*n);c+=mix(ma,vec3(1.),.55)*bo*(.5+n2)*.8;
// véus finos do lado de fora, com um toque de arco-íris como luz em vidro
float ve=smoothstep(.52,.86,rn(vec2(x*4.2,y*.07+tm*4.)))*exp(-max(a-1.,0.)*2.1)*smoothstep(.98,1.06,a);vec3 ir=.55+.45*cos(6.283*(a*.62+vec3(.92,.42,.22)));c+=mix(cor,ir,.45)*ve*.75;
c+=cor*exp(-max(a-.9,0.)*(1.5+.4*n3))*step(.9,a)*.42;al=co*.97+ve*.25;
float rs=smoothstep(rasga*1.25-.2,rasga*1.25,n*.7+n2*.3+.001);c*=rs;al*=rs;float ca=exp(-abs(y-frente)*.9)*step(.05,frente);c+=vec3(1.,.8,1.)*ca*exp(-a*1.1);float ba=exp(-y*2.6);c+=mix(cor,vec3(1.),.65)*ba*exp(-max(a-.8,0.)*1.0)*(.55+.5*n)*(1.-rasga);float to=smoothstep(${ALT}.,${ALT*.55},y);c*=on*to;al*=on*to;`),2);
  // casca da frente: poucas listras e duas fitas que sobem enroladas, por cima da silhueta
  const cy=new T.CylinderGeometry(1,1,12,56,1,true);cy.translate(0,6,0);this.c=poe(cy,m(`float y=v.y*12.,a=v.x;float on=smoothstep(frente-.5,frente+.7,y);float n=rc(a,y*.35+tm*8.,40.,1.),n2=rc(a,y*.8+tm*13.,90.,4.);float li=smoothstep(.74,.95,n)*.36+smoothstep(.86,.98,n2)*.5;
float p=fract(a+y*.17-tm*1.05),p2=fract(a+.5+y*.26-tm*1.5);float fi=smoothstep(.93,.975,p)*(1.-smoothstep(.975,.985,p))+smoothstep(.955,.985,p2)*(1.-smoothstep(.985,.993,p2))*.8;fi*=smoothstep(.3,.6,rn(vec2(a*30.,y*2.+tm*4.)))*(1.-smoothstep(3.,7.,y));
c=(mix(cor,vec3(1.),.55)*li+mix(cor,vec3(1.),.8)*fi*.9)*on*(1.-smoothstep(6.,12.,y));c*=smoothstep(rasga-.15,rasga+.05,n);al=0.;`),6);
  // clarão no chão com raios que correm para fora
  const ch=new T.PlaneGeometry(14,14);ch.rotateX(-Math.PI/2);this.h=poe(ch,m(`vec2 d=w.xz-pe.xz;float r=length(d),an=atan(d.y,d.x)/6.28319+.5;float k=smoothstep(3.,.0,frente);float n=rc(an,r*.55-tm*5.,46.,2.),n2=rc(an,r*1.3-tm*8.,110.,6.);float q=max(r-R*.7,0.);float g=exp(-q*1.05)*.62;float ra=smoothstep(.56,.92,n)*exp(-q*.62)*.8+smoothstep(.72,.96,n2)*exp(-q*.8)*.8;c=(mix(cor,vec3(1.),exp(-q*2.2)*.9)*g+mix(cor,vec3(1.),.5)*ra)*k*(1.-smoothstep(5.,7.,r));al=g*k*.55*(1.-smoothstep(5.,7.,r));`),3);this.h.position.y=.05;
  G.visible=false;fx.cena.add(G);this.ac=0;this.ar=0}
 // tudo é função do tempo da cena, então dá para pausar, voltar e pular
 poe(e,p,cam,dt){const u=this.u,on=e.forca>.002;this.g.visible=on;if(!on)return;this.g.position.set(p.x,0,p.z);u.pe.value.copy(p);u.R.value=e.R;u.forca.value=e.forca;u.frente.value=e.frente;u.rasga.value=e.rasga;u.tm.value+=dt;const c=cam.position,a=Math.atan2(c.x-p.x,c.z-p.z);this.f.rotation.y=a;/* o miolo fica atrás dela, nunca por cima */this.f.position.set(-Math.sin(a)*.42,0,-Math.cos(a)*.42);this.c.scale.set(e.R*.96,1,e.R*.96);if(dt>0&&e.frente<.5&&e.R>.3)this.chuva(p,e,dt)}
 // faíscas brancas e roxas: descem pela borda, sobem em espiral e espirram rente ao chão
 chuva(p,e,dt){const P=this.fx.part,D=this.fx.dens,R=e.R,f=e.forca,cor=()=>{const k=Math.random();return k<.45?C('#ffffff'):k<.8?C('#c45cff').lerp(C('#fff'),Math.random()*.4):C('#ff7cf0')};this.ac+=dt*190*D*f;while(this.ac>1){this.ac--;const a=Math.random()*6.283,s=Math.sin(a),c=Math.cos(a),k=Math.random();
   if(k<.36)P.poe({p:V(p.x+s*R*(.92+Math.random()*.5),1.2+Math.random()*4,p.z+c*R*(.92+Math.random()*.5)),v:V(s*.5,-9-Math.random()*7,c*.5),vida:.16+Math.random()*.2,tam:.3+Math.random()*.4,tam1:.1,tipo:6,cor:cor(),ar:.4,g:0,reto:1});
   else if(k<.7){const v=5+Math.random()*8;P.poe({p:V(p.x+s*R*.9,.05+Math.random()*.16,p.z+c*R*.9),v:V(s*v,.6+Math.random()*3.4,c*v),vida:.25+Math.random()*.4,tam:.12+Math.random()*.26,tam1:.04,tipo:6,cor:cor(),ar:3.2,g:9,reto:1})}
   else{const w=3.4+Math.random()*2.4,r=R*(1.02+Math.random()*.35);P.poe({p:V(p.x+s*r,Math.random()*1.3,p.z+c*r),v:V(c*w,1.4+Math.random()*2.4,-s*w),puxa:V(p.x,1.6,p.z),fp:w*w/(r*r)*.5,vida:.6+Math.random()*.7,tam:.05+Math.random()*.1,tam1:.01,tipo:Math.random()<.35?2:0,cor:cor(),ar:.5,g:-1,vr:4})}}
  this.ar-=dt;if(this.ar<0&&f>.6){this.ar=.16+Math.random()*.2;raios(this.fx,p,1,R*(1.25+Math.random()*.9),1.8+Math.random()*2)}}
 apaga(){this.g.visible=false;SIL.value.set(0,0,0,0)}
 /* ---------- os momentos da cena ---------- */
 evento(n,o,h,som,campo){const fx=this.fx,p=h.raiz.position.clone(),chao=y=>p.clone().setY(y),meio=chao(1.05);
  if(n=='aviso'){som.aviso();for(let i=0;i<34*fx.dens;i++)fx.depois(i*.022,()=>{const a=Math.random()*6.283,r=.4+Math.random()*2.6;fx.part.poe({p:V(p.x+Math.sin(a)*r,.05,p.z+Math.cos(a)*r),v:V(-Math.sin(a)*.4,1.4+Math.random()*2.6,-Math.cos(a)*.4),vida:.7+Math.random()*.6,tam:.04+Math.random()*.08,tam1:.01,tipo:i%4?0:2,cor:C(i%2?'#ffffff':'#c45cff'),ar:.6,g:-1.4})})}
  if(n=='torre'){som.torre();campo.sopra();fx.treme(1.0);fx.linhas=1;fx.escuro=.3;for(const[t,r,d]of[[0,6.5,.7],[.09,4.6,.8],[.3,3.4,.9]])fx.depois(t,()=>fx.disco('onda',{pos:chao(.04),raio:r,dur:d}));fx.disco('clarao',{pos:chao(.7),raio:3.6,dur:.32,chao:false});corpo(fx,'domo',{pos:chao(.05),raio:4.2,dur:.6,cresce:.15});fx.disco('fenda',{pos:chao(.03),raio:2.6,dur:3.4,k0:Math.random()});fx.fumaca(chao(.1),16,5.5,'#5a3a80',.8);riscos(fx,chao(.3),46,15);for(let i=0;i<26;i++){const a=Math.random()*6.283,e=.6+Math.random()*1.4;fx.lascas.poe({p:V(p.x+Math.sin(a)*e,.05,p.z+Math.cos(a)*e),v:V(Math.sin(a)*(1+Math.random()*3),3+Math.random()*4.5,Math.cos(a)*(1+Math.random()*3)),tam:.03+Math.random()*.06,cor:fx.cor,vida:1+Math.random()*.6,g:9,tipo:i%4?0:1})}for(const t of[.45,.95,1.5,2.05])fx.depois(t,()=>{fx.disco('onda',{pos:chao(.04),raio:2.6,dur:.8});fx.treme(.16)})}
  if(n=='solo'){som.bate(1.9);som.estoura();campo.sopra();fx.treme(.75);fx.linhas=.9;fx.disco('onda',{pos:chao(.04),raio:5.6,dur:.7});fx.depois(.08,()=>fx.disco('onda',{pos:chao(.04),raio:3.6,dur:.8}));corpo(fx,'domo',{pos:chao(.05),raio:3.8,dur:.6,cresce:.2});corpo(fx,'tornado',{pos:chao(.02),raio:2.4,alto:2.6,dur:1.1,cresce:.35});fx.penas(meio,24,3.6);borboletas(fx,meio,22,3.4);riscos(fx,meio,40,12);fx.faiscas(meio,34,9);h.gel(-3.4,1.2,2.6)}
  if(n=='portal'){this.pp=this.lado(h);const q=this.pp;som.sino([196,247,370],.07,1.6);fx.disco('selo',{pos:q.clone().setY(.035),raio:.95,dur:1.5});corpo(fx,'pilar',{pos:q.clone().setY(0),raio:.26,alto:1.3,dur:.9});fx.disco('onda',{pos:q.clone().setY(.04),raio:1.2,dur:.5})}
  // a terra racha e a foice sobe sozinha
  if(n=='rompe'){const q=this.pp??=this.lado(h);som.saca();fx.treme(.45);fx.linhas=.7;fx.ergue=1.6;campo.sopra();fx.disco('fenda',{pos:q.clone().setY(.03),raio:1.7,dur:2.4,k0:Math.random()});corpo(fx,'pilar',{pos:q.clone().setY(0),raio:.5,alto:4.2,dur:.7});fx.disco('onda',{pos:q.clone().setY(.04),raio:2.8,dur:.6});riscos(fx,q.clone().setY(.2),16,12,V(0,1.3,0));for(let i=0;i<24;i++){const a=Math.random()*6.283;fx.lascas.poe({p:q.clone().add(V(Math.sin(a)*.25,.05,Math.cos(a)*.25)),v:V(Math.sin(a)*(1+Math.random()*2),3+Math.random()*4.5,Math.cos(a)*(1+Math.random()*2)),tam:.03+Math.random()*.06,cor:fx.cor,vida:.9+Math.random()*.5,g:9,tipo:i%3?0:1})}}
  // o instante em que a mão fecha no cabo
  if(n=='saca'){const c=h.n.rightHand.getWorldPosition(V());som.bate(1.5);som.sino([880,1320],.04,.5);fx.treme(.3);fx.disco('anel',{pos:c,raio:.5,dur:.26,chao:false});fx.disco('estrela',{pos:c,raio:.42,dur:.28,chao:false})}
  if(n=='gel')h.gel(o.s||0,o.x||0,o.z||0);
  if(n=='vulto')fx.vultos.tira(h,fx.cor,o.v||.34);
  if(n=='brinda'){som.sino([784,1175,1568,2349],.045,1.6);const c=h.o.head.getWorldPosition(V());for(let i=0;i<16*fx.dens;i++){const a=Math.random()*6.283;fx.part.poe({p:c.clone().add(V(Math.sin(a)*.3,-.08+Math.random()*.34,-.12)),v:V(Math.sin(a)*.35,.12+Math.random()*.3,.05),vida:.7+Math.random()*.7,tam:.02+Math.random()*.035,tam1:.004,tipo:i%3?0:2,cor:C(i%2?'#fff':'#d79bff'),ar:1.4,g:-.1,vr:3})}}}
 lado(h){const a=h.raiz.rotation.y,x=PORTAL[0],z=PORTAL[1],p=h.raiz.position;return V(p.x+x*Math.cos(a)+z*Math.sin(a),0,p.z+z*Math.cos(a)-x*Math.sin(a))}
}
export const PORTAL=[-.555,.03];
