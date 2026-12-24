import * as T from 'three';
import{V,C,clamp,lerp}from'./base.js';
import{corpo,riscos,arcoReal}from'./magia.js';
import{ESTOURO}from'./luta.js';import{som}from'./som.js';
/* Efeitos do Kael: talho vermelho grosso, brasa, chão rachando e gotas que caem de verdade. Onde a Morgana enfeita, ele pesa. */
const S=(n=1)=>(Math.random()-.5)*2*n,A=()=>Math.random()*6.283,ESCURO=['#5a0410','#8a0a18','#b3121f'];
// gotas: as rápidas viram risco, as lentas caem redondas
export const gotas=(fx,p,n,f=3,dir)=>{for(let i=0;i<n*fx.dens;i++){const d=V(S(),S()*.8+.45,S()).normalize();if(dir)d.multiplyScalar(.7).add(dir).normalize();const r=i%3==0;fx.part.poe({p:p.clone().add(V(S(.12),S(.16),S(.12))),v:d.multiplyScalar(f*(.35+Math.random())),vida:.45+Math.random()*.5,tam:r?.20+Math.random()*.2:.05+Math.random()*.07,tam1:r?.08:.03,tipo:r?6:0,reto:r?1:0,ad:r?.35:.05,cor:C(ESCURO[Math.random()*3|0]).lerp(fx.cor,r?.55:.2),ar:r?1.6:.9,g:9,al:1})}};
export const brasas=(fx,p,n,f=2,r=.4)=>{for(let i=0;i<n*fx.dens;i++){const a=A();fx.part.poe({p:p.clone().add(V(Math.sin(a)*r*Math.random(),S(.2),Math.cos(a)*r*Math.random())),v:V(Math.sin(a)*f*Math.random(),(.4+Math.random())*f*.7,Math.cos(a)*f*Math.random()),vida:.5+Math.random()*.8,tam:.05+Math.random()*.07,tam1:.01,tipo:Math.random()<.2?2:0,cor:fx.cor.clone().lerp(C('#ffb27a'),Math.random()*.7),ar:1.6,g:-.8,onda:.4})}};
const entulho=(fx,q,n,r,alto=1)=>{for(let i=0;i<n*fx.dens;i++){const a=A(),e=r*Math.sqrt(Math.random());fx.lascas.poe({p:q.clone().add(V(Math.sin(a)*e,.05,Math.cos(a)*e)),v:V(Math.sin(a)*(.6+Math.random()*2),(2+Math.random()*4)*alto,Math.cos(a)*(.6+Math.random()*2)),tam:.03+Math.random()*.07,cor:i%3?C('#3a2a30'):fx.cor,vida:.7+Math.random()*.6,g:11,tipo:0})}};
export const pontaDe=h=>{const r=h.infoArma?.rasto?.[0]??[.3,.99];return V(r[0],r[1],0).applyMatrix4(h.gArma.children[0].matrixWorld)};
/* a pancada que morre na chapa da espada: fagulha de aço para os lados e o chão empurrado atrás dele. p = em cima da hora */
const ACO=C('#e6ecff');
export const muralha=(fx,h,p,de)=>{const y=h.raiz.rotation.y,f=V(Math.sin(y),0,Math.cos(y)),o=h.raiz.position,q=o.clone().addScaledVector(f,.72).setY(1.15),l=V(f.z,0,-f.x);
 for(const s of[1,-1])riscos(fx,q,p?14:7,p?13:8,l.clone().multiplyScalar(s).add(V(0,.45,0)).addScaledVector(f,.25),ACO);brasas(fx,q,p?14:5,p?3:1.8,.2);
 fx.disco('estrela',{pos:q.clone(),raio:p?2.6:1.1,dur:p?.34:.2,chao:false,cor:ACO});fx.disco('anel',{pos:q.clone(),raio:p?1.5:.95,dur:p?.3:.24,chao:false,rot:[0,y,0],cor:ACO});fx.disco('onda',{pos:o.clone().addScaledVector(f,-.2).setY(.04),raio:p?3:1.7,dur:p?.5:.4,cor:ACO});fx.fumaca(o.clone().addScaledVector(f,-.4),p?10:4,p?2.6:1.4,'#a8989a',.4);
 if(p){fx.disco('anel',{pos:q,raio:1.7,dur:.3,chao:false,rot:[0,y,0],cor:ACO});entulho(fx,o,16,1,1);fx.linhas=1.1}
 som.tom('triangle',p?2093:1480,p?1980:1320,p?.6:.18,p?.14:.08,{sobe:.002});som.tom('square',p?740:520,p?700:480,p?.22:.1,.05,{sobe:.002});som.bate(p?1.9:1);som.varre(6200,p?1800:3000,p?.3:.12,p?.24:.14,{q:2.2,sobe:.002,solta:.08})};
