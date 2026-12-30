const capitulos=[
[1,'Acabas de bajarte del bus de Flota Águila. Las calles están vacías y tu abuela Rosa no contesta. Ella siempre vende en el Parque La Molienda.'],
[2,'En su puesto hay una nota: «Mija, la gente se puso rara después de probar la panela nueva. Me escondí en la iglesia».'],
[3,'El sacristán susurra: «Doña Rosa se fue al trapiche. Dijo que allá empezó todo».'],
[4,'En las pailas hay un químico verde. La abuela dejó escrito: «Corrió al río. Hay que cerrar la bocatoma antes de que llegue al pueblo».'],
[5,'Cierras la compuerta. Por radio oyes a Rosa: «Estoy en el Salto de los Micos. Tengo la receta de la cura, pero vienen muchos».']];

/* La abuela le habla al personaje que creaste. */
const textoCap=i=>capitulos[i][1].replace('Mija',personaje.sexo=='m'?'Mija':'Mijo');
