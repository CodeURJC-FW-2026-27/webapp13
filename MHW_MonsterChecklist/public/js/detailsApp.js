const modal = new bootstrap.Modal("#modal");
const modalText = document.getElementById("messageModalText");
const modalAcceptButton = document.getElementById("modalAcceptButton");
const modalCloseButton = document.getElementById("modalCloseButton");

const loadingBox = document.getElementById("loadingBox");
const formZone = document.getElementById("detailsDiv");
const p = document.getElementById("p-loading");

const monstersList = document.getElementById("monstersList");

function displaySpinner() {
  loadingBox.style.display = "block"; //show Spinner
  formZone.style.display = "none"; //Hide Form
}

function hideSpinner() {
  loadingBox.style.display = "none";
  formZone.style.display = "block";
}

function hideButton(button) {
  button.style.display = "none";
  button.onclick = "";
}

function displayButton(button, action) {
  button.style.display = "block";
  button.onclick = action;
}

//Makes the desired Card to be Editable
async function convertCardToEditForm(button) {
  const card = button.closest(".card"); // pilla el elmento padre del boton
  //card.querySelector(".monster-error").style.display = "none";
  setCardEditMode(card, true);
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

async function deleteZoneModal(deleteButton) {
  const nameZone = deleteButton.getAttribute("data-nameZone");

  displayButton(modalAcceptButton, () => deleteZone(deleteButton));
  displayButton(modalCloseButton, () => modal.hide());

  modalText.innerHTML =
    "¿Estas seguro que quieres borrar la zona " + nameZone + " ?";
  modal.show();
}

async function deleteZone(deleteButton) {
  const zoneId = deleteButton.getAttribute("data-idZone");
  const nameZone = deleteButton.getAttribute("data-nameZone");

  displaySpinner();
  p.innerHTML = "Borrando la zona: " + nameZone;

  setTimeout(async () => {
    const response = await fetch(`/deleteZone?zoneId=${zoneId}`);
    const { errors, errorFlag } = await response.json();

    if (errorFlag) {
      hideButton(modalAcceptButton);
      displayButton(modalCloseButton, () => modal.hide());

      modalText.innerHTML = errors;

      modal.show();
    } else {
      hideButton(modalCloseButton);
      displayButton(modalAcceptButton, () => window.location.replace(`/`));

      modalText.innerHTML = `La zona ${nameZone} ha sido eliminada correctamente!`;
      modal.show();
    }
    hideSpinner();
  }, 700);
}

//Falta esto
async function submitMonsterEdit(event) {
  event.preventDefault();
  const form = event.target;
  const card = form.querySelector(".card");
  const errorBox = card.querySelector(".monster-error");

  //"Creacion" del spinner
  const detailsDiv = document.getElementById("detailsDiv");
  const loadingBox = document.getElementById("loadingBox");
  const p = document.getElementById("p-loading"); //Texto informativo para el usuario
  p.innerHTML = "Guardando los cambios"; //Texto informativo para el usuario

  const formData = new FormData(form); // antes de bloquear el formulario
  form.inert = true; // nada se puede tocar del formulario mientras se envía

  //"Mostrar" el spinner
  loadingBox.style.display = "block"; //show Spinner
  detailsDiv.style.display = "none"; //ocultar Details

  errorBox.style.display = "none"; //esconder caja de notificaion de errores

  try {
    const response = await fetch(form.action, {
      method: "POST",
      body: formData,
    });
    const result = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        result.error || `Error del servidor (${response.status})`,
      );
    }

    //Manipulationg the DOM.
    // The Card of the updated monster(inputs included) will substitute the OLD Card
    //result = updatedMonster, form = the Old Monster HTML card
    form.outerHTML = result.html;
  } catch (error) {
    // Remain hidden
    errorBox.textContent = error.message;
    errorBox.style.display = "block";
  } finally {
    loadingBox.style.display = "none"; //show Spinner
    detailsDiv.style.display = "block"; //ocultar Details
    form.inert = false; //formulario vuelve a ser editable
  }
}

async function deleteMonsterModal(deleteButton) {
  const nameMonster = deleteButton.getAttribute("data-nameMonster");

  displayButton(modalAcceptButton, () => deleteMonster(deleteButton));
  displayButton(modalCloseButton, () => modal.hide());

  modalText.innerHTML =
    "¿Estas seguro que quieres borrar el monstruo " + nameMonster + " ?";
  modal.show();
}

