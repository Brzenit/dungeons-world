// Janela do jogo no computador: abre os arquivos de dentro do app, sem navegador e sem internet.
const{app,BrowserWindow,protocol,ipcMain,Menu,session}=require('electron'),fs=require('fs'),path=require('path');
const JOGO=path.join(__dirname,'..','jogo'),ORIGEM='dungeons://jogo';
const TIPO={html:'text/html; charset=utf-8',js:'text/javascript; charset=utf-8',css:'text/css; charset=utf-8',json:'application/json',webp:'image/webp',png:'image/png',woff2:'font/woff2',mp3:'audio/mpeg',txt:'text/plain; charset=utf-8'};
// só nos testes: outro servidor de salas, no lugar do público
const SALAS=!app.isPackaged&&process.env.DW_SALAS?{host:process.env.DW_SALAS.split(':')[0],port:+process.env.DW_SALAS.split(':')[1],path:'/',secure:false}:null;
const CSP="default-src 'self';script-src 'self' 'unsafe-inline';style-src 'self' 'unsafe-inline';img-src 'self' data: blob:;connect-src 'self' data: blob: https://0.peerjs.com wss://0.peerjs.com"+(SALAS?` http://${SALAS.host}:${SALAS.port} ws://${SALAS.host}:${SALAS.port}`:'')+";font-src 'self';object-src 'none';base-uri 'none';form-action 'none'";
protocol.registerSchemesAsPrivileged([{scheme:'dungeons',privileges:{standard:true,secure:true,supportFetchAPI:true,codeCache:true}}]);
app.commandLine.appendSwitch('force_high_performance_gpu');app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
app.setAppUserModelId('com.dungeonsworld.jogo');
let j,at={estado:'nada'};const dado=()=>path.join(app.getPath('userData'),'janela.json');
const le=()=>{try{return JSON.parse(fs.readFileSync(dado(),'utf8'))}catch{return{}}},guarda=o=>{try{fs.writeFileSync(dado(),JSON.stringify({...le(),...o}))}catch{}};
const cheia=v=>{if(!j)return;j.setFullScreen(v);guarda({cheia:v});j.webContents.send('tela',v)};
// repositório privado responde 404: aí o jogo só mostra a versão, sem aviso de erro; se virar público, passa a atualizar
const semAcesso=e=>e?.statusCode==404||/\b404\b/.test(e?.message||''),falhou=e=>{console.error('atualização:',e.message);avisa({estado:semAcesso(e)?'nada':'semrede'})};
const avisa=o=>{at=o;j?.webContents.send('atualiza',o)};
function abre(){const w=le();
 j=new BrowserWindow({width:1280,height:720,minWidth:960,minHeight:540,useContentSize:true,show:false,backgroundColor:'#0c0812',title:'Dungeons World',icon:path.join(__dirname,'icone.png'),fullscreen:w.cheia!==false,autoHideMenuBar:true,webPreferences:{preload:path.join(__dirname,'ponte.js'),contextIsolation:true,sandbox:true,nodeIntegration:false,spellcheck:false,backgroundThrottling:false,devTools:!app.isPackaged}});
 j.once('ready-to-show',()=>j.show());j.on('closed',()=>j=null);j.on('page-title-updated',e=>e.preventDefault());
 for(const q of['enter-full-screen','leave-full-screen'])j.on(q,()=>j.webContents.send('tela',j.isFullScreen()));
 // F11 ou Alt+Enter troca entre janela e tela cheia
 j.webContents.on('before-input-event',(e,k)=>{if(k.type=='keyDown'&&!k.isAutoRepeat&&(k.key=='F11'||k.alt&&k.key=='Enter')){e.preventDefault();cheia(!j.isFullScreen())}});
 // nada sai do jogo: sem abrir outras páginas nem janelas
 j.webContents.setWindowOpenHandler(()=>({action:'deny'}));j.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith(ORIGEM+'/'))e.preventDefault()});
 j.loadURL(ORIGEM+'/index.html')}
/* ---------- atualização: procura ao abrir, baixa por trás e troca quando a pessoa manda ou fecha o jogo ---------- */
let up=null,procurando=false;
async function procura(){if(!up||procurando||at.estado=='pronta'||at.estado=='baixando')return;procurando=true;avisa({estado:'procurando'});try{const r=await up.checkForUpdates();if(!r?.isUpdateAvailable)avisa({estado:'emdia'})}catch(e){falhou(e)}procurando=false}
function ligaAtualizacao(){if(!app.isPackaged||!fs.existsSync(path.join(process.resourcesPath,'app-update.yml')))return;up=require('electron-updater').autoUpdater;up.autoDownload=true;up.autoInstallOnAppQuit=true;up.allowDowngrade=false;
 up.on('update-available',i=>avisa({estado:'baixando',versao:i.version,pct:0}));up.on('download-progress',p=>avisa({...at,estado:'baixando',pct:Math.floor(p.percent)}));up.on('update-downloaded',i=>avisa({estado:'pronta',versao:i.version}));up.on('error',falhou);
 procura();setInterval(procura,60*60*1000)}
const ok=e=>e.senderFrame?.url.startsWith(ORIGEM+'/');
ipcMain.on('versao',e=>{e.returnValue=ok(e)?{versao:app.getVersion(),cheia:!!j?.isFullScreen(),at,atualiza:!!up,salas:SALAS}:null});
ipcMain.on('cheia',(e,v)=>ok(e)&&cheia(!!v));ipcMain.on('sai',e=>ok(e)&&app.quit());ipcMain.on('procura',e=>ok(e)&&procura());ipcMain.on('instala',e=>{if(ok(e)&&at.estado=='pronta')up.quitAndInstall(true,true)});
if(!app.requestSingleInstanceLock())app.quit();else{app.on('second-instance',()=>{if(j){if(j.isMinimized())j.restore();j.focus()}});
 app.on('session-created',s=>s.setSpellCheckerEnabled(false));
 app.whenReady().then(()=>{Menu.setApplicationMenu(null);session.defaultSession.setPermissionRequestHandler((w,p,f)=>f(['fullscreen','pointerLock','clipboard-sanitized-write'].includes(p)));
  protocol.handle('dungeons',async r=>{const u=new URL(r.url),f=path.normalize(path.join(JOGO,decodeURIComponent(u.pathname)));if(u.host!='jogo'||!f.startsWith(JOGO+path.sep))return new Response('',{status:404});try{return new Response(await fs.promises.readFile(f),{headers:{'content-type':TIPO[path.extname(f).slice(1)]||'application/octet-stream','content-security-policy':CSP,'x-content-type-options':'nosniff'}})}catch{return new Response('',{status:404})}});
  ligaAtualizacao();abre()});app.on('window-all-closed',()=>app.quit())}