// estrelinhas rodando em volta da cabeça de quem ficou tonto
export const zonzo=(fx,h,dt)=>{h.tz=(h.tz||0)-dt;h.gz=(h.gz||0)+dt*4.4;if(h.tz>0)return;h.tz=.085;const c=h.o.head.getWorldPosition(V());for(const k of[0,2.094,4.189]){const a=h.gz+k;fx.disco('estrela',{pos:V(c.x+Math.sin(a)*.36,c.y+.26+.05*Math.sin(a*2),c.z+Math.cos(a)*.36),raio:.17,dur:.2,chao:false,cor:TONTO})}};const TONTO=C('#ffe27a');
// as cinco feridas abrindo de uma vez
export const hemorragia=(fx,q)=>{corpo(fx,'domo',{pos:q.clone(),raio:2.3,dur:.4,cresce:.2});for(let i=0;i<4;i++)fx.disco('risco',{pos:q.clone(),raio:1.9+Math.random()*.5,dur:.3+i*.05,chao:false,giro:i*.785+S(.2)});fx.disco('estrela',{pos:q.clone(),raio:2.2,dur:.32,chao:false});fx.disco('poca',{pos:q.clone().setY(.024),raio:1.5,dur:2.2});gotas(fx,q,46,6.5);brasas(fx,q,16,3);fx.linhas=Math.max(fx.linhas,.9);fx.escuro=.3;fx.para=Math.max(fx.para,.09)};
export const pinga=(fx,q,n)=>gotas(fx,q,2+n,1.8);
// a rachadura que corre pelo chão: espinhos nascendo em fila
export const sulco=(fx,p,q,dt)=>{q.ac=(q.ac||0)+dt;while(q.ac>.022){q.ac-=.022;fx.espinhos(p.clone().add(V(S(.25),0,S(.25))),1,.3,.9+Math.random()*.9);gotas(fx,p.clone().setY(.2),2,4,V(0,.8,0));entulho(fx,p,2,.4,.8)}};
// arrancada: a ponta risca o chão e solta fagulha, e a capa deixa uma fita atrás
export const arrasta=(fx,h,dt,on)=>{if(on){const M=h.gArma.children[0].matrixWorld,r=h.infoArma.rasto,e=V(r[0][0],r[0][1],0).applyMatrix4(M),i=V(r[1][0],r[1][1]+.5,0).applyMatrix4(M);if(!fx.voando)fx.voa[0].abre(fx.cor,2);fx.voa[0].poe(e,i,dt);if((fx.nv+=dt)>.016){fx.nv=0;const y=h.raiz.rotation.y,tr=V(-Math.sin(y),.35,-Math.cos(y)),q=e.clone().setY(Math.min(e.y,.12));riscos(fx,q,3,7,tr);brasas(fx,q,1,1.4,.1);if(Math.random()<.5)fx.fumaca(q,1,.8,'#6b5a5c',.34);if(Math.random()<.35)entulho(fx,q,1,.1,.6)}}fx.voando=on};
export function sangue(fx,n,o,h){const p=h.raiz.position.clone(),yw=h.raiz.rotation.y,f=V(Math.sin(yw),0,Math.cos(yw)),lado=V(f.z,0,-f.x),meio=p.clone().setY(1.15),al=h.motor?.m?.alt?.(h.motor.t)||0,mv=h.motor?.nome,po=mv=='poder',frente=d=>p.clone().addScaledVector(f,d);
 if(n=='corte'){if(o.soco){const q=frente(1.0).setY(1.2);fx.disco('estrela',{pos:q,raio:1.1,dur:.22,chao:false});fx.disco('anel',{pos:q,raio:.9,dur:.24,chao:false,rot:[0,yw,0]});riscos(fx,q,12,9,f);return}fx.depois(.055,()=>arcoReal(fx,o.g||1));if(!o.mudo){fx.ergue=.32;gotas(fx,meio.clone().setY(1.1+al).addScaledVector(f,1.1),4+(o.g||1)*3,4.4,lado.clone().multiplyScalar((o.f||1)*.8))}return}
 if(n=='giro'){fx.disco('vento',{pos:p.clone().setY(1+(o.y||0)),raio:o.r||2.6,dur:.38});fx.disco('vento',{pos:p.clone().setY(.05),raio:(o.r||2.6)*1.08,dur:.44});corpo(fx,'tornado',{pos:p.clone().setY(.02),raio:2.1,alto:1.7+al*.6,dur:.55,segue:()=>h.raiz.position,cresce:.55});entulho(fx,p,12,1.8,.7);gotas(fx,meio.setY(1.1+al),12,5)}
 if(n=='poeira')fx.fumaca(p,8,1.7,'#a8989a',.38);
 if(n=='pluma'){fx.fumaca(p,6,1.5,'#a8989a',.34);fx.disco('onda',{pos:p.clone().setY(.03),raio:1.6,dur:.4})}
 if(n=='arranca'){fx.disco('onda',{pos:p.clone().setY(.03),raio:2.3,dur:.45});fx.fumaca(p,10,2.2,'#a8989a',.5);entulho(fx,p,8,.5,.7);riscos(fx,meio,10,8,f.clone().negate());fx.vultos.tira(h,fx.cor,.4);fx.linhas=Math.max(fx.linhas,.5)}
 if(n=='some_pluma'){for(const e of[0,.05,.1])fx.depois(e,()=>fx.vultos.tira(h,fx.cor,.5));fx.fumaca(meio,9,1.8,'#1c1216',.8);brasas(fx,meio,12,2.4);h.vulto=.26}
 if(n=='volta_pluma'){fx.fumaca(meio,6,1.4,'#1c1216',.6);brasas(fx,meio,8,2)}
 if(n=='freia'){const q=frente(.9);fx.disco('talho',{pos:q.clone().setY(.032),raio:1.8,dur:1.5,giro:yw+Math.PI/2,k0:Math.random()});entulho(fx,q,14,.8);fx.fumaca(q,8,2.4,'#a8989a',.5);riscos(fx,q.setY(.2),14,8,lado)}
 if(n=='arrasta'){const q=pontaDe(h);q.y=.08;riscos(fx,q,14,8,f.clone().multiplyScalar(.6).add(V(0,.5,0)));entulho(fx,q,8,.3,.8);fx.fumaca(q,4,1.4,'#6b5a5c',.4)}
 if(n=='ergue'){const q=frente(1.5);corpo(fx,'pilar',{pos:q.clone().setY(0),raio:.6,alto:2.8,dur:.6});fx.disco('fenda',{pos:q.clone().setY(.028),raio:1.2,dur:1.3,k0:Math.random()});fx.disco('talho',{pos:q.clone().setY(.032),raio:1.6,dur:1.4,giro:yw+Math.PI/2,k0:Math.random()});entulho(fx,q,18,.7,1.2);gotas(fx,q.clone().setY(.5),14,6,V(0,1,0))}
 if(n=='racha'){const g=o.g||1,q=frente(1.9);fx.treme(.2*g);fx.disco('fenda',{pos:q.clone().setY(.028),raio:1.6*g,dur:1.7,k0:Math.random()});fx.disco('talho',{pos:q.clone().setY(.034),raio:2*g,dur:1.6,giro:yw+Math.PI/2,k0:Math.random()});fx.disco('onda',{pos:q.clone().setY(.04),raio:2.5*g,dur:.5});fx.fumaca(q,8,2.4,'#a8989a',.5);entulho(fx,q,18*g,.9);brasas(fx,q.setY(.2),10,2.4)}
 if(n=='impacto'&&!po){const g=o.g,q=frente(1.5);q.y=.03;fx.treme(.2*g);corpo(fx,'domo',{pos:q.clone(),raio:1.8*g,dur:.34,cresce:.25});corpo(fx,'pilar',{pos:q.clone().setY(0),raio:.5*g,alto:2.6*g,dur:.5});fx.disco('fenda',{pos:q.clone().setY(.03),raio:2.1*g,dur:2.1,k0:Math.random()});fx.disco('talho',{pos:q.clone().addScaledVector(f,.8).setY(.034),raio:2.4*g,dur:1.8,giro:yw+Math.PI/2,k0:Math.random()});fx.disco('onda',{pos:q.clone().setY(.04),raio:2.4*g,dur:.6});fx.disco('clarao',{pos:q.clone().setY(.5),raio:.7*g,dur:.2,chao:false});fx.fumaca(q,12,3.2*g,'#7a6668',.6*g);fx.espinhos(q,Math.round(5*g),.9*g,.8*g);entulho(fx,q,26*g,1.1*g,1.1);gotas(fx,q.clone().setY(.4),20,6.5,V(0,.8,0));brasas(fx,q.clone().setY(.3),16,3);riscos(fx,q.clone().setY(.4),20,11);fx.linhas=Math.max(fx.linhas,.9);fx.escuro=.35}
 if(n=='meteoro'){const q=frente(.6).setY(0);corpo(fx,'pilar',{pos:q.clone(),raio:1.1,alto:6.5,dur:.7});corpo(fx,'domo',{pos:q.clone(),raio:3.8,dur:.5,cresce:.2});for(let i=0;i<3;i++)fx.depois(i*.09,()=>fx.disco('onda',{pos:q.clone().setY(.04),raio:3+i*1.8,dur:.6+i*.1}));for(let i=0;i<8;i++){const a=yw+i*.785;fx.depois(.04,()=>fx.espinhos(q.clone().add(V(Math.sin(a)*2,0,Math.cos(a)*2)),2,.35,1.3))}gotas(fx,q.clone().setY(.5),30,8);fx.linhas=1.2;fx.escuro=.4}
 if(n=='ceu'){const q=meio.clone().setY(1.2+al);fx.disco('estrela',{pos:q.clone().setY(q.y+.9),raio:1.7,dur:.3,chao:false});for(const e of[.06,.12,.18])fx.depois(e,()=>fx.vultos.tira(h,fx.cor,.4));brasas(fx,q,12,2.4);fx.linhas=Math.max(fx.linhas,.6);fx.alvoNoite=.45;fx.depois(.6,()=>{if(h.motor.nome!='poder')fx.alvoNoite=0})}
 if(n=='risca'){for(let i=0;i<5;i++)fx.depois(i*.028,()=>{fx.vultos.tira(h,fx.cor,.5);brasas(fx,h.raiz.position.clone().setY(1),4,1.6)});fx.disco('onda',{pos:p.clone().setY(.04),raio:2.6,dur:.45});fx.fumaca(p,8,2,'#a8989a',.5);entulho(fx,p,8,.5);riscos(fx,meio,14,12,f);fx.linhas=Math.max(fx.linhas,1)}
 if(n=='travessa'){fx.depois(.055,()=>arcoReal(fx,1.5));fx.disco('talho',{pos:p.clone().setY(.034),raio:3,dur:1.5,giro:yw+Math.PI/2,k0:Math.random()});fx.disco('estrela',{pos:meio,raio:2.2,dur:.26,chao:false});gotas(fx,meio,20,6.5,lado.clone().multiplyScalar(o.f||1));entulho(fx,p,10,1.2)}
 if(n=='silencio'){fx.alvoNoite=.7;fx.noite=Math.max(fx.noite,.4);fx.linhas=.3;fx.depois(.5,()=>{if(h.motor.nome!='poder')fx.alvoNoite=0})}
 // Execução: a espada bate no chão e todos os cortes do inimigo abrem
 if(n=='floresce'){const q=h.alvoMil.clone();for(let i=0;i<5;i++)fx.disco('risco',{pos:q.clone().add(V(S(.3),1.15+S(.35),S(.3))),raio:2+Math.random()*.6,dur:.3,chao:false,giro:i*.63+S(.2)});corpo(fx,'domo',{pos:q.clone(),raio:3,dur:.5,cresce:.2});corpo(fx,'pilar',{pos:q.clone(),raio:.9,alto:5,dur:.6});fx.disco('poca',{pos:q.clone().setY(.024),raio:1.9,dur:2.4});fx.disco('onda',{pos:q.clone().setY(.04),raio:4.4,dur:.6});fx.espinhos(q,8,1.3,1.5);gotas(fx,q.clone().setY(1.1),44,7);const e=frente(.62);fx.disco('fenda',{pos:e.clone().setY(.028),raio:1.5,dur:1.8,k0:Math.random()});entulho(fx,e,14,.5);fx.linhas=1.1;fx.escuro=.35}
 if(n=='gancho'){const q=frente(1.2).setY(1.2);riscos(fx,q,10,8,f.clone().negate());fx.disco('anel',{pos:q,raio:1,dur:.26,chao:false})}
 if(n=='colhe'){const q=frente(1.5);corpo(fx,'pilar',{pos:q.clone().setY(0),raio:1,alto:5,dur:.65});fx.disco('onda',{pos:q.clone().setY(.04),raio:3.2,dur:.55});fx.disco('estrela',{pos:q.clone().setY(1.5),raio:2.4,dur:.32,chao:false});gotas(fx,q.clone().setY(1),30,8,V(0,1,0));fx.linhas=Math.max(fx.linhas,.8);fx.escuro=.25}
 if(n=='sulco'){const q=frente(1.2);fx.disco('fenda',{pos:q.clone().setY(.028),raio:1.3,dur:1.4,k0:Math.random()});fx.disco('onda',{pos:q.clone().setY(.04),raio:2.4,dur:.45});fx.disco('crescente',{pos:q.clone().setY(1),raio:1.5,dur:.46,chao:false,rot:[0,yw-Math.PI/2,0],anda:(m,t,dt)=>m.position.addScaledVector(f,dt*24)});for(let i=0;i<5;i++)fx.depois(.02+i*.075,()=>fx.disco('talho',{pos:frente(2.2+i*2).setY(.034),raio:1.4,dur:1.5,giro:yw+Math.PI/2,k0:Math.random()}));gotas(fx,q.clone().setY(.6),16,7,f);riscos(fx,q.setY(.4),16,12,f);fx.linhas=Math.max(fx.linhas,.7)}
 if(n=='firma'){fx.disco('onda',{pos:p.clone().setY(.03),raio:4.2,dur:.7});fx.disco('fenda',{pos:p.clone().addScaledVector(f,.6).setY(.028),raio:2.4,dur:2.4,k0:Math.random()});corpo(fx,'domo',{pos:p.clone().setY(.1),raio:3.4,dur:.5,cresce:.2});fx.fumaca(p,18,4,'#a8989a',.7);entulho(fx,p,34,1.4,1.2);brasas(fx,meio,20,3);riscos(fx,p.clone().setY(.3),24,11);fx.linhas=1;fx.alvoNoite=0}
 if(n=='toque')brasas(fx,meio,8,1);
 if(po&&n=='carga')fx.alvoNoite=1;
 // a lâmina gigante bate: a cena desenha a linha (veredito.js); aqui é a hora de ferir
 if(n=='eclipse'){const q=frente(fx.longe??2.9).setY(1.15);fx.para=.09;fx.alvoNoite=0;fx.treme(.6);fx.depois(ESTOURO,()=>{gotas(fx,q,60,9);brasas(fx,q,24,5,1);fx.treme(.35);fx.estouro?.(q)})}
}
/* som, pancada e câmera de cada evento dele. j é o jogo, ou a cópia que o 1x1 usa para o personagem do amigo */
export function golpeKael(j,n,o,h){const fx=j.fx,c=j.calmo,K=j.gk,campo=j.campo;
 if(n=='corte'){h.impulso?.(.5*(o.g||1));if(o.mudo){som.sopro(1.6,.9);return}if(o.soco){som.bate(.9);som.varre(900,240,.12,.3,{q:.7,sobe:.004,solta:.08})}else{som.sopro(1.15+o.g*.45,j.vel);som.varre(2600,420,.2,.12,{q:1.3,sobe:.02,solta:.12})}j.acerta(o.area??2.3+o.g*.3,o.g);j.soco(o)}
 if(n=='impacto'){som.bate(1+o.g*.4);som.tom('triangle',92,34,.5,.3,{sobe:.004});j.acerta(o.area??2.6+o.g*.4,o.g*1.35,false,!!h.motor.m.pesado);campo.sopra()}
 if(n=='racha'){som.bate(1.3);som.tom('triangle',110,42,.34,.2,{sobe:.004});campo.sopra()}
 if(n=='giro')som.sopro(2.2,.7);if(n=='poeira')som.sopro(1.9,1.4);if(n=='pluma')som.sopro(2,.9);
 if(n=='arranca'){som.bate(.8);som.varre(300,1700,.3,.26,{q:.7,sobe:.03,solta:.16});campo.sopra();if(!c&&K){K.f[1]+=90;K.d[1]-=5}}
 if(n=='freia'||n=='arrasta')som.varre(3800,1500,.34,.13,{q:3,sobe:.02,solta:.2});
 if(n=='risca'){som.bate(1);som.varre(300,2600,.22,.32,{q:.7,sobe:.01,solta:.1});campo.sopra();if(!c&&K){K.f[1]+=150;K.d[1]-=8}}
 if(n=='travessa'){som.corta();som.bate(1.2);h.impulso?.(.6);j.traca(o.g);if(!c&&K){K.r[1]+=(o.f||1)*1.7;K.f[1]-=130}}
 if(n=='silencio'){som.tom('sine',70,52,.5,.2,{sobe:.05});if(j.marcado)j.duelo.congela?.(.62);if(!c&&K)K.d[1]-=14}
 if(n=='floresce'){som.bate(2);som.estoura();campo.sopra();if(j.marcado)j.acerta(9,2.4,false,true,h.raiz.position);if(!c&&K){fx.treme(.5);K.f[1]+=210}}
 if(n=='ceu'){som.sopro(2.4,.7);if(!c&&K)K.x[1]-=1}
 if(n=='meteoro'){som.bate(2.6);som.varre(900,60,.5,.4,{q:.6,sobe:.005,solta:.3});if(!c&&K){fx.treme(.65);K.x[1]+=1.6}}
 if(n=='gancho')j.engancha();if(n=='colhe')j.colhe();
 if(n=='sulco'){som.bate(1.5);som.varre(200,1400,.42,.36,{q:.6,sobe:.01,solta:.24});campo.sopra();h.impulso?.(.5);const y=j.rumoVem??h.raiz.rotation.y,d=V(Math.sin(y),0,Math.cos(y));j.sulcos.push({p:h.raiz.position.clone().setY(0),d,l:.8});if(!c&&K){fx.treme(.3);K.f[1]+=180}}
 if(n=='firma'){som.bate(2.4);som.tom('triangle',80,32,.6,.3,{sobe:.004});fx.treme(c?.1:.4);campo.sopra()}
 if(n=='toque'){for(const[f,v]of[[1244,.04],[1873,.03],[2790,.02]])som.tom('sine',f,f*.99,.9,v,{sobe:.003})}
 if(n=='eclipse'){som.bate(2.6);j.boneco.v.set(0,0,0)}
 j.aoEvento?.(n)}
