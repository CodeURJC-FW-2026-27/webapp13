const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 100;

const INFO_MIN_LENGTH = 3;
const INFO_MAX_LENGTH = 600;

const modal = new bootstrap.Modal("#modal");
const modalText = document.getElementById("messageModalText");
const modalAcceptButton = document.getElementById("modalAcceptButton");
const modalCloseButton = document.getElementById("modalCloseButton");

const loadingBox = document.getElementById("loadingBox");
const formZone = document.getElementById("detailsDiv");
const p = document.getElementById("p-loading");

const monstersList = document.getElementById("monstersList");

//https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop
const dropZoneForm = document.getElementById("formImagePreviewBox");

const previewCardForm = document.getElementById("imagePreview");
const previewImgForm = document.getElementById("imagePreviewImg"); //the img tag to insert the image to preview
const fileInputForm = document.getElementById("formDetailsMonsterImageForm");

dropZoneForm.addEventListener("drop", dropHandlerForm);

window.addEventListener("drop", (e) => {
  if ([...e.dataTransfer.items].some((item) => item.kind === "file")) {
    e.preventDefault();
  }
});

window.addEventListener("dragover", (e) => {
  const fileItems = [...e.dataTransfer.items].filter(
    (item) => item.kind === "file",
  );
  if (fileItems.length > 0) {
    e.preventDefault();
    if (!dropZoneForm.contains(e.target)) {
      e.dataTransfer.dropEffect = "none";
    }
  }
});

function dropHandlerForm(ev) {
  ev.preventDefault();

  dropZoneForm.classList.remove("dragover");

  const file = ev.dataTransfer.files[0];

  if (!file) return;

  if (file.type.startsWith("image/")) {
    fileInputForm.files = ev.dataTransfer.files;

    displayImagesForm(file);
  }
}

function displayImagesForm(file) {
  if (!file) return;
  if (file.type.startsWith("image/")) {
    URL.revokeObjectURL(previewImgForm.src);

    previewImgForm.src = URL.createObjectURL(file);
    previewImgForm.alt = file.name;
    previewImgForm.style.display = "block";
    previewCardForm.style.display = "block";
  }
}

function deleteImageForm() {
  if (fileInputForm.value) {
    URL.revokeObjectURL(previewImgForm.src);
    previewImgForm.removeAttribute("src");
    previewImgForm.style.display = "none";
    previewCardForm.style.display = "none";
    fileInputForm.value = "";
  }
}

function deleteImageEdit(element) {
  const card = element.closest(".card");
  const img = card.querySelector(".card-img-top");
  const input = card.querySelector(`[name="formDetailsMonsterImage"]`);
  const formOldImage = card.querySelector(`[name="formMonsterOldImage"]`);

  if (input.value) {
    URL.revokeObjectURL(img.src);
    img.removeAttribute("src");
    img.style.display = "none";
    input.value = "";
  } else {
    URL.revokeObjectURL(img.src);
    img.style.display = "none";
    img.removeAttribute("src");
    formOldImage.value = "DEFAULT_IMAGE.gif";
  }
}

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

let errors = {};

let timeoutName,
  timeoutDifficulty,
  timeoutRanks,
  timeoutSpecies,
  timeoutElement,
  timeoutEffects,
  timeoutWeaknesses,
  timeoutResistances,
  timeoutSize,
  timeoutInformation;

