/* Arma los instalables. Uso, desde la carpeta del juego:
     node exportar/exportar.js pc     → exportar/salida/Villeta-Instalador-*.exe y Villeta-Portable-*.exe
     node exportar/exportar.js apk    → exportar/salida/Villeta-*.apk
   Con VILLETA_OBRA=G:/carpeta todo se arma y se guarda en ese disco y no dentro del juego.
   PC necesita Node y baja Electron una vez. Android necesita el SDK (build-tools y una plataforma) y un JDK. */
const fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
const AQUI=__dirname,RAIZ=path.join(AQUI,'..'),OBRA=process.env.VILLETA_OBRA,SALIDA=path.join(OBRA||AQUI,'salida'),win=process.platform=='win32';
const VERSION=JSON.parse(fs.readFileSync(path.join(AQUI,'pc','package.json'),'utf8')).version,CODIGO=VERSION.split('.').reduce((a,n)=>a*100+ +n,0);/* la versión sale de pc/package.json */
const correr=(f,a,o={})=>execFileSync(f,a,{stdio:'inherit',...o}),vacia=d=>{fs.rmSync(d,{recursive:true,force:true});fs.mkdirSync(d,{recursive:true})};
function copiarJuego(d){vacia(d);for(const q of['index.html','style.css','src','public'])fs.cpSync(path.join(RAIZ,q),path.join(d,q),{recursive:true})}
fs.mkdirSync(SALIDA,{recursive:true});
function pc(){const D=path.join(OBRA||AQUI,'pc'),npm=win?'npm.cmd':'npm',npx=win?'npx.cmd':'npx',o={cwd:D,shell:win};if(OBRA){fs.mkdirSync(D,{recursive:true});for(const f of fs.readdirSync(path.join(AQUI,'pc')))if(!['node_modules','juego','salida'].includes(f))fs.cpSync(path.join(AQUI,'pc',f),path.join(D,f),{recursive:true})}copiarJuego(path.join(D,'juego'));if(!fs.existsSync(path.join(D,'node_modules','electron-builder')))correr(npm,['install','--no-audit','--no-fund'],o);correr(npx,['electron-builder','--win','--x64','--publish','never'],o);
 for(const f of fs.readdirSync(path.join(D,'salida')))if(f.endsWith(VERSION+'.exe'))fs.copyFileSync(path.join(D,'salida',f),path.join(SALIDA,f))}
function apk(){const D=path.join(AQUI,'android'),O=path.join(OBRA||D,'obra'),SDK=process.env.ANDROID_HOME||path.join(os.homedir(),'AppData','Local','Android','Sdk'),JDK=[process.env.JAVA_HOME,'C:/Program Files/Android/Android Studio/jbr'].find(q=>q&&fs.existsSync(path.join(q,'bin',win?'javac.exe':'javac')));if(!JDK)throw new Error('Falta un JDK: define JAVA_HOME');
 const num=v=>v.replace(/^android-/,'').split('.').reduce((a,n,i)=>a+n/1e3**i,0),ult=d=>fs.readdirSync(d).filter(v=>/^(android-)?[\d.]+$/.test(v)).sort((a,b)=>num(b)-num(a))[0],BT=path.join(SDK,'build-tools',ult(path.join(SDK,'build-tools'))),PL=path.join(SDK,'platforms','android-35','android.jar'),JAR=fs.existsSync(PL)?PL:path.join(SDK,'platforms',ult(path.join(SDK,'platforms')),'android.jar'),j=n=>path.join(JDK,'bin',n+(win?'.exe':'')),b=n=>path.join(BT,n+(win?'.exe':'')),lib=(n,a)=>correr(j('java'),['-cp',path.join(BT,'lib',n+'.jar'),...a]);
 vacia(O);copiarJuego(path.join(O,'assets','juego'));for(const q of['clases','dex'])fs.mkdirSync(path.join(O,q));
 correr(b('aapt2'),['compile','--dir',path.join(D,'res'),'-o',path.join(O,'res.zip')]);
 correr(b('aapt2'),['link','-o',path.join(O,'base.apk'),'-I',JAR,'--manifest',path.join(D,'AndroidManifest.xml'),'--version-code',''+CODIGO,'--version-name',VERSION,'--replace-version','--java',path.join(O,'clases'),path.join(O,'res.zip')]);
 correr(j('javac'),['-nowarn','-encoding','UTF-8','-source','11','-target','11','-classpath',JAR,'-d',path.join(O,'clases'),path.join(D,'java','Principal.java')]);
 const cl=fs.readdirSync(path.join(O,'clases','co','villeta','ultimamolienda')).filter(f=>f.endsWith('.class')).map(f=>path.join(O,'clases','co','villeta','ultimamolienda',f));
 lib('d8',['com.android.tools.r8.D8','--release','--min-api','26','--lib',JAR,'--output',path.join(O,'dex'),...cl]);
 /* los archivos del juego entran con jar y no con aapt2: en Windows aapt2 guarda las rutas con \\ y Android no las encuentra */correr(j('jar'),['ufM0',path.join(O,'base.apk'),'-C',path.join(O,'dex'),'classes.dex','-C',O,'assets']);
 correr(b('zipalign'),['-f','-p','4',path.join(O,'base.apk'),path.join(O,'alineado.apk')]);
 /* La llave firma las actualizaciones: guárdala. Sin ella Android no deja instalar una versión nueva encima. */const K=path.join(D,'villeta.keystore'),C=process.env.VILLETA_CLAVE||'villeta-pruebas';if(!fs.existsSync(K))correr(j('keytool'),['-genkeypair','-keystore',K,'-storepass',C,'-keypass',C,'-alias','villeta','-keyalg','RSA','-keysize','2048','-validity','10000','-dname','CN=Villeta la ultima molienda, C=CO']);
 const F=path.join(SALIDA,'Villeta-'+VERSION+'.apk');lib('apksigner',['com.android.apksigner.ApkSignerTool','sign','--ks',K,'--ks-pass','pass:'+C,'--key-pass','pass:'+C,'--ks-key-alias','villeta','--out',F,path.join(O,'alineado.apk')]);lib('apksigner',['com.android.apksigner.ApkSignerTool','verify','--print-certs',F]);fs.rmSync(O,{recursive:true,force:true})}
const q=process.argv[2];if(q=='pc')pc();else if(q=='apk')apk();else if(q=='todo'){apk();pc()}else console.log('Uso: node exportar/exportar.js pc | apk | todo');
