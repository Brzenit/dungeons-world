import*as T from'three';
import{V,C,Peca,clamp,lerp,suave}from'./base.js';
import{julga,naHora}from'./luta.js';
import{som}from'./som.js';
/* Colheita Maldita, a suprema do Espantalho. Ele sobe azul (não leva nada), fileiras de estacas nascem do chão em ondas,
   uma abóbora gigante cai e ele despenca cansado, sem defesa. Tudo tem marca no chão e dá para escapar andando ou esquivando. */
export const COLHEITA={nome:'Colheita Maldita',ja:'呪われた収穫'};
const PALHA=C('#e6c477'),FOGO=C('#ff8a2a'),VERM=C('#ff4a56'),ALT=1.9,L=15,W=1.7,DANO=1900,DANOG=5200,RG=3.9;
// uma fileira: estacas cruzadas, com ponta de brasa
const fileira=()=>{const p=new Peca;for(let i=0;i<19;i++){const z=(i/18-.5)*(L-.6),r=k=>Math.abs(Math.sin(i*12.9+k*78.2)*43758.5)%1;for(let k=0;k<2;k++){const h=1.25+r(k)*.85,s=k?1:-1;p.pano(new T.ConeGeometry(.135,h,6),(x,y)=>C('#8a5a30').lerp(y>.2*h?C('#ffb347'):PALHA,clamp(y/h+.55)),[s*(.16+r(k+3)*.34),h*.42,z+(r(k+5)-.5)*.4],[(r(k+7)-.5)*.5,0,s*-(.12+r(k+9)*.4)])}}const g=new T.Group;g.add(p.fim(.004));g.visible=false;return g};
export class Colheita{
 constructor(D,Marca,abobora){this.D=D;const c=D.j.cena,f=fileira();this.fil=[0,1,2,3,4,5].map(i=>{const g=i?f.clone():f;c.add(g);return{m:new Marca(c),g,on:false}});this.mg=new Marca(c);this.ab=abobora;c.add(this.ab);this.vez=0;this.on=false}
 zera(){this.limpa();this.vez=0}
 limpa(){if(this.on){this.D.j.fx.alvoNoite=0;if(this.t<this.Ti)this.D.j.preso=false}this.on=false;this.esconde()}
 // some da tela sem parar: a suprema dela tem a cena só para ela
 esconde(){for(const q of this.fil){q.g.visible=false;q.m.o.visible=false}this.mg.o.visible=false;this.ab.visible=false}
 get cena(){return this.on&&this.corta&&this.t<this.Ti}
 comeca(){const D=this.D,j=D.j,b=j.boneco,g=b.g.position,c=D.cfg;D.larga();D.limpa();D.fase='ultra';this.on=true;this.t=0;this.corta=!this.vez&&!j.calmo;this.vez++;this.Ti=this.corta?1.35:.7;this.Tw=Math.max(.74,1.08*c.aviso);this.n=D.nivel=='pesadelo'?4:3;this.Tg=Math.max(1.25,1.6*c.aviso);this.on2=-1;this.caiu=false;this.giga=null;this.c0=g.clone();b.limpaMolas?.();b.guia={de:g.clone(),alto:b.alto};for(const q of this.fil)q.on=false;if(this.corta)j.preso=true;
  j.fx.disco('estrela',{pos:g.clone().setY(1.5),raio:2.2,dur:.45,chao:false,cor:C('#4d9bff')});j.fx.disco('onda',{pos:g.clone().setY(.05),raio:5,dur:.8,cor:C('#4d9bff')});j.fx.linhas=1.1;som.anoitece();som.bate(2);D.ao?.('ulta',this.corta)}
 // para a esquiva perfeita: o que está para pegar agora
 emCima(p){if(!this.on)return false;for(const q of this.fil)if(q.on&&!q.bateu&&naHora(q.a,q.T-q.t,p.x,p.z))return'fila';return this.giga&&!this.caiu&&naHora(this.giga.a,this.Tg-this.giga.t,p.x,p.z)?'giga':false}
 onda(i,p,g){const D=this.D,y=Math.atan2(p.x-g.x,p.z-g.z)+(i%2?Math.PI/2:0)+(Math.random()-.5)*.5,s=Math.sin(y),c=Math.cos(y),B=(i%2)*3;for(let k=0;k<3;k++){const q=this.fil[B+k],o=(k-1)*2*W,x=p.x+c*o-s*L/2,z=p.z-s*o-c*L/2;Object.assign(q,{on:true,bateu:false,t:0,T:this.Tw,a:{forma:'faixa',x,z,yaw:y,l:L,w:W}});q.g.position.set(x+s*L/2,-2,z+c*L/2);q.g.rotation.y=y}som.tom('sawtooth',90,150,this.Tw*.8,.06,{sobe:.3})}
 passo(e,p,g){const D=this.D,j=D.j,b=j.boneco,fx=j.fx;this.t+=e;const t=this.t,s=t-this.Ti;fx.alvoNoite=.9;g.x=this.c0.x;g.z=this.c0.z;b.guia??={de:g.clone()};b.guia.alto=ALT*suave(clamp((t-.35)/.75))+(s>0?.09*Math.sin(s*3.1):0);
  if(t<this.Ti){D.ela.livre=.3;b.torce=6.283*suave(clamp((t-.3)/.8));b.pose(-.25*suave(clamp(t/.4)),0,t<.35?-.2*suave(t/.35):.06);if(!this.subiu&&t>.35){this.subiu=true;som.subida();fx.fumaca(g,14,3.6,'#2c4a86',.6);fx.treme(j.calmo?0:.35);b.vsq+=5}return}
  if(this.subiu){this.subiu=false;b.torce=0;if(this.corta){j.preso=false;D.mexe=0}}
  // fileiras
  const pas=this.Tw+.16,i=Math.floor(s/pas);if(i>this.on2&&i<this.n){this.on2=i;this.onda(i,p,g);b.pose(.1,(i%2?.22:-.22),.05)}
  for(const q of this.fil){if(!q.on)continue;q.t+=e;const f=q.T-q.t;if(f>0){q.m.poe(q.a,clamp(q.t/q.T),Math.min(1,q.t*8),e);continue}
   if(!q.bateu){q.bateu=true;const pri=this.fil.indexOf(q)%3==1;if(pri){som.bate(1.5);som.varre(500,2600,.2,.3,{q:.8,sobe:.01,solta:.1});fx.treme(j.calmo?0:.35);D.chuta({f:90,r:(Math.random()-.5)*1.2})}for(let k=0;k<4;k++){const d=(k+.5)/4*L;fx.fumaca(V(q.a.x+Math.sin(q.a.yaw)*d,.1,q.a.z+Math.cos(q.a.yaw)*d),2,1.6,'#8a6a4a',.5)}if(julga(q.a,D.ela,p.x,p.z)=='acertou')D.fere(Math.min(DANO,.2*D.ela.max/D.cfg.dano),V(p.x-Math.sin(q.a.yaw),0,p.z-Math.cos(q.a.yaw)));if(!this.on)return}
   const u=-f;q.m.poe(q.a,1,Math.max(0,1-u*5),e);q.g.visible=true;q.g.position.y=u<.07?lerp(-2,0,u/.07):u<.34?0:-2*Math.pow((u-.34)/.24,2);if(u>.58){q.on=false;q.g.visible=false;q.m.o.visible=false}}
  // a abóbora cresce em cima dele durante as fileiras e depois cai
  const Tf=this.n*pas+.1,ab=this.ab,cr=suave(clamp(s/(Tf*.9)));if(!this.caiu){ab.visible=true;const tam=lerp(.3,4.2,cr);ab.scale.setScalar(tam);const topo=ALT+2.35+tam*.36;
   if(s<Tf){ab.position.set(g.x,topo,g.z);ab.rotation.set(0,Math.atan2(p.x-g.x,p.z-g.z),Math.sin(s*2.4)*.08)}
   else{const G=this.giga??=(som.tom('sawtooth',70,210,this.Tg,.09,{sobe:.4}),{t:0,a:{forma:'roda',x:p.x,z:p.z,r:RG}});G.t+=e;const f=this.Tg-G.t,k=clamp(G.t/this.Tg);if(f>.85){G.a.x=p.x;G.a.z=p.z}this.mg.poe(G.a,k,Math.min(1,G.t*7),e);b.pose(f>.45?-.45*suave(k*1.5):.6,0,0);
    if(f<.4&&!G.pisca){G.pisca=true;const q=V(G.a.x,2.2,G.a.z);fx.disco('estrela',{pos:g.clone().setY(ALT+1.75),raio:1.7,dur:.34,chao:false,cor:PALHA});som.sino([1760,2637],.1,.5);b.pisca()}
    const u=clamp(1-f/.5),v=u*u;ab.position.set(lerp(g.x,G.a.x,suave(u)),lerp(topo+.5*Math.sin(k*3.14),1.35,v),lerp(g.z,G.a.z,suave(u)));ab.rotation.x+=e*u*7;if(f<=0)this.impacto(G,p,g)}}
 }
 impacto(G,p,g){const D=this.D,j=D.j,fx=j.fx,c=V(G.a.x,.3,G.a.z);this.caiu=true;this.ab.visible=false;this.mg.o.visible=false;D.flash=.06;fx.treme(j.calmo?0:.9);fx.linhas=1.2;D.chuta({f:300,d:22,r:1.3});for(const[r,t,q]of[[3,.4,FOGO],[5,.6,VERM]])fx.disco('onda',{pos:c.clone().setY(.05),raio:r,dur:t,cor:q});fx.disco('fenda',{pos:c.clone().setY(.03),raio:3.4,dur:2,k0:Math.random(),cor:FOGO});fx.disco('estrela',{pos:c.clone().setY(1.2),raio:3.6,dur:.4,chao:false,cor:PALHA});fx.disco('clarao',{pos:c.clone().setY(.9),raio:2,dur:.2,chao:false,cor:PALHA});fx.fumaca(c,18,5.5,'#8a4a22',.9);D.estilhaca(c,34,FOGO,1.6);D.estilhaca(c,14,C('#5d7a35'),1.2);som.bate(2.8);som.estoura();j.campo.sopra();
  if(julga(G.a,D.ela,p.x,p.z)=='acertou')D.fere(Math.min(DANOG,.55*D.ela.max/D.cfg.dano),c);if(!this.on)return;D.anel(c);
  // acabou o fôlego: despenca e fica aberto
  const quer=D.quer&&D.contra>0;this.on=false;for(const q of this.fil){q.on=false;q.g.visible=false;q.m.o.visible=false}fx.alvoNoite=0;D.energia=0;if(D.fim)return;D.larga();D.fase='tonto';D.t=0;D.zonzo=3;D.exausto=true;D.quer=false;if(D.contra>0)D.contra=2;D.ao?.('cansou');if(quer)D.contraAtaca()}
 // a entrada: olho no olho de baixo para cima, e depois o corpo subindo contra o céu
 filma(cam){if(!this.cena)return false;const j=this.D.j,g=this.c0,p=j.h.raiz.position,t=this.t,a=Math.atan2(p.x-g.x,p.z-g.z),y=j.boneco.g.position.y;let an,d,al,ol,f,r;if(t<.5){const u=suave(t/.5);an=a+.5-.16*u;d=lerp(1.75,1.4,u);al=.62;ol=1.42+y;f=36;r=.16-.05*u}else{const u=clamp((t-.5)/.85);an=a-.42+.12*u;d=lerp(4.4,5.2,u);al=.3;ol=lerp(1.5,2.9,suave(u));f=44;r=-.09+.05*u}
  cam.clearViewOffset();cam.position.set(g.x+Math.sin(an)*d,al,g.z+Math.cos(an)*d);cam.lookAt(g.x,ol,g.z);cam.rotateZ(r);if(cam.fov!=f){cam.fov=f;cam.updateProjectionMatrix()}return true}
}
