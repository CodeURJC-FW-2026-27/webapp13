import * as database from "./database.js";

const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 100;

const ENV_MIN_LENGTH = 3;
const ENV_MAX_LENGTH = 100;

const DESC_MIN_LENGTH = 3;
const DESC_MAX_LENGTH = 100;

const INFO_MIN_LENGTH = 3;
const INFO_MAX_LENGTH = 600;

//function to build a new Zone object from the form data (can use to update or create a new Zone)
export function buildZone(req, image) {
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
    image: image,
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
  const habitat = req.body.habitat;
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
    habitat: habitat,
    minSize: minSize,
    maxSize: maxSize,
    information: information,
  };
}

//Verify if the Zone Values are correct, returns an error message to display or an empty string if everything is correct
export function verifyZoneValues(zone) {
  let errors = {};

  if (zone.name === "") errors.name = "El nombre es obligatorio!";
  else if (zone.name[0] !== zone.name[0].toUpperCase())
    errors.name = "La primera letra del nombre tiene que estar en mayuscula!";
  else if (
    zone.name.length < NAME_MIN_LENGTH ||
    zone.name.length > NAME_MAX_LENGTH
  )
    errors.name = `El nombre no coincide con la longitud pedida! (Entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH})`;

  if (isNaN(zone.difficulty) || zone.difficulty < 1 || zone.difficulty > 5)
    errors.difficulty = "La dificultad es obligatoria!";

  if (!zone.image) errors.image = "La imagen es obligatoria!";

  if (!zone.ranks.some(Boolean))
    errors.ranks = "Las categorias son obligatorias!";

  if (zone.enviroment === "") errors.enviroment = "El entorno es obligatorio!";
  else if (zone.enviroment.length < 3 || zone.enviroment.length > 250)
    errors.enviroment = `El entorno no coincide con la longitud pedida! (Entre ${ENV_MIN_LENGTH} y ${ENV_MAX_LENGTH})`;

  if (isNaN(zone.temperature) || zone.temperature < 0 || zone.temperature > 2)
    errors.temperature = "La temperatura es obligatoria";

  if (zone.description === "")
    errors.description = "La descripcion es obligatoria";
  else if (zone.description.length < 3 || zone.description.length > 600)
    errors.description = `La descripcion no coincide con la longitud pedida! (Entre ${DESC_MIN_LENGTH} y ${DESC_MAX_LENGTH})`;

  return { errors: errors, errorFlag: Object.keys(errors).length != 0 };
  //Object.keys(errors).length is basically to check if errors has any variables (in this case, to see if there's an error)
}

export async function verifyZoneUniqueName(name, oldName = "") {
  let error = "";
  const currentNames = await database.getZoneNames();

  if (currentNames && currentNames.includes(name) && name !== oldName) {
    error = "El nombre tiene que ser unico!";
  }
  return { errorName: error, errorFlagName: error !== "" };
}

export async function verifyMonsterUniqueName(
  monsterName,
  zoneId,
  oldName = "",
) {
  let error = "";
  const monsterNames = await database.getMonsterNames(zoneId);

  if (
    monsterNames &&
    monsterNames.includes(monsterName) &&
    monsterName !== oldName
  ) {
    error = "El nombre tiene que ser unico!";
  }

  return { errorName: error, errorFlagName: error !== "" };
}

//Verify if the Monster Values are correct, returns an error message to display or an empty string if everything is correct
export function verifyMonsterValues(monster) {
  let errors = {};

  if (!monster.name) errors.name = "El nombre es obligatorio!";
  else if (monster.name[0] !== monster.name[0].toUpperCase())
    errors.name = "La primera letra del nombre tiene que estar en mayuscula!";
  else if (
    monster.name.length < NAME_MIN_LENGTH ||
    monster.name.length > NAME_MAX_LENGTH
  )
    errors.name = `El nombre no coincide con la longitud pedida! (Entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH})`;

  if (!monster.difficulty || monster.difficulty < 1 || monster.difficulty > 5)
    errors.difficulty = "La dificultad es obligatoria!";

  if (!monster.ranks.some(Boolean))
    errors.ranks = "Elige al menos una categoria!";

  if (!monster.species) errors.species = "La especie es obligatoria!";

  if (!monster.elements[0]) errors.elements = "El elemento es obligatorio!";

  if (!monster.effects[0]) errors.effects = "El efecto es obligatorio!";

  if (!monster.weaknesses[0])
    errors.weaknesses = "La debilidad es obligatoria!";

  if (!monster.resistances[0])
    errors.resistances = "La resistencia es obligatoria!";

  if (!monster.habitat) errors.habitat = "El hábitat es obligatorio!";

  if (Number.isNaN(monster.minSize) || Number.isNaN(monster.maxSize))
    errors.size = "El tamaño minimo y maximo son obligatorios!";
  else if (monster.minSize > monster.maxSize)
    errors.size = "El tamaño minimo no puede ser mayor que el maximo!";

  if (!monster.information)
    errors.information = "La informacion es obligatoria!";
  else if (
    monster.information.length < INFO_MIN_LENGTH ||
    monster.information.length > INFO_MAX_LENGTH
  )
    errors.information = `La descripcion no coincide con la longitud pedida! (Entre ${INFO_MIN_LENGTH} y ${INFO_MAX_LENGTH})`;

  return { errors: errors, errorFlag: Object.keys(errors).length != 0 };
}

export function verifySearchBarTerm(term){
  return term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}
