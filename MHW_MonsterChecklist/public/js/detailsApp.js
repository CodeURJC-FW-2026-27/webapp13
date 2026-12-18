const difficultyMap = [
  [1, "⭐"],
  [2, "⭐⭐"],
  [3, "⭐⭐⭐"],
  [4, "⭐⭐⭐⭐"],
  [5, "⭐⭐⭐⭐⭐"],
];

const rankMap = [
  [0, "Low Rank"],
  [1, "High Rank"],
  [2, "Master Rank"],
];

const temperatureMap = [
  [0, "Frostbite"],
  [1, "Temperate climate"],
  [2, "Scorching"],
];

const speciesMap = [
  ["Fanged", "Fanged"],
  ["Wyvern", "Wyvern"],
  ["Bird Wyvern", "Bird-Wyvern"],
  ["Brute Wyvern", "Brute-Wyvern"],
  ["Fanged Wyvern", "Fanged-Wyvern"],
  ["Flying Wyvern", "Flying-Wyvern"],
  ["Piscine Wyvern", "Piscine-Wyvern"],
  ["Elder Dragon", "Elder Dragon"],
];

const elementsMap = [
  ["None", "None"],
  ["Fire", "Fire"],
  ["Water", "Water"],
  ["Thunder", "Thunder"],
  ["Ice", "Ice"],
  ["Dragon", "Dragon"],
];

const effectsMap = [
  ["None", "None"],
  ["Poison", "Poison"],
  ["Stun", "Stun"],
  ["Paralysis", "Paralysis"],
  ["Sleep", "Sleep"],
  ["Blastblight", "Blastblight"],
  ["Bleeding", "Bleeding"],
  ["Waterblight", "Waterblight"],
  ["Fireblight", "Fireblight"],
  ["Thunderblight", "Thunderblight"],
  ["Iceblight", "Iceblight"],
];

const weaknessesMap = [
  ["None", "None"],
  ["Fire", "Fire"],
  ["Water", "Water"],
  ["Thunder", "Thunder"],
  ["Ice", "Ice"],
  ["Dragon", "Dragon"],
];

const resistancesMap = [
  ["None", "None"],
  ["Fire", "Fire"],
  ["Water", "Water"],
  ["Thunder", "Thunder"],
  ["Ice", "Ice"],
  ["Dragon", "Dragon"],
];

function getDifficulty(monster) {
  return "⭐".repeat(monster.difficulty);
};

function getRanks(monster) {
  let s = "";
  if (monster.ranks[0]) {
    s += "LR ";
  }
  if (monster.ranks[1]) {
    s += "HR ";
  }
  if (monster.ranks[2]) {
    s += "MR";
  }
  if (s == "") {
    s = "None";
  }

  return s;
};


