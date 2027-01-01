/* Pantallas de carga. Va antes que todo lo demás: se ve mientras se leen los archivos, se levanta el pueblo y la tarjeta compila los shaders.
   El navegador queda ocupado varios segundos en esa etapa, por eso los cambios son animaciones CSS de opacidad y giro: las mueve la tarjeta
   aunque el programa esté trabajando. Cada arranque muestra cuatro temas distintos y cada tema pasa a su versión zombi. */
const TEMAS_CARGA=[
 ['matias','La Ciudad Dulce','Villeta, Cundinamarca. La Ciudad Dulce.','Visita los trapiches de panela y las cascadas del Chupal.',0],
 ['patron','El patrón','El patrón de la Ciudad Dulce.','«Aquí la panela se respeta, y el alcalde también.»',1],
 ['rival','El rival','El rival.','«En la Ciudad Dulce, el que gasta más, manda más.»',1],
 ['hermanas','Las hermanas','Las hermanas.','«Dos chicas que conocen cada rincón de la Ciudad Dulce.»',0],
 ['empresaria','La empresaria','La empresaria.','«Inversiones, turismo y fincas de lujo en la Ciudad Dulce.»',1],
 ['independiente','La independiente','La independiente.','«En la Ciudad Dulce, ella manda en su propio imperio.»',1],
 ['noche','La empresaria','La empresaria.','«Dueña de la noche y el turismo de lujo en la Ciudad Dulce.»',1]];
const cargaP=(()=>{let n=0,ms=14000;try{n=+localStorage.getItem('villeta-carga')||0;ms=+localStorage.getItem('villeta-carga-ms')||14000;localStorage.setItem('villeta-carga',(n+4)%TEMAS_CARGA.length)}catch(_){}
 const t0=performance.now(),d=document.createElement('div'),N=4,T=Math.max(4,Math.min(8,ms/1000/N*1.05)),ciclo=(T*N).toFixed(2);d.className='pantalla-carga';d.setAttribute('role','status');d.setAttribute('aria-label','Cargando el juego');d.style.setProperty('--ciclo',ciclo+'s');
 for(let i=0;i<N;i++){const [id,sub,tit,txt,z]=TEMAS_CARGA[(n+i)%TEMAS_CARGA.length],q=document.createElement('section');q.style.animationDelay=(i?i*T-ciclo:0).toFixed(2)+'s';if(!i)q.className='primera';
  q.innerHTML='<img class="lam" src="public/carga/'+id+'.webp" alt="">'+(z?'<img class="lam zom" src="public/carga/'+id+'-z.webp" alt="">':'')+'<div class="logo-c"><img src="public/textures/logo.webp" alt=""><b>'+sub+'</b></div><p><strong>'+tit+'</strong><span>'+txt+'</span></p>';
  const m=q.querySelector('.zom');if(m)m.style.animationDelay=q.style.animationDelay;d.append(q)}
 const r=document.createElement('div');r.className='rueda-c';r.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="19"/><path d="M24 5a19 19 0 0116.500 9.500"/></svg><span>Cargando…</span>';d.append(r);document.getElementById('j').after(d);
 return{el:d,fin(){if(!d.isConnected||d.classList.contains('sale'))return;try{localStorage.setItem('villeta-carga-ms',Math.round(Math.min(60000,performance.now()-t0)))}catch(_){}d.classList.add('sale');setTimeout(()=>d.remove(),700)}}})();
