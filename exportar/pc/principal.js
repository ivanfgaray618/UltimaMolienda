/* Ventana de Windows para el juego. Pide la tarjeta gráfica dedicada y abre a pantalla completa. */
const{app,BrowserWindow,Menu,shell,ipcMain}=require('electron'),path=require('path');
for(const s of['force_high_performance_gpu','ignore-gpu-blocklist','enable-gpu-rasterization','disable-renderer-backgrounding'])app.commandLine.appendSwitch(s);
app.commandLine.appendSwitch('autoplay-policy','no-user-gesture-required');
if(!app.requestSingleInstanceLock())app.quit();
const juego=path.join(__dirname,'juego','index.html');
app.whenReady().then(()=>{Menu.setApplicationMenu(null);
 const v=new BrowserWindow({width:1280,height:720,show:false,backgroundColor:'#000000',fullscreen:!process.argv.includes('--ventana'),autoHideMenuBar:true,icon:path.join(__dirname,'icono.png'),webPreferences:{preload:path.join(__dirname,'puente.js'),contextIsolation:true,nodeIntegration:false,sandbox:true,backgroundThrottling:false}});
 v.once('ready-to-show',()=>v.show());v.loadFile(juego);
 v.webContents.on('before-input-event',(e,t)=>{if(t.type!='keyDown')return;if(t.key=='F11'){v.setFullScreen(!v.isFullScreen());e.preventDefault()}if(t.key=='F12'&&t.control)v.webContents.openDevTools({mode:'detach'})});
 v.webContents.on('will-navigate',(e,u)=>{if(!u.startsWith('file:'))e.preventDefault()});
 v.webContents.setWindowOpenHandler(({url})=>{if(/^https:/.test(url))shell.openExternal(url);return{action:'deny'}})});
app.on('second-instance',()=>{const v=BrowserWindow.getAllWindows()[0];if(v){if(v.isMinimized())v.restore();v.focus()}});
ipcMain.on('salir',()=>app.quit());
app.on('window-all-closed',()=>app.quit());
