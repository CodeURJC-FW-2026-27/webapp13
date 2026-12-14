import * as database from "./database.js";

//function to build a new Zone object from the form data (can use to update or create a new Zone)
export function buildZone(req, newImage) {
  const name = req.body.formIndexName.toString();
  const difficulty = parseInt(req.body.formIndexDifficulty);

  const selectedRanks = req.body.formIndexRanks;
  const ranks = [0, 1, 2].map((rank) => selectedRanks?.includes(String(rank)));
  // function to map the ranks (ranks is an array that has the values 0, 1, or 2, but they can not be, f.e. [1,3], [3])

  const enviroment = req.body.formIndexEnviroment.toString();
  const temperature = parseInt(req.body.formIndexTemperature);
  const description = req.body.formIndexDescription.toString();

  return {
    name: name,
    difficulty: difficulty,
    ranks: ranks,
    image: newImage,
    enviroment: enviroment,
    temperature: temperature,
    description: description,
  };
}

//function to build the monsters from the form
export function buildMonster(req, newImage) {
  const name = req.body.name.toString();
  const difficulty = parseInt(req.body.difficulty);

  const selectedRanks = req.body.ranks;
  const ranks = [0, 1, 2].map((rank) => selectedRanks?.includes(String(rank)));
  // function to map the ranks (ranks is an array that has the values 0,1,or 2, but they can not be, f.e. [1,3], [3])

  const species = req.body.species;
  const elements = [req.body.element];
  const effects = [req.body.effects];
  const weaknesses = [req.body.weakness];
  const resistances = [req.body.resistances];
  const minSize = parseFloat(req.body.minSize);
  const maxSize = parseFloat(req.body.maxSize);
  const information = req.body.information.toString();

  return {
    name: name,
    difficulty: difficulty,
    ranks: ranks,
    image: newImage,
    species: species,
    elements: elements,
    effects: effects,
    weaknesses: weaknesses,
    resistances: resistances,
    minSize: minSize,
    maxSize: maxSize,
    information: information,
  };
}

//Verify if the Zone Values are correct, returns an error message to display or an empty string if everything is correct
export async function verifyZoneValues(zone, oldName) {
  if (zone.name === "") return "El nombre es obligatorio!";
  if (zone.name[0] !== zone.name[0].toUpperCase())
    return "La primera letra del nombre tiene que estar en mayuscula!";

  if (zone.name.length < 3 || zone.name.length > 100)
    return "El nombre no coincide con la longitud pedida!";

  //Verify if the name is unique in the database
  const currentNames = await database.getZoneNames();

  if (
    currentNames &&
    currentNames.includes(zone.name) &&
    zone.name !== oldName
  ) {
    return "El nombre tiene que ser unico!";
  }

  if (!zone.difficulty || zone.difficulty < 1 || zone.difficulty > 5)
    return "La dificultad es obligatoria!";
  if (!zone.image) return "La imagen es obligatoria!";
  if (!zone.ranks.some(Boolean)) return "Las categorias son obligatorias!";
  if (zone.enviroment === "") return "El entorno es obligatorio!";
  if (zone.enviroment.length < 3 || zone.enviroment.length > 250)
    return "El entorno no coincide con la longitud pedida!";
  if (zone.temperature < 0 || zone.temperature > 2)
    return "La temperatura es obligatoria";
  if (zone.description === "") return "La descripcion es obligatoria";
  if (zone.description.length < 3 || zone.description.length > 600)
    return "La descripcion no coincide con la longitud pedida!";

  return "";
}

//Verify if the Monster Values are correct, returns an error message to display or an empty string if everything is correct
export async function verifyMonsterValues(monster, zoneId, oldName = null) {
  if (!monster.name) return "El nombre es obligatorio!";
  if (monster.name[0] !== monster.name[0].toUpperCase())
    return "La primera letra del nombre tiene que estar en mayuscula!";

  if (monster.name.length < 3 || monster.name.length > 100)
    return "El nombre no coincide con la longitud pedida!";

  const monsterNames = await database.getMonsterNames(zoneId);

  if (
    monsterNames &&
    monsterNames.includes(monster.name) &&
    monster.name !== oldName
  )
    return "El nombre tiene que ser unico!";

  if (!monster.difficulty || monster.difficulty < 1 || monster.difficulty > 5)
    return "La dificultad es obligatoria!";
  if (!monster.ranks.some(Boolean)) return "Elige al menos una categoria!"; //some(Boolean) - if it has at least 1 Boolean value
  if (!monster.image) return "La imagen es obligatoria!";
  if (!monster.species) return "La especie es obligatoria!";
  if (!monster.elements[0]) return "El elemento es obligatorio!";
  if (!monster.effects[0]) return "El efecto es obligatorio!";
  if (!monster.weaknesses[0]) return "La debilidad es obligatoria!";
  if (!monster.resistances[0]) return "La resistencia es obligatoria!";
  if (!monster.habitat) return "El hábitat es obligatorio!";
  if (Number.isNaN(monster.minSize) || Number.isNaN(monster.maxSize))
    //isNan - verifify if they are not numbers (NAN) so i can return an error
    return "El tamaño minimo y maximo son obligatorios!";
  if (monster.minSize > monster.maxSize)
    return "El tamaño minimo no puede ser mayor que el maximo!";
  if (!monster.information) return "La informacion es obligatoria!";
  if (monster.information.length < 3 || monster.information.length > 600)
    return "La descripcion no coincide con la longitud pedida!";
  return "";
}