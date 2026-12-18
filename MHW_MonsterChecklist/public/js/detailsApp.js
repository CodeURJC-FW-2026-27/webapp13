async function deleteZone(){
    const deleteButton=document.getElementById("deleteZoneButton");
    const zoneId=deleteButton.getAttribute("data-idZone");
    const nameZone=deleteButton.getAttribute("data-nameZone");
    const p = document.getElementById("p-loading");
  
    //Delete or Cancel
    if(confirmDelete(nameZone)){
      //Spinner
      const loadingBox= document.getElementById("loadingBox");
      const formZone= document.getElementById("detailsDiv");
      p.innerHTML = "Borrando la zona: "+ nameZone;
      loadingBox.style.display="block";//show Spinner
      formZone.style.display="none"; //Hide Form

      try{
        const response = await fetch(`/deleteZone?id=${zoneId}`);
        if (response.ok){
            window.location.href="/";
        }

      }catch(error){
        loadingBox.style.display = "none";
        formZone.style.display = "block";
        alert(error.message);
      }
    }
}

async function submitMonster(event) {
    event.preventDefault();
    const form = event.target;

    //Necesitamos el id de la zona y su nombre para la creacion del monstruo
    const zoneId=form.getAttribute("data-idZone");
    const nameZone=form.getAttribute("data-nameZone");
    const action=form.querySelector('[name="formIndexAction"]').value;

    //Contruyo un FormData del monstruo que pasare al servidor
    const monsterFormData= new FormData(form);
    const errorBox = document.getElementById("formError");//Linea sin utilidad, para la gestion de errores
    const loadingBox= document.getElementById("loadingBox");//el Spinner
    const formZone= document.getElementById("detailsDiv");//El formulario de crear Monstruo
    const p = document.getElementById("p-loading"); //Texto informativo para el usuario
    const monstersList=document.getElementById("monstersList"); //la lista de los monstruos creados de la zona

    //spinner
    errorBox.style.display = "none";// Esconder la caja de errores
    loadingBox.style.display="block";//show Spinner
    formZone.style.display="none"; //Hide Form newMonsters
    p.innerHTML = "Añadiendo el monstruo a la zona: "+ nameZone
    try{       
        //
///     Error management on client are still missing
        //
        //Send monster to Server
        let response = await fetch(action,{
            method: "POST",
            body: monsterFormData,
        });
        //to this point new Zone is created, now we redirect the User
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result.error || `Error del servidor (${response.status})`);
        }
        console.log(result.count)
        if (result.count === 1) monstersList.innerHTML = ""; // quita "<p>No monsters found</p>."
        monstersList.insertAdjacentHTML("beforeend", result.html); //luego añade el nuevo monstruo al html

        //Clean the Form inputs
        form.reset();
              
        }catch(error){
        errorBox.textContent = error.message;
        errorBox.style.display = "block";
      }finally{
        loadingBox.style.display="none";//hide Spinner
        formZone.style.display="block"; //show Form
      }
    }

async function submitMonsterEdit(event){
  event.preventDefault();
  const form= event.target;
  const card=form.querySelector(".card")
  const errorBox = card.querySelector(".monster-error");
  
  //"Creacion" del spinner
  const detailsDiv = document.getElementById("detailsDiv")
  const loadingBox= document.getElementById("loadingBox");
  const p = document.getElementById("p-loading"); //Texto informativo para el usuario
  p.innerHTML ="Guardando los cambios";//Texto informativo para el usuario
  
  const formData = new FormData(form); // antes de bloquear el formulario
  form.inert = true; // nada se puede tocar del formulario mientras se envía

  //"Mostrar" el spinner 
  loadingBox.style.display="block";//show Spinner
  detailsDiv.style.display="none";//ocultar Details

  errorBox.style.display = "none";//esconder caja de notificaion de errores

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(result.error || `Error del servidor (${response.status})`);
    }

    //Manipulationg the DOM. 
    // The Card of the updated monster(inputs included) will substitute the OLD Card
    //result = updatedMonster, form = the Old Monster HTML card
    form.outerHTML = result.html;

  } catch (error) {
    // Remain hidden
    errorBox.textContent = error.message;
    errorBox.style.display = "block";
  }finally{
    loadingBox.style.display="none";//show Spinner
    detailsDiv.style.display="block";//ocultar Details
    form.inert = false;//formulario vuelve a ser editable
  }
}

async function deleteMonster(deleteButton){
  //const deleteButton=document.getElementById("deleteMonsterButton");
  const monsterCard = deleteButton.closest(".editMonsterForm");
  const zoneId=deleteButton.getAttribute("data-idZone");
  const monsterId=deleteButton.getAttribute("data-idMonster");
  const nameMonster=deleteButton.getAttribute("data-nameMonster");
  const monstersList = document.getElementById("monstersList")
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
    
    //Comprobar si hubo errores
    if (!response.ok || !result.succes) {
      throw new Error("No se pudo borrar el monstruo");
    }
    //No hay errores
    monsterCard.remove()//Quito del propio DOM el fragmento de HTML del Monstruo seleccionado para ser borrado

    //Si la lista de monstruos nueva esta vacia-> informar al usuario manipulo el DOM y añado el texto
    if (arrayMonsters.length === 0){
      monstersList.innerHTML = "No monsters found.";
      return;
    }
    
  }catch (error){
    console.error("Error")
  }finally{
    //Show Details hide Spinner
    loadingBox.style.display="none";//hide Spinner
    formZone.style.display="block"; //show Form
  }
  
    
}
function confirmDelete(name){
    return confirm(`¿Estas seguro que quieres borrar la zona: ${name} con todos sus monstruos asociados?`);
}

//Funcion INUTIL
function addMonsterToHTML(monster,monsterList){
      let output= Mustache.render(templateMonsterCard,monster)
      monsterList.innerHTML+= output;
      
}


function setCardEditMode(card, isEditing) {
  //Show form inputs hide | static values
  for (const field of card.querySelectorAll(".display-value")) {
    field.style.display = isEditing ? "none" : "";
  }
  for (const field of card.querySelectorAll(".edit-field")) {
    field.style.display = isEditing ? "" : "none";
  }
}

//Makes the desired Card to be Editable
async function convertCardToEditForm(button){
  const card = button.closest(".card");
  //card.querySelector(".monster-error").style.display = "none";
  setCardEditMode(card,true);
  card.querySelector('[name="name"]').focus();
}

// button cancel reverts the changes on the card
function cancelEditMonster(button){
  const form = button.closest("form");
  const card= form.querySelector(".card")
  form.reset();//Limpiar el formulario
  restoreSavedImage(card); //Restauramos la imagen antigua del monstruo
  card.querySelector(".monster-error").style.display = "none"; //Esconder la caja de notificacion de error
  setCardEditMode(card,false) // Mostramos los valores no editoable y escondemos inputs
}

// Vista previa de la imagen nueva en la propia card
function previewMonsterImage(input) {
  const card = input.closest(".card");
  const img = card.querySelector(".card-img-top");
  const file = input.files[0];

  restoreSavedImage(card); // libera la vista previa anterior

  if (!file || !file.type.startsWith("image/")) return;

  const url = URL.createObjectURL(file);
  img.dataset.previewUrl = url;
  img.src = url;
}

function restoreSavedImage(card) {
  const img = card.querySelector(".card-img-top");
  if (img.dataset.previewUrl) {
    URL.revokeObjectURL(img.dataset.previewUrl);
    delete img.dataset.previewUrl;
  }
  img.src = img.dataset.savedSrc;
}
