import {
  difficultyMap,
  effectsMap,
  elementsMap,
  rankMap,
  resistancesMap,
  speciesMap,
  temperatureMap,
  weaknessesMap,
} from "./defaultVariables.js";

//function to render the zone form in edit mode or new mode depending if the zone parameter is null (it's a default parameter)
export function renderZoneForm(res, zone = null) {
  const isEdit = zone !== null; // verify and connvert zone to chech if its null (==)

  res.render("zoneForm.html", {
    headerTitle: isEdit
      ? "Actualizar Zona"
      : "Formulario para añadir Zonas de caza",

    isEdit, // if it's a new zone or it's to edit a zone
    zone, // when it's a new zone, this is null: {{zone.name}} doesn't return anything
    submitLabel: isEdit ? "Actualizar" : "Guardar",
    cancelLink: isEdit ? `/details?id=${zone._id}` : "/",

    difficultyOptions: makeRadioSelector(
      difficultyMap,
      (parameter) => zone?.difficulty === parameter, // arrow function that we atribute to a variable in the makeRadioSelector function
      "formIndexDifficultyButton",
    ), // calculate the isDiff1 to isDiff5 to be true or false so they can be used in the moustache view

    rankOptions: makeRadioSelector(
      rankMap,
      (parameter) => zone?.ranks?.[parameter] === true,
      "formIndexRank",
    ), // same, need boolean values

    temperatureOptions: makeRadioSelector(
      temperatureMap,
      (parameter) => zone?.temperature === parameter,
      "formIndexTemperature",
    ), // same
  });
}

//function to render the monster form in edit mode or new mode depending if the zone parameter is null (it's a default parameter)
export function renderMonsterForm(res, zone, monster = null) {
  const isEdit = monster !== null;

  res.render("pageTemplate.html", {
    headerTitle: isEdit ? "Editar monstruo" : "Añadir monstruo",
    zone,
    monster,
    isEdit,

    formAction: isEdit
      ? `/updateMonster?zoneId=${zone._id}&monsterId=${monster._id}`
      : `/newMonster?id=${zone._id}`,

    submitLabel: isEdit ? "Actualizar" : "Crear",
    cancelLink: `/details?id=${zone._id}`,
    imageRequired: !isEdit,

    difficultyOptions: makeRadioSelector(
      difficultyMap,
      (parameter) => monster?.difficulty === parameter,
      "monsterDifficulty",
    ),

    rankOptions: makeRadioSelector(
      rankMap,
      (parameter) => monster?.ranks?.[parameter] === true,
      "monsterRank",
    ),

    speciesOptions: makeMultiOptions(speciesMap, monster?.species),

    elementOptions: makeMultiOptions(elementsMap, monster?.elements?.[0]),

    effectOptions: makeMultiOptions(effectsMap, monster?.effects?.[0]),

    weaknessOptions: makeMultiOptions(weaknessesMap, monster?.weaknesses?.[0]),

    resistanceOptions: makeMultiOptions(
      resistancesMap,
      monster?.resistances?.[0],
    ),
  });
}

export function makeRadioSelector(choices, isChecked, idPrefix) {
  return choices.map(([value, label]) => ({
    value,
    label,
    id: `${idPrefix}${value}`,
    checked: isChecked(value),
  }));
}

export function makeMultiOptions(choices, currentValue) {
  return choices.map(([value, label]) => ({
    value,
    label,
    selected: value === currentValue,
  }));
}

export function addEditOptionsToMonster(arrayMonsters){
  return (arrayMonsters ?? []).map((monster)=>{
    const id= monster._id.toString();
    
    //A cada Objeto de Montruo le añado las siguientes funciones para que con Mustache 
    // se rellene el formulario de edicion de cada uno de los monstruos
    return Object.assign({},monster,{
      editDifficultyOptions: makeRadioSelector(
        difficultyMap,
        (value) => monster.difficulty === value,
        `editDifficulty-${id}-`,
      ),
      editRankOptions: makeRadioSelector(
        rankMap,
        (value) => monster.ranks?.[value] === true,
        `editRank-${id}-`,
      ),
      editSpeciesOptions: makeMultiOptions(speciesMap, monster.species),
      editElementOptions: makeMultiOptions(elementsMap, monster.elements?.[0]),
      editEffectOptions: makeMultiOptions(effectsMap, monster.effects?.[0]),
      editWeaknessOptions: makeMultiOptions(weaknessesMap, monster.weaknesses?.[0]),
      editResistanceOptions: makeMultiOptions(resistancesMap, monster.resistances?.[0]),
    })
})
}