function addListeners(element) {
  element.querySelector(`[name="name"]`).addEventListener("input", function () {
    clearTimeout(timeoutName); // cancel previous pending call

    timeoutName = setTimeout(() => {
      verifyName(element);
    }, 500);
  });

  element.querySelectorAll(`[name="difficulty"]`).forEach((input) =>
    input.addEventListener("change", function () {
      clearTimeout(timeoutDifficulty); // cancel previous pending call

      timeoutDifficulty = setTimeout(() => {
        verifyDifficulty(element);
      }, 500);
    }),
  );

  element.querySelectorAll(`[name="ranks"]`).forEach((input) =>
    input.addEventListener("change", function () {
      clearTimeout(timeoutRanks); // cancel previous pending call

      timeoutRanks = setTimeout(() => {
        verifyRanks(element);
      }, 500);
    }),
  );

  element
    .querySelector(`[name="species"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutSpecies); // cancel previous pending call

      timeoutSpecies = setTimeout(() => {
        verifySpecies(element);
      }, 500);
    });

  element
    .querySelector(`[name="element"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutElement); // cancel previous pending call

      timeoutElement = setTimeout(() => {
        verifyElement(element);
      }, 500);
    });

  element
    .querySelector(`[name="effects"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutEffects); // cancel previous pending call

      timeoutEffects = setTimeout(() => {
        verifyEffects(element);
      }, 500);
    });

  element
    .querySelector(`[name="weakness"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutWeaknesses); // cancel previous pending call

      timeoutWeakness = setTimeout(() => {
        verifyWeakness(element);
      }, 500);
    });

  element
    .querySelector(`[name="resistances"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutResistances); // cancel previous pending call

      timeoutResistances = setTimeout(() => {
        verifyResistances(element);
      }, 500);
    });

  element
    .querySelector(`[name="minSize"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutSize); // cancel previous pending call

      timeoutSize = setTimeout(() => {
        verifySize(element);
      }, 500);
    });

  element
    .querySelector(`[name="maxSize"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutSize); // cancel previous pending call

      timeoutSize = setTimeout(() => {
        verifySize(element);
      }, 500);
    });

  element
    .querySelector(`[name="information"]`)
    .addEventListener("input", function () {
      clearTimeout(timeoutInformation); // cancel previous pending call

      timeoutInformation = setTimeout(() => {
        verifyInformation(element);
      }, 500);
    });
}

addListeners(document.getElementById("formMonsterId"));

monstersList.querySelectorAll(`[class="card"]`).forEach((element) => {
  addListeners(element);
});

function verifyName(element) {
  const nameInput = element.querySelector(`[name="name"]`).value;
  const nameError = element.querySelector(`[data-error-for="name"]`);
  let message = "";

  if (nameInput === "") message = "El nombre es obligatorio!";
  else if (nameInput[0] !== nameInput[0].toUpperCase())
    message = "La primera letra del nombre tiene que estar en mayuscula!";
  else if (
    nameInput.length < NAME_MIN_LENGTH ||
    nameInput.length > NAME_MAX_LENGTH
  )
    message = `El nombre no coincide con la longitud pedida! (Entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH})`;

  if (message) nameError.innerHTML = message;
  else nameError.innerHTML = "";
}

function verifyDifficulty(element) {
  const difficultyInput = element.querySelector(`[name="difficulty"]:checked`);
  const difficultyError = element.querySelector(
    `[data-error-for="difficulty"]`,
  );
  let message = "";

  const difficulty = difficultyInput ? Number(difficultyInput.value) : 0;
  if (difficulty < 1 || difficulty > 5)
    message = "La dificultad es obligatoria!";

  if (message) difficultyError.innerHTML = message;
  else difficultyError.innerHTML = "";
}

function verifyRanks(element) {
  const ranksInput = element.querySelector(`[name="ranks"]:checked`);
  const ranksError = element.querySelector(`[data-error-for="ranks"]`);
  let message = "";

  if (!ranksInput) message = "Elige al menos una categoria!";

  if (message) ranksError.innerHTML = message;
  else ranksError.innerHTML = "";
}

function verifySpecies(element) {
  const speciesInput = element.querySelector(`[name="species"]`).value;
  const speciesError = element.querySelector(`[data-error-for="species"]`);
  let message = "";

  if (speciesInput === "") message = "La especie es obligatoria!";

  if (message) speciesError.innerHTML = message;
  else speciesError.innerHTML = "";
}

function verifyElement(element) {
  const elementInput = element.querySelector(`[name="element"]`).value;
  const elementError = element.querySelector(`[data-error-for="elements"]`);
  let message = "";

  if (elementInput === "") message = "El elemento es obligatorio!";

  if (message) elementError.innerHTML = message;
  else elementError.innerHTML = "";
}

function verifyEffects(element) {
  const effectsInput = element.querySelector(`[name="effects"]`).value;
  const effectsError = element.querySelector(`[data-error-for="effects"]`);
  let message = "";

  if (effectsInput === "") message = "El efecto es obligatorio!";

  if (message) effectsError.innerHTML = message;
  else effectsError.innerHTML = "";
}

function verifyWeakness(element) {
  const weaknessInput = element.querySelector(`[name="weakness"]`).value;
  const weaknessError = element.querySelector(`[data-error-for="weaknesses"]`);
  let message = "";

  if (weaknessInput === "") message = "La debilidad es obligatoria!";

  if (message) weaknessError.innerHTML = message;
  else weaknessError.innerHTML = "";
}

function verifyResistances(element) {
  const resistancesInput = element.querySelector(`[name="resistances"]`).value;
  const resistancesError = element.querySelector(
    `[data-error-for="resistances"]`,
  );
  let message = "";

  if (resistancesInput === "") message = "La resistencia es obligatoria!";

  if (message) resistancesError.innerHTML = message;
  else resistancesError.innerHTML = "";
}

function verifySize(element) {
  const minInput = element.querySelector(`[name="minSize"]`).valueAsNumber;
  const maxInput = element.querySelector(`[name="maxSize"]`).valueAsNumber;
  const sizeError = element.querySelector(`[data-error-for="size"]`);
  let message = "";

  if (Number.isNaN(minInput) || Number.isNaN(maxInput))
    message = "El tamaño minimo y maximo son obligatorios!";
  else if (minInput > maxInput)
    message = "El tamaño minimo no puede ser mayor que el maximo!";

  if (message) sizeError.innerHTML = message;
  else sizeError.innerHTML = "";
}

function verifyInformation(element) {
  const informationInput = element.querySelector(`[name="information"]`).value;
  const informationError = element.querySelector(
    `[data-error-for="information"]`,
  );
  let message = "";

  if (informationInput === "") message = "La informacion es obligatoria!";
  else if (
    informationInput.length < INFO_MIN_LENGTH ||
    informationInput.length > INFO_MAX_LENGTH
  )
    message = `La descripcion no coincide con la longitud pedida! (Entre ${INFO_MIN_LENGTH} y ${INFO_MAX_LENGTH})`;

  if (message) informationError.innerHTML = message;
  else informationError.innerHTML = "";
}

//Makes the desired Card to be Editable
async function convertCardToEditForm(button) {
  const card = button.closest(".card");

  setCardEditMode(card, true);
}

// button cancel reverts the changes on the card
function cancelEditMonster(button) {
  const form = button.closest("form");
  const card = form.querySelector(".card");

  restoreSavedImage(card); //Restore the image
  form.reset(); //reset the fields

  setCardEditMode(card, false);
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

function showMonsterErrors(form, errorsVar) {
  // to verify in ALL the monster cards
  let errorsHTML = form.querySelectorAll("[data-error-for]");

  errorsHTML.forEach((element) => {
    // for each element, we check if theres an error of that category and write it
    if (errorsVar[element.dataset.errorFor])
      // https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Property_accessors

      element.innerHTML = errorsVar[element.dataset.errorFor]; // we can use object[string] to get the string name property, like object.name
    else element.innerHTML = "";
  });
}

async function verifyMonsterValuesInServer(formData) {
  const response = await fetch(`/verifyMonster`, {
    method: "POST",
    body: formData,
  });

  let { errors, errorFlag, monsterHTML, embeddFlag } = await response.json();

  return {
    errors: errors,
    errorFlag: errorFlag,
    monsterHTML: monsterHTML,
    embeddFlag: embeddFlag,
  };
}

async function submitMonster(event) {
  event.preventDefault();

  const form = event.target;
  const monsterFormData = new FormData(form);

  p.innerHTML = "Guardando los cambios";

  displaySpinner();

  let { errors, errorFlag, monsterHTML, embeddFlag } =
    await verifyMonsterValuesInServer(monsterFormData);

  try {
    setTimeout(() => {
      if (errorFlag) {
        let alertMessage = "Hay errores en el formulario, compruebelos!<br>";

        for (const property in errors) {
          if (property == "others")
            alertMessage += "Errores que no son del formulario: ";
          alertMessage += `${errors[property]}<br>`;
        }

        displayButton(modalCloseButton, () => {
          modal.hide();
          document.getElementById("formMonsterId").scrollIntoView();
        });
        hideButton(modalAcceptButton);

        modalText.innerHTML = alertMessage;
        modal.show();
        showMonsterErrors(form, errors);
      } else {
        displayButton(modalAcceptButton, () => modal.hide());
        hideButton(modalCloseButton);

        modalText.innerHTML = "No ha habido ningun error!";
        modal.show();

        form.reset();

        if (embeddFlag) {
          form.innerHTML = monsterHTML;
          addListeners(form);
        } else {
          if (monstersList.querySelector(`[id="p-NoMonstersNoti"]`)) {
            //1 because it's stupid

            monstersList.innerHTML = "";
          }
          monstersList.insertAdjacentHTML("beforeend", monsterHTML);
        }
      }

      hideSpinner();
    }, 600);
  } catch (error) {
    console.log(error);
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
      hideButton(modalCloseButton);
      displayButton(modalAcceptButton, () => modal.hide());

      modalText.innerHTML = "No ha habido ningun error!";
      modal.show();
    }

    hideSpinner();
  }, 700);

  if (monstersList.children.length===1) {
    //1 because it's stupid
    monstersList.innerHTML = "<p id='p-NoMonstersNoti' >No monsters found.</p>";
  }
}

function previewMonsterImage(input) {
  const card = input.closest(".card");
  const img = card.querySelector(".card-img-top");
  const file = input.files[0];

  if (!file || !file.type.startsWith("image/")) return;

  URL.revokeObjectURL(img.src);
  img.style.display = "block";
  const url = URL.createObjectURL(file);
  img.src = url;
}

function restoreSavedImage(card) {
  const img = card.querySelector(".card-img-top");
  const oldImage = card.querySelector(`[name="formMonsterOldImage"]`).value;

  URL.revokeObjectURL(img.src);

  img.style.display = "block";
  img.src = "/image?filename=" + oldImage;
}
