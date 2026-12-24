// Ponte entre a janela e o jogo: só estas funções passam.
const{contextBridge,ipcRenderer:i}=require('electron');const d=i.sendSync('versao')||{};
// guarda o último aviso, porque ele pode chegar antes de o jogo terminar de carregar
let at=d.at,ouve=null;i.on('atualiza',(_,o)=>{at=o;ouve?.(o)});
contextBridge.exposeInMainWorld('app',{versao:d.versao,atualiza:d.atualiza,cheia:d.cheia,salas:d.salas,
 aoAtualizar:f=>{ouve=f;f(at)},aoTela:f=>i.on('tela',(_,v)=>f(v)),telaCheia:v=>i.send('cheia',v),procura:()=>i.send('procura'),instala:()=>i.send('instala'),sai:()=>i.send('sai')});
