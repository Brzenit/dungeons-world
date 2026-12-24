import*as T from'three';
import{C,halo,clamp}from'./base.js';
import{marcaFx}from'./brilho.js';
import{som}from'./som.js';
/* A defesa de um lutador, desenhada no corpo. Serve para qualquer personagem, de jogador ou de bot:
   vermelho = golpe pesado saindo, leva só 20% do dano; azul = suprema, não leva nada; aço = defesa levantada. Os números ficam em luta.js */
const COR=[null,C('#ff1f14'),C('#1f7dff'),C('#c8d2ee')],CLARO=[null,C('#ff8a4a'),C('#8fd4ff'),C('#ffffff')];
const TINTA=`if(mtz>0.){vec3 q=gl_FragColor.rgb;float l=dot(q,vec3(.34,.5,.16));gl_FragColor.rgb=mix(q,mix(vec3(1.7,1.02,.34),vec3(1.2,1.08,.78),smoothstep(.35,.95,l))*l,mtz);}{float s=aur.a;if(s>.001){
#ifdef OUTLINE
gl_FragColor.rgb=mix(gl_FragColor.rgb,aur.rgb*1.5+vec3(.12),s);
#else
float fr=pow(1.-abs(dot(normalize(normal),normalize(vViewPosition))),2.6);vec3 pw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float on=pow(.5+.5*sin(pw.y*9.-aurt*11.),6.);
gl_FragColor.rgb=mix(gl_FragColor.rgb,gl_FragColor.rgb*.78+aur.rgb*.22,.5*s)+aur.rgb*(fr*1.15+on*.16)*s;
#endif
}}`;
export class Guarda{
 // matiz: banha de ouro a roupa e o cabelo (0 a 1), para dois personagens iguais não se confundirem
 constructor(fx,matiz=0){this.fx=fx;this.mt={value:matiz};this.u={value:new T.Vector4};this.ut={value:0};this.fios=[];this.k=0;this.tipo=0;this.h=halo('#ffffff',3,0);this.h.renderOrder=2;this.h.visible=false;marcaFx(this.h);fx.cena.add(this.h)}
 // prende a aura nos materiais de um corpo; a arma fica de fora
 veste(o){const u=this.u,ut=this.ut;o.traverse(x=>{if(!x.isMesh)return;for(const m of[].concat(x.material)){if(!m.isMToonMaterial||m.userData.aur)continue;const i=m.fragmentShader.lastIndexOf('}');m.userData.aur=1;m.fragmentShader='uniform vec4 aur;uniform float aurt,mtz;\n'+m.fragmentShader.slice(0,i)+TINTA+m.fragmentShader.slice(i);m.uniforms.aur=u;m.uniforms.aurt=ut;m.uniforms.mtz=/SKIN|FACE|Face|EYE/.test(m.name)?SEM:this.mt;m.needsUpdate=true;if(m.isOutline&&m.outlineWidthFactor>0)this.fios.push([m,m.outlineWidthFactor])}});return this}
 // tipo 0, 1 ou 2; p = pés do personagem; limpa = só o corpo pintado, sem luz nem fagulha em volta
 passo(tipo,dt,p,limpa,alt=0){if(tipo&&tipo!=this.tipo){this.tipo=tipo;if(!limpa&&tipo==3){som.tom('triangle',330,220,.16,.09,{sobe:.004});som.varre(4200,2400,.12,.06,{q:4,sobe:.004,solta:.08})}else if(!limpa){som.tom(tipo==1?'sawtooth':'sine',tipo==1?98:523,tipo==1?147:1047,.28,.07,{sobe:.03});if(tipo==2)som.sino([1047,1568],.04,.7)}}
  const quer=tipo?limpa?.5:tipo==3?.55:1:0;this.k+=(quer-this.k)*(1-Math.exp(-dt*(quer?26:11)));if(this.k<.004)this.k=0;const k=this.k,q=this.tipo||1,c=COR[q];this.ut.value+=dt;if(k!=this.kv||q!=this.qv){this.kv=k;this.qv=q;this.u.value.set(c.r,c.g,c.b,k);for(const[m,w]of this.fios)m.outlineWidthFactor=w+.0095*k*k}
  const h=this.h;h.visible=k>.02&&!limpa;if(h.visible){h.position.set(p.x,p.y+alt+1.2,p.z);h.scale.set(2.4,2.5,1);h.material.color.copy(c);h.material.opacity=k*(.62+.1*Math.sin(this.ut.value*13))}
  if(tipo&&tipo!=3&&!limpa&&dt>0&&(this.tp=(this.tp||0)-dt)<0){this.tp=.028;for(let i=0;i<2;i++){const a=Math.random()*6.283,r=.3+Math.random()*.16;this.fx.part.poe({p:p.clone().add({x:Math.sin(a)*r,y:alt+Math.random()*1.3,z:Math.cos(a)*r}),v:c0.set(Math.sin(a)*.25,1.3+Math.random()*1.7,Math.cos(a)*.25).clone(),vida:.3+Math.random()*.35,tam:.3,tam1:.04,tipo:0,cor:Math.random()<.35?CLARO[q]:c,ar:1.1,al:.85})}}}
 apaga(){this.k=0;this.kv=-1;this.tipo=0;this.u.value.w=0;this.h.visible=false;for(const[m,w]of this.fios)m.outlineWidthFactor=w}
}
const c0=new T.Vector3,SEM={value:0};
