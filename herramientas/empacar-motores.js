/* Mete los sonidos de moto de src/sound en un .js, para que el juego pueda cambiarles el tono también cuando se abre como archivo.
   Si cambias alguno de los mp3, corre desde la carpeta del juego: node herramientas/empacar-motores.js */
const fs=require('fs'),path=require('path'),D=path.join(__dirname,'..','src','sound'),q=n=>fs.readFileSync(path.join(D,n+'.mp3')).toString('base64');
fs.writeFileSync(path.join(D,'motores-datos.js'),'/* Generado por herramientas/empacar-motores.js */\nwindow.MOTORES_MP3='+JSON.stringify({a:[1,2,3].map(i=>q('encender moto '+i)),g:[1,2,3].map(i=>q('motor de moto acelerando '+i))})+';\n');
console.log('listo');
