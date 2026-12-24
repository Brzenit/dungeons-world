// Sala do 1x1 no jogo instalado: um cria e recebe um código, o outro digita. Os dois jogos se ligam direto (WebRTC);
// um servidor público da PeerJS só apresenta um ao outro. Por fora responde igual à Rede do navegador.
import{le}from'./amigo.js';
const LETRAS='ABCDEFGHJKMNPQRSTUVWXYZ23456789',TAM=5,PRE='dungeonsworld-1-',DEMORA=20000;
const GELO=[{urls:'stun:stun.l.google.com:19302'},{urls:'stun:stun.cloudflare.com:3478'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
const sorteia=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>LETRAS[b%LETRAS.length]).join('');
export const limpaCodigo=t=>String(t).toUpperCase().replace(/[^A-Z0-9]/g,'').slice(0,TAM);
let lib;const biblioteca=()=>lib??=new Promise((ok,nao)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=()=>ok(window.Peer);s.onerror=()=>{lib=null;nao(Error('peerjs'))};document.head.append(s)});
export class RedeCodigo{
 constructor(app){this.app=app;this.zera()}
 zera(){this.peer=this.con=this.d=null;this.pid='';this.morta=false;this.motivo='';this.n=this.visto=this.ouvi=0;clearInterval(this.vigia);clearTimeout(this.volta)}
 prepara(papel,codigo=''){this.papel=papel;this.codigo=codigo}
 async liga(){const v=this.vez=(this.vez||0)+1;this.larga();this.zera();try{const P=await biblioteca();if(v!=this.vez)return false;const ok=this.papel=='dono'?await this.cria(P,v):await this.busca(P,v);if(v!=this.vez)return false;if(ok)this.vigia=setInterval(()=>this.confere(),1000);return ok}catch(e){if(v==this.vez)this.motivo||=e.motivo||'servidor';return false}}
 // abre a linha com o servidor que apresenta os dois
 abre(P,id){return new Promise((ok,nao)=>{const s=this.app.salas,p=this.peer=new P(id,{debug:0,config:{iceServers:s?[]:GELO},...(s||{})}),t=setTimeout(()=>falha('servidor'),12000),falha=m=>{clearTimeout(t);p.destroy();nao(Object.assign(Error(m),{motivo:m}))};
  p.once('open',()=>{clearTimeout(t);ok(p)});p.on('error',e=>{if(e.type=='unavailable-id')falha('ocupado');else if(e.type=='peer-unavailable')this.aoFaltar?.();else if(!p.open)falha('servidor')});
  // caiu só a linha com o servidor: a luta segue, e ela volta para a sala continuar aceitando
  p.on('disconnected',()=>{if(p==this.peer&&!p.destroyed)setTimeout(()=>{if(p==this.peer&&!p.destroyed&&p.disconnected)p.reconnect()},2500)})})}
 async cria(P,v){for(let i=0;i<4;i++){this.codigo=sorteia(TAM);try{const p=await this.abre(P,PRE+this.codigo);if(v!=this.vez){p.destroy();return false}p.on('connection',c=>this.recebe(c));return true}catch(e){if(e.motivo!='ocupado')throw e}}return false}
 recebe(c){const diz=x=>c.on('open',()=>{c.send({x,v:this.app.versao});if(x!='oi')setTimeout(()=>c.close(),900)});if(c.metadata?.v!==this.app.versao)return diz('versao');if(this.con)return diz('cheia');diz('oi');this.usa(c)}
 async busca(P,v){await this.abre(P,PRE+'visita-'+sorteia(14));if(v!=this.vez)return false;/* a primeira ligação às vezes não fecha: tenta mais uma antes de desistir */await this.chama().catch(e=>{if(e.motivo!='rede'||v!=this.vez)throw e;return this.chama()});return true}
 chama(){return new Promise((ok,nao)=>{const c=this.peer.connect(PRE+this.codigo,{reliable:false,serialization:'json',metadata:{v:this.app.versao}});let fim=false;const falha=m=>{if(fim)return;fim=true;clearTimeout(t);c?.close();this.motivo=m;nao(Object.assign(Error(m),{motivo:m}))},t=setTimeout(()=>falha('rede'),DEMORA);if(!c){falha('servidor');return}
  this.aoFaltar=()=>falha('semsala');c.on('error',()=>falha('rede'));c.on('close',()=>falha('rede'));c.on('data',m=>{if(fim||!m?.x)return;if(m.x=='oi'){fim=true;clearTimeout(t);this.motivo='';this.usa(c);ok()}else falha(m.x=='versao'?'versao':'cheia')})})}
 usa(c){this.con=c;this.d=null;this.visto=0;this.pid=c.peer;this.ouvi=performance.now();c.on('data',m=>{if(c!=this.con||!m||typeof m!='object')return;this.ouvi=performance.now();if(m.x=='tchau'){this.perde(true);return}if(typeof m.n=='number'&&m.n>this.visto){this.visto=m.n;this.d=le(m.d)}});c.on('close',()=>c==this.con&&this.perde());c.on('error',()=>c==this.con&&this.perde())}
 // o dono volta a esperar; quem entrou tenta achar a sala de novo por um tempo
 perde(tchau){const c=this.con;this.con=this.d=null;c?.close();if(this.papel=='dono'||this.morta)return;if(tchau){this.motivo='saiu';this.morta=true;return}const v=this.vez,ate=performance.now()+45000,tenta=()=>{if(v!=this.vez||this.morta)return;if(performance.now()>ate){this.motivo='caiu';this.morta=true;return}this.chama().catch(()=>{if(v==this.vez)this.volta=setTimeout(tenta,2000)})};this.volta=setTimeout(tenta,1000)}
 confere(){if(this.con&&performance.now()-this.ouvi>12000)this.perde()}
 get eu(){return this.peer?.id||''}
 get ligada(){return!!this.con?.open}
 outros(){return this.con&&this.d?[{id:this.pid,d:this.d}]:[]}
 poe(d){const c=this.con;if(!d||!c?.open||c.dataChannel?.bufferedAmount>65536)return;c.send({n:++this.n,d})}
 larga(){const p=this.peer,c=this.con;this.peer=this.con=null;clearInterval(this.vigia);clearTimeout(this.volta);if(c?.open)try{c.send({x:'tchau'})}catch{}if(p)setTimeout(()=>p.destroy(),c?350:0)}
 sai(){this.vez=(this.vez||0)+1;this.larga();this.d=null}
}