const templateMonsterCard= `
      <form class="editMonsterForm" action="/updateMonster?zoneId={{zoneId}}&monsterId={{_id}}"
            onsubmit="submitMonsterEdit(event)">
          <div class="card">
            <img
              class="card-img-top"
              src="/image?filename={{image}}"
              alt="..."
            />
            <div class="card-body">
              <h2 class="card-title h4 display-value" data-field="name">{{name}}</h2>
              <input name="name" value="{{name}}" type="text" class="edit-field form-control" id="formEditDetailsName"
              placeholder="{{name}}" required minlength="3" maxlength="100" pattern="[A-Z].*" style="display: none;"/>
              <!-- image input-->
                <!--Image (only - edition) -->
                <div class="mb-3 edit-field" style="display:none">
                  <label class="form-label">Cambiar imagen (opcional)</label>
                  <input
                    type="file"
                    name="formDetailsMonsterImage"
                    class="form-control"
                    accept="image/*"
                    onchange="previewMonsterImage(this)"
                  />
                </div>

                <table class="table">
                  <tbody>
                    <tr>
                      <td>Dificultad</td>
                      <td class="display-value" data-field="difficulty">{{getDifficulty}}</td>
                      <td>
                         <div class="edit-field" style="display:none">
                            {{#difficultyOptions}}
                            <div class="form-check form-check-inline">
                              <input class="form-check-input" type="radio" name="difficulty"
                                value="{{value}}" id="{{id}}" {{#checked}}checked{{/checked}} required />
                              <label class="form-check-label" for="{{id}}">{{label}}</label>
                            </div>
                            {{/difficultyOptions}}
                         </div>
                      </td>                  
                    </tr>
                    <tr>
                      <td>Categorias</td>

                      <td class="display-value" data-field="ranks">{{getRanks}}</td>
                      <td>
                        <div class="edit-field" style="display:none">
                          {{#rankOptions}}
                          <div class="form-check">
                            <input class="form-check-input" type="checkbox" name="ranks"
                              value="{{value}}" id="{{id}}" {{#checked}}checked{{/checked}} />
                            <label class="form-check-label" for="{{id}}">{{label}}</label>
                          </div>
                          {{/rankOptions}}
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td>Especie</td>
                      <td class="display-value" data-field="species">{{species}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">
                          <select class="form-select" name="species" aria-label="Especie" required>
                            {{#speciesOptions}}
                            <option value="{{value}}" {{#selected}}selected{{/selected}}>{{label}}</option>
                            {{/speciesOptions}}
                          </select>
                        </div>  
                      </td>
                    </tr>
                    <tr>
                      <td>Elemento</td>
                      <td class="display-value" data-field="element">{{#elements}} {{elements.0}} {{/elements}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">                          
                          <select class="form-select" id="formDetailsMonsterCategory" name="element" required>
                            {{#elementOptions}}
                              <option value="{{value}}" {{#selected}}selected{{/selected}}>{{label}}</option>
                            {{/elementOptions}}
                          </select>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td>Efectos inflingidos</td>
                      <td class="display-value" data-field="effects">{{effects.0}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">                          
                          <select class="form-select" id="formIndexMonsterStatus" name="effects" required>
                          {{#effectOptions}}
                              <option value="{{value}}" {{#selected}}selected{{/selected}}>{{label}}</option>
                            {{/effectOptions}}
                          </select>
                        </div>
                      </td>
                    </tr>

                    <tr>
                      <td>Debilidad</td>
                      <td class="display-value" data-field="weakness">{{#weaknesses}} {{weaknesses.0}} {{/weaknesses}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">
                          <select class="form-select" id="formIndexMonsterWeaknesses" name="weakness">
                          {{#weaknessOptions}}
                              <option value="{{value}}" {{#selected}}selected{{/selected}}>{{label}}</option>
                            {{/weaknessOptions}}
                          </select>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td>Resistencia</td>
                      <td class="display-value" data-field="resistance">{{#resistances}} {{resistances.0}} {{/resistances}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">
                          <select class="form-select" id="formIndexMonsterResistance" name="resistances" required>
                            {{#resistanceOptions}}
                              <option value="{{value}}" {{#selected}}selected{{/selected}}>{{label}}</option>
                            {{/resistanceOptions}}
                          </select>
                        </div>
                      </td>
                    </tr>
                    <tr>
                      <td>Habitat</td>
                      <td>{{habitat}}</td>
                    </tr>
                    <tr>
                      <td>Tamaño(en cm)</td>
                      <td class="display-value" data-field="size">{{getMinSize}} - {{getMaxSize}}</td>
                      <td>
                        <div class="form-group formDiv edit-field" style="display:none">
                          <div class="row">
                            <label for="formMonsterSizeMin" class="formButtonLabel">Tamaño monstruo(en cm)</label>
                            <div class="col">
                              <label for="formMonsterSizeMin" class="formButtonLabel">Minimo</label>
                              <input value="{{minSize}}" name="minSize" type="number" class="form-control"
                                id="formMonsterSizeMin" required />
                            </div>
                            <div class="col">
                              <label for="formMonsterSizeMax" class="formButtonLabel">Maximo</label>
                              <input name="maxSize" value="{{maxSize}}" type="number" class="form-control"
                                id="formMonsterSizeMax" required/>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <p class="card-text display-value" data-field="information">{{information}}</p>
                <div class="form-group formDiv edit-field" style="display: none;">
                  <label for="formMonsterDescription" class="formButtonLabel">Informacion</label>
                  <textarea name="information" class="form-control" id="formMonsterDescription" required
                    minlength="3" maxlength="600">{{information}}</textarea>
                </div>
                <button type="button"class="btn btn-primary deleteMonsterButton display-value" 
                onclick="deleteMonster(this)"
                data-idZone="{{zoneId}}" data-idMonster="{{_id}}" data-nameMonster="{{name}}"
                >Borrar</button
                >
                <button type="button" class="btn btn-primary display-value" 
                onclick="convertCardToEditForm(this)" 
                data-idMonster="{{_id}}" data-idZone="{{zoneId}}"
                >Editar</button>
                <button type="submit" class="btn btn-success edit-field saveMonsterButton" 
                  style="display: none;">Guardar</button>
                <button type="button" class="btn btn-secondary edit-field"
                  onclick="cancelEditMonster(this)" style="display: none;">Cancelar</button>
              </div>
            </div>
          </form>
      `
