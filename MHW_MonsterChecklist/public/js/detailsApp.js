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
        addMonsterToHTML(result.newMonster,monstersList,zoneId)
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
    monstersList.innerHTML="";
    if (arrayMonsters.length === 0){
      monstersList.innerHTML = "No monsters found.";
      return;
    }else{      
      //Refill it with Monsters Array updated
      for(const monster of arrayMonsters){
          addMonsterToHTML(monster,monstersList,zoneId)
      }
    }

  
  }catch (error){
    console.error("Error")
  }finally{
    //Show Detail hide Spinner
    loadingBox.style.display="none";//hide Spinner
    formZone.style.display="block"; //show Form
  }
  
    
}


//WIP
async function convertCardToEditable(){

}


function confirmDelete(name){
    return confirm(`¿Estas seguro que quieres borrar la zona:
         ${name} con todos sus monstruos asociados?`);
}
function addMonsterToHTML(monster,monsterList,zoneId){
      monsterList.innerHTML+=
      `
      <div class="card">
            <img
              class="card-img-top"
              src="/image?filename=${monster.image}"
              alt="..."
            />
            <!-- PONER IMAGER-->
            <div class="card-body">
              <h2 class="card-title h4">${monster.name}</h2>
              <table class="table">
                <tbody>
                  <tr>
                    <td>Dificultad</td>
                    <td>${getDifficulty(monster)}</td>
                  </tr>
                  <tr>
                    <td>Categorias</td>

                    <td>${getRanks(monster)}</td>
                  </tr>
                  <tr>
                    <td>Especie</td>
                    <td>${monster.species}</td>
                  </tr>
                  <tr>
                    <td>Elemento</td>
                    <td>${monster.elements[0]}</td>
                  </tr>
                  <tr>
                    <td>Efectos inflingidos</td>
                    <td>${monster.effects[0]}</td>
                  </tr>
                  <tr>
                    <td>Debilidad</td>
                    <td>${monster.weaknesses[0]}</td>
                  </tr>
                  <tr>
                    <td>Resistencia</td>
                    <td>${monster.resistances[0]}</td>
                  </tr>
                  <tr>
                    <td>Habitat</td>
                    <td>${monster.habitat}</td>
                  </tr>
                  <tr>
                    <td>Tamaño(en cm)</td>
                    <td>${parseInt(monster.minSize)} - ${parseInt(monster.maxSize)}</td>
                  </tr>
                </tbody>
              </table>
              <p class="card-text">${monster.information}</p>
              <button class="btn btn-primary deleteMonsterButton" onclick="deleteMonster(this)"
                data-idZone="${zoneId}" data-idMonster="${monster._id}" data-nameMonster="${monster.name}"                                
                >Borrar</button
              >
              <a
                class="btn btn-primary"
                href="/formMonster?zoneId=${zoneId}&monsterId=${monster._id}"
                >Editar</a
              >
              </div>
              </div>
      `
}