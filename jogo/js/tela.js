// Caneta de ornamentos usada tanto no ateliê quanto no jogo (capas, bandeiras, retratos).
const S=2048,cv=(w,h=w)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const sombra={};
export class Tela{ // coordenadas de 0 a 1
 constructor(w=S,h=w){this.c=cv(w,h);this.x=this.c.getContext('2d',{willReadFrequently:true});this.x.scale(w,h);this.w=w;this.x.lineJoin=this.x.lineCap='round'}
 lg(a,b,cs){const g=this.x.createLinearGradient(...a,...b);cs.forEach((c,i)=>Array.isArray(c)?g.addColorStop(c[0],c[1]):g.addColorStop(i/(cs.length-1),c));return g}
 r(x,y,w,h,f){this.x.fillStyle=f;this.x.fillRect(x,y,w,h);return this}
 p(d){const P=new Path2D(d);return P}
 poli(pts,f){this.x.fillStyle=f;this.x.beginPath();pts.forEach((p,i)=>i?this.x.lineTo(...p):this.x.moveTo(...p));this.x.closePath();this.x.fill();return this}
 curva(pts){const x=this.x;x.beginPath();x.moveTo(...pts[0]);for(let i=1;i<pts.length-1;i++){const m=[(pts[i][0]+pts[i+1][0])/2,(pts[i][1]+pts[i+1][1])/2];x.quadraticCurveTo(...pts[i],...(i==pts.length-2?pts[i+1]:m))}if(pts.length==2)x.lineTo(...pts[1])}
 linha(pts,w,cor,reta){const x=this.x;reta?(x.beginPath(),pts.forEach((p,i)=>i?x.lineTo(...p):x.moveTo(...p))):this.curva(pts);x.lineWidth=w;x.strokeStyle=cor;x.stroke();return this}
 // filete metálico: contorno escuro, metal e brilho
 filete(pts,w=.006,m=OURO,reta){this.linha(pts,w*1.7,m[0],reta);this.linha(pts,w,m[1],reta);this.x.save();this.x.translate(-w*.14,-w*.2);this.linha(pts,w*.34,m[2],reta);this.x.restore();return this}
 esp(f,cx=.5){f(1);this.x.save();this.x.translate(2*cx,0);this.x.scale(-1,1);f(-1);this.x.restore();return this}
 losango(x,y,a,b,f,m=OURO){const P=[[x,y-b],[x+a,y],[x,y+b],[x-a,y]];this.poli([[x,y-b*1.35],[x+a*1.35,y],[x,y+b*1.35],[x-a*1.35,y]],m[0]);this.poli([[x,y-b*1.22],[x+a*1.22,y],[x,y+b*1.22],[x-a*1.22,y]],m[1]);this.poli(P,f);this.poli([[x,y-b],[x+a,y],[x,y]],'#ffffff66');this.poli([[x,y+b],[x-a,y],[x,y]],'#00002044');return this}
 // arabesco de folhas, desenhado por nós
 arabesco(x,y,s,rot=0,m=OURO,f=1){const c=this.x;c.save();c.translate(x,y);c.rotate(rot);c.scale(s*f,s);const g=(P,w)=>this.filete(P,w,m);
  g([[0,0],[.1,-.35],[.45,-.5],[.7,-.25],[.5,-.02],[.33,-.18],[.45,-.28]],.055);g([[0,0],[-.05,-.4],[.12,-.75],[.4,-.9]],.05);g([[0,0],[.3,.12],[.6,.05],[.85,-.12]],.045);
  for(const[a,b,r]of[[.4,-.9,.6],[.85,-.12,1.4],[.1,-.6,-.4]]){c.save();c.translate(a,b);c.rotate(r);c.beginPath();c.moveTo(0,.1);c.quadraticCurveTo(-.1,-.04,0,-.2);c.quadraticCurveTo(.1,-.04,0,.1);c.fillStyle=m[1];c.fill();c.lineWidth=.02;c.strokeStyle=m[0];c.stroke();c.restore()}c.restore();return this}
 greca(x0,x1,y,h,n,m=OURO){const d=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+d*(i+.5);this.linha([[x-d*.42,y+h*.3],[x,y-h*.45],[x+d*.42,y+h*.3]],h*.13,m[1],1);this.poli([[x,y-h*.08],[x+d*.13,y+h*.16],[x,y+h*.4],[x-d*.13,y+h*.16]],m[2])}return this}
 botao(x,y,r,m=OURO){const c=this.x;for(const[k,f]of[[1.35,m[0]],[1,m[1]]]){c.beginPath();c.arc(x,y,r*k,0,7);c.fillStyle=f;c.fill()}c.beginPath();c.arc(x-r*.25,y-r*.3,r*.4,0,7);c.fillStyle=m[2];c.fill();return this}
 // multiplica as dobras do tecido, com sombra colorida como em anime
 dobras(n,cor=[96,84,150],f=1){const w=this.c.width,h=this.c.height,t=cv(w,h),k=t.getContext('2d',{willReadFrequently:true});k.drawImage(sombra[n],0,0,w,h);const a=k.getImageData(0,0,w,h),d=a.data;for(let i=0;i<d.length;i+=4){const s=1-(1-Math.min(1,d[i]/255*1.12))*f;for(let c=0;c<3;c++)d[i+c]=cor[c]+(255-cor[c])*s;d[i+3]=255}k.putImageData(a,0,0);this.x.save();this.x.setTransform(1,0,0,1,0,0);this.x.globalCompositeOperation='multiply';this.x.drawImage(t,0,0);this.x.restore();return this}
}
export const OURO=['#5b3413','#e0a63f','#fff0b4'],PRATA=['#33405e','#b9c8df','#ffffff'],ROSE=['#5c2130','#e39a86','#ffe6d6'],NEGRO=['#120c18','#4b3f5c','#a594bd'];