async function deleteZone(){
    const deleteButton=document.getElementById("deleteZoneButton");
    const zoneId=deleteButton.getAttribute("data-idZone");
    const nameZone=deleteButton.getAttribute("data-nameZone");
    const p = document.getElementById("p-loading");

    //Spinner
    const loadingBox= document.getElementById("loadingBox");
    const formZone= document.getElementById("detailsDiv");
    loadingBox.style.display="block";//show Spinner
    formZone.style.display="none"; //Hide Form
    p.innerHTML = "Borrando la zona: "+ nameZone;
    //Confirmation
    isDelete=confirmDelete(nameZone);

    //Delete/Cancel delete
    if(isDelete){
        const response = await fetch(`/deleteZone?id=${zoneId}`)
        if (response.ok){
            window.location.href="/";
        }
    }else{
        loadingBox.style.display="none";//hide Spinner
        formZone.style.display="block"; //show Form
    }
}

async function submitMonster(event) {
    event.preventDefault();
    const form = event.target;

    const zoneId=form.getAttribute("data-idZone");
    const nameZone=form.getAttribute("data-nameZone");

    const monsterFormData= new FormData(form);
    const errorBox = document.getElementById("formError");
    const loadingBox= document.getElementById("loadingBox");
    const formZone= document.getElementById("detailsDiv");
    const p = document.getElementById("p-loading");
    const monstersList=document.getElementById("monstersList");

    //spinner
    errorBox.style.display = "none";
    loadingBox.style.display="block";//show Spinner
    formZone.style.display="none"; //Hide Form
    p.innerHTML = "Añadiendo el monstruo a la zona: "+ nameZone
    try{       
        //
///     Error management on client are still missing
        //
        //Send monster to Server
        let response = await fetch(form.action,{
            method: "POST",
            body: monsterFormData,
        });
        //to this point new Zone is created, now we redirect the User
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result.error || `Error del servidor (${response.status})`);
        }
        // Success: show Details Main Page and the new Monster Created
        loadingBox.style.display="none";//hide Spinner
        formZone.style.display="block"; //show Form
        if (result.arrayMonsters.length===1){
          console.log("Entro al IF")
          monstersList.innerHTML="";
        }
        result.newMonster.zoneId=zoneId;
        addMonsterToHTML(result.newMonster,monstersList)
        //Clean the Form inputs
        form.reset();
              
        }catch(error){
         errorBox.textContent = error.message;
        errorBox.style.display = "block";
        loadingBox.style.display="none";//hide Spinner
        formZone.style.display="block"; //show Form
      }
    }

