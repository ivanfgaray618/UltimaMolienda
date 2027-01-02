/* Lo único que la página puede pedirle a la ventana: cerrarse */
const{contextBridge,ipcRenderer}=require('electron');contextBridge.exposeInMainWorld('AppVilleta',{salir:()=>ipcRenderer.send('salir')});
