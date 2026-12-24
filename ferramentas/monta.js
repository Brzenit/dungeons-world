// Constrói o instalador. No Linux evita o wine: o desinstalador é extraído por código, sem rodar o .exe.
// node ferramentas/monta.js dono repositorio
const{build,Platform}=require('electron-builder'),[,,owner,repo]=process.argv,url=process.env.TESTE_URL;
if(!url&&!(owner&&repo))throw Error('faltou o dono e o nome do repositório');
if(process.platform!='win32')require('app-builder-lib/out/util/macosVersion').isMacOsCatalina=()=>true;
const linux=process.env.TESTE_LINUX;
build({targets:linux?Platform.LINUX.createTarget('AppImage'):Platform.WINDOWS.createTarget('nsis'),publish:'never',config:{extends:null,...require('js-yaml').load(require('fs').readFileSync('electron-builder.yml','utf8')),...(process.env.SAIDA?{directories:{output:process.env.SAIDA,buildResources:'construir'}}:{}),...(process.env.VERSAO?{extraMetadata:{version:process.env.VERSAO}}:{}),publish:url?{provider:'generic',url}:{provider:'github',owner,repo,releaseType:'release'}}}).then(f=>console.log(f.join('\n')),e=>{console.error(String(e.stack||e).slice(0,1500));process.exit(1)});