async function deleteMonster(deleteButton){
  //const deleteButton=document.getElementById("deleteMonsterButton");
  const DOM= document
  const monsterCard = deleteButton.closest(".editMonsterForm");
  const zoneId=deleteButton.getAttribute("data-idZone");
  const monsterId=deleteButton.getAttribute("data-idMonster");
  const nameMonster=deleteButton.getAttribute("data-nameMonster");
  const monstersList = document.getElementById("monstersList")
      
  console.log(zoneId+""+monsterId+" "+nameMonster)
  const p = document.getElementById("p-loading");

  //show Spinner hide Details
  const loadingBox= document.getElementById("loadingBox");
  const formZone= document.getElementById("detailsDiv");
  loadingBox.style.display="block";//show Spinner
  formZone.style.display="none"; //Hide Form
  p.innerHTML = "Borrando el monstruo: "+ nameMonster;

  try{


    
    //delete on server
    const response = await fetch(`/deleteMonster?zoneId=${zoneId}&monsterId=${monsterId}`)
    
    const result = await response.json();
    const arrayMonsters= result.monstersArray;
    //clear the Monsters array
    if (arrayMonsters.length === 0){
      monstersList.innerHTML = "No monsters found.";
      return;
    }else{      
      //delete the card from the Client side
      monsterCard.innerHTML;
    }
  }catch (error){
    console.error("Error")
  }finally{
    //Show Detail hide Spinner
    loadingBox.style.display="none";//hide Spinner
    formZone.style.display="block"; //show Form
  }
  
    
}
function confirmDelete(name){
    return confirm(`¿Estas seguro que quieres borrar la zona: ${name} con todos sus monstruos asociados?`);
}
function addMonsterToHTML(monster,monsterList){
      let output= Mustache.render(templateMonsterCard,monster)
      monsterList.innerHTML+= output;
      
}



async function convertCardToEditForm(button){
  const card = button.closest(".card"); 
  const zoneId = button.getAttribute("data-idZone");
  const monsterId = button.getAttribute("data-idMonster");
  //Show form inputs hide | static values
  for(const field of card.querySelectorAll(".display-value")){      
    field.style.display="none";      
  }
  for(const field of card.querySelectorAll(".edit-field")){
    field.style.display="block";
  }

  try{
      //wait for the server to return the monster to Edit
      let response= await fetch (`/editThisMonster?monsterId=${monsterId}&zoneId=${zoneId}`);
      const monster = await response.json();
      console.log(monster)

      if (!response.ok) {
      throw new Error(monster.error || "No se pudieron cargar los datos");
    }

    //Select the inputs by the input "name"
    //filling the input for monsters name
    card.querySelector('[name="name"]').value = monster.name;

    //filling the input for difficulty
    const difficultyInput = card.querySelector(`[name="difficulty"][value="${monster.difficulty}"]`);
    if (difficultyInput) difficultyInput.checked = true;

    //filling the input of ranks
    for(let index =0;index<monster.ranks.length;index++){
      const rankInput = card.querySelector(`[name="ranks"][value="${index}"]`);
      if (rankInput){
        rankInput.checked = monster.ranks[index];
      }
    }
    //filling the input species
    card.querySelector('[name="species"]').value = monster.species;
    //filling the input element
    card.querySelector('[name="element"]').value = monster.elements[0];
    //filling the input effects
    card.querySelector('[name="effects"]').value = monster.effects[0];
    //filling the input weakness
    card.querySelector('[name="weakness"]').value = monster.weaknesses[0];
    //filling the input resistances
    card.querySelector('[name="resistances"]').value = monster.resistances[0];
    //filling the input minSize
    card.querySelector('[name="minSize"]').value = monster.minSize;
    //filling the input maxSize
    card.querySelector('[name="maxSize"]').value = monster.maxSize;
    //filling the input information
    card.querySelector('[name="information"]').value = monster.information;

  } catch (error) {
    //console.error("Error al preparar la edición:", error);
    //alert(error.message);
  }

}