async function deleteMonster(deleteButton) {
  const monsterCard = deleteButton.closest(".editMonsterForm");
  const zoneId = deleteButton.getAttribute("data-idZone");
  const monsterId = deleteButton.getAttribute("data-idMonster");
  const nameMonster = deleteButton.getAttribute("data-nameMonster");

  displaySpinner();
  p.innerHTML = "Borrando el monstruo " + nameMonster;

  const response = await fetch(
    `/deleteMonster?zoneId=${zoneId}&monsterId=${monsterId}`,
  );
  const { errors, errorFlag } = await response.json();

  setTimeout(() => {
    if (errorFlag) {
      hideButton(modalAcceptButton);
      displayButton(modalCloseButton, () => modal.hide());

      modalText.innerHTML = errors;
      modal.show();
    } else {
      monsterCard.remove();
      displayButton(modalAcceptButton, () => deleteMonster(deleteButton));
      displayButton(modalCloseButton, () => modal.hide());

      modalText.innerHTML = "No ha habido ningun error!";
      modal.show();
    }

    hideSpinner();
  }, 700);

  if (monstersList.children.length === 1) {
    //1 because it's stupid
    monstersList.innerHTML = "No monsters found.";
  }
}

//Falta esto
async function submitMonster(event) {
  event.preventDefault();
  const form = event.target;

  //Necesitamos el id de la zona y su nombre para la creacion del monstruo
  const zoneId = form.getAttribute("data-idZone");
  const nameZone = form.getAttribute("data-nameZone");
  const action = form.querySelector('[name="formIndexAction"]').value;

  //Contruyo un FormData del monstruo que pasare al servidor
  const monsterFormData = new FormData(form);
  const errorBox = document.getElementById("formError"); //Linea sin utilidad, para la gestion de errores
  const formZone = document.getElementById("detailsDiv"); //El formulario de crear Monstruo

  //spinner
  displaySpinner();

  formZone.style.display = "none"; //Hide Form newMonsters
  p.innerHTML = "Añadiendo el monstruo a la zona: " + nameZone;

  setTimeout(async () => {
    try {
      //
      ///     Error management on client are still missing
      //
      //Send monster to Server
      let response = await fetch(action, {
        method: "POST",
        body: monsterFormData,
      });
      //to this point new Zone is created, now we redirect the User
      const result = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(
          result.error || `Error del servidor (${response.status})`,
        );
      }

      if (result.count === 1) monstersList.innerHTML = ""; // quita "<p>No monsters found</p>."
      monstersList.insertAdjacentHTML("beforeend", result.html); //luego añade el nuevo monstruo al html

      //Clean the Form inputs
      form.reset();
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.style.display = "block";
    } finally {
      loadingBox.style.display = "none"; //hide Spinner
      formZone.style.display = "block"; //show Form
    }
  }, 500);
}

//Funcion INUTIL
function addMonsterToHTML(monster, monsterList) {
  let output = Mustache.render(templateMonsterCard, monster);
  monsterList.innerHTML += output;
}

// button cancel reverts the changes on the card
function cancelEditMonster(button) {
  const form = button.closest("form");
  const card = form.querySelector(".card");

  restoreSavedImage(card); //Restauramos la imagen antigua del monstruo
  form.reset(); //Limpiar el formulario

  //card.querySelector(".monster-error").style.display = "none"; //Esconder la caja de notificacion de error

  setCardEditMode(card, false); // Mostramos los valores no editoable y escondemos inputs
}

// Falta mirar como va esto de la imagen, poner el drop zone y su puta madre
function previewMonsterImage(input) {
  const card = input.closest(".card");
  const img = card.querySelector(".card-img-top");
  const file = input.files[0];

  if (!file || !file.type.startsWith("image/")) return;

  URL.revokeObjectURL(img.src);
  const url = URL.createObjectURL(file);
  img.src = url;
}

function restoreSavedImage(card) {
  const img = card.querySelector(".card-img-top");
  const oldImage = card.querySelector("#oldImage").value;

  URL.revokeObjectURL(img.src);

  img.src = "/image?filename=" + oldImage;
}
