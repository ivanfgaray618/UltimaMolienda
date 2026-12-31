/* Iglesia de San Miguel Arcángel según las fotos: muros ocre, portada y torre blancas, cornisas azul grisáceo,
   zócalo de mampostería oscura con franja clara, espadaña y torre con relojes. */
const ig=new THREE.Group();ig.position.set(iglesia[0],0,iglesia[1]);ig.rotation.y=-2.68;S.add(ig);apoyarEnTerreno(ig,...mundoLocal(110,190));
