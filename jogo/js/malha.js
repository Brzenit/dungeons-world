import * as T from 'three';
/* Mais polígonos onde o contorno aparecia quadrado: cada triângulo vira quatro e o ponto do meio segue a curva da superfície
   (PN), não a reta. Quina de propósito e borda aberta ficam como estão. Os vértices antigos mantêm o mesmo número. */
export function arredonda(malha){const g=malha.geometry,at=g.attributes,P=at.position,NR=at.normal,n=P.count,ix=g.index.array,tot=g.groups.length?g.groups[0].count:ix.length;
 const ch=new Int32Array(n),mapa=new Map;for(let i=0;i<n;i++){const k=(P.getX(i)*2e4|0)+','+(P.getY(i)*2e4|0)+','+(P.getZ(i)*2e4|0);let v=mapa.get(k);if(v==null)mapa.set(k,v=mapa.size);ch[i]=v}
 // normal comum de quem divide a mesma posição (senão as costuras abrem)
 const M=mapa.size,nm=new Float32Array(M*3),viva=new Uint8Array(M),p0=new Int32Array(M);for(let i=0;i<n;i++){const v=ch[i];nm[v*3]+=NR.getX(i);nm[v*3+1]+=NR.getY(i);nm[v*3+2]+=NR.getZ(i);p0[v]=i}
 for(let v=0;v<M;v++){const l=Math.hypot(nm[v*3],nm[v*3+1],nm[v*3+2])||1;nm[v*3]/=l;nm[v*3+1]/=l;nm[v*3+2]/=l}for(let i=0;i<n;i++){const v=ch[i]*3;if(NR.getX(i)*nm[v]+NR.getY(i)*nm[v+1]+NR.getZ(i)*nm[v+2]<.8)viva[ch[i]]=1}
 const usos=new Map,ka=(a,b)=>{a=ch[a];b=ch[b];return a<b?a*M+b:b*M+a};for(let i=0;i<tot;i+=3)for(let e=0;e<3;e++){const k=ka(ix[i+e],ix[i+(e+1)%3]);usos.set(k,(usos.get(k)||0)+1)}
 const nomes=Object.keys(at),novo={};for(const k of nomes)novo[k]=[];const meio=new Map,si=at.skinIndex,sw=at.skinWeight;let c=n;
 const mid=(a,b)=>{const k=a<b?a*n+b:b*n+a;let v=meio.get(k);if(v!=null)return v;v=c++;meio.set(k,v);const d=[P.getX(b)-P.getX(a),P.getY(b)-P.getY(a),P.getZ(b)-P.getZ(a)],A=ch[a]*3,B=ch[b]*3,reta=usos.get(ka(a,b))!=2||viva[ch[a]]||viva[ch[b]],da=d[0]*nm[A]+d[1]*nm[A+1]+d[2]*nm[A+2],db=d[0]*nm[B]+d[1]*nm[B+1]+d[2]*nm[B+2];
  for(const q of nomes){const x=at[q],s=x.itemSize;if(q=='position')for(let e=0;e<3;e++)novo[q].push((x.getComponent(a,e)+x.getComponent(b,e))/2+(reta?0:(-da*nm[A+e]+db*nm[B+e])/8));
   else if(q=='normal'){const o=[0,1,2].map(e=>x.getComponent(a,e)+x.getComponent(b,e)),l=Math.hypot(...o)||1;novo[q].push(o[0]/l,o[1]/l,o[2]/l)}
   else if(q=='skinIndex'){const m={};for(let e=0;e<4;e++){const i=si.getComponent(a,e),j=si.getComponent(b,e);m[i]=(m[i]||0)+sw.getComponent(a,e)/2;m[j]=(m[j]||0)+sw.getComponent(b,e)/2}const l=Object.entries(m).sort((x,y)=>y[1]-x[1]).slice(0,4),t=l.reduce((s,q)=>s+q[1],0)||1;for(let e=0;e<4;e++){novo.skinIndex.push(+(l[e]?.[0]??0));novo.skinWeight.push((l[e]?.[1]??0)/t)}}
   else if(q!='skinWeight')for(let e=0;e<s;e++)novo[q].push((x.getComponent(a,e)+x.getComponent(b,e))/2)}return v};
 const o=[];for(let i=0;i<tot;i+=3){const a=ix[i],b=ix[i+1],d=ix[i+2],x=mid(a,b),y=mid(b,d),z=mid(d,a);o.push(a,x,z,x,b,y,z,y,d,x,y,z)}
 const r=new T.BufferGeometry;for(const q of nomes){const x=at[q],s=x.itemSize,arr=q=='skinIndex'?new Uint16Array(c*s):new Float32Array(c*s);for(let i=0;i<n;i++)for(let e=0;e<s;e++)arr[i*s+e]=x.getComponent(i,e);arr.set(novo[q],n*s);r.setAttribute(q,new T.BufferAttribute(arr,s))}
 r.setIndex(o);for(const x of g.groups)r.addGroup(0,o.length,x.materialIndex);malha.geometry=r;return o.length/3}
