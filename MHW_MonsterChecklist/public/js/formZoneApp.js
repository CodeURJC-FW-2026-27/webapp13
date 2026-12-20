const NAME_MIN_LENGTH = 3;
const NAME_MAX_LENGTH = 100;

const ENV_MIN_LENGTH = 3;
const ENV_MAX_LENGTH = 100;

const DESC_MIN_LENGTH = 3;
const DESC_MAX_LENGTH = 100;

const loadingBox = document.getElementById("loadingBox");
const formZone = document.getElementById("zoneForm");

const modal = new bootstrap.Modal("#modal");
const modalText = document.getElementById("messageModalText");
const modalAcceptButton = document.getElementById("modalAcceptButton");
const modalCloseButton = document.getElementById("modalCloseButton");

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

function doesErrorsExist() {
  return Object.keys(errors).length != 0;
}

let timeoutName,
  timeoutDifficulty,
  timeoutEnviroment,
  timeoutTemperature,
  timeoutDescription,
  timeoutRanks;

function addListeners() {
  document
    .getElementById("formIndexName")
    .addEventListener("input", function () {
      clearTimeout(timeoutName); // cancel previous pending call

      timeoutName = setTimeout(() => {
        verifyName();
      }, 500);
    });

  document.getElementsByName("formIndexDifficulty").forEach((element) =>
    element.addEventListener("change", function () {
      clearTimeout(timeoutDifficulty); // cancel previous pending call

      timeoutDifficulty = setTimeout(() => {
        verifyDifficulty();
      }, 500);
    }),
  );

  document.getElementsByName("formIndexRanks").forEach((element) =>
    element.addEventListener("change", function () {
      clearTimeout(timeoutRanks); // cancel previous pending call

      timeoutRanks = setTimeout(() => {
        verifyRanks();
      }, 500);
    }),
  );

  document
    .getElementById("formIndexEnviroment")
    .addEventListener("input", function () {
      clearTimeout(timeoutEnviroment); // cancel previous pending call

      timeoutEnviroment = setTimeout(() => {
        verifyEnviroment();
      }, 500);
    });

  document.getElementsByName("formIndexTemperature").forEach((element) =>
    element.addEventListener("change", function () {
      clearTimeout(timeoutTemperature); // cancel previous pending call

      timeoutTemperature = setTimeout(() => {
        verifyTemperature();
      }, 500);
    }),
  );

  document
    .getElementById("formIndexDescription")
    .addEventListener("input", function () {
      clearTimeout(timeoutDescription); // cancel previous pending call

      timeoutDescription = setTimeout(() => {
        verifyDescription();
      }, 500);
    });
}

addListeners();

function verifyName() {
  const name = document.getElementById("formIndexName").value.toString();

  if (name === "") errors.name = "El nombre es obligatorio!";
  else if (name[0] !== name[0].toUpperCase())
    errors.name = "La primera letra del nombre tiene que estar en mayuscula!";
  else if (name.length < NAME_MIN_LENGTH || name.length > NAME_MAX_LENGTH)
    errors.name = `El nombre no coincide con la longitud pedida! (Entre ${NAME_MIN_LENGTH} y ${NAME_MAX_LENGTH})`;
  else delete errors.name;

  if (errors.name)
    document.getElementById("formIndexNameError").innerHTML = errors.name;
  else document.getElementById("formIndexNameError").innerHTML = "";
}

function verifyDifficulty() {
  const checked = document.querySelector(
    'input[name="formIndexDifficulty"]:checked',
  );
  const difficulty = checked ? parseInt(checked.value) : null;

  if (isNaN(difficulty) || difficulty < 1 || difficulty > 5)
    errors.difficulty = "La dificultad es obligatoria!";
  else delete errors.difficulty;

  if (errors.difficulty)
    document.getElementById("formIndexDifficultyError").innerHTML =
      errors.difficulty;
  else document.getElementById("formIndexDifficultyError").innerHTML = "";
}

function verifyRanks() {
  const selectedRanks = Array.from(
    document.querySelectorAll('input[name="formIndexRanks"]:checked'),
  ).map((input) => parseInt(input.value, 10));

  const ranks = [0, 1, 2].map((rank) => selectedRanks.includes(rank));

  if (!ranks.some(Boolean)) errors.ranks = "Las categorias son obligatorias!";
  else delete errors.ranks;

  if (errors.ranks)
    document.getElementById("formIndexRanksError").innerHTML = errors.ranks;
  else document.getElementById("formIndexRanksError").innerHTML = "";
}

function verifyEnviroment() {
  const enviroment = document
    .getElementById("formIndexEnviroment")
    .value.toString();

  if (enviroment === "") errors.enviroment = "El entorno es obligatorio!";
  else if (enviroment.length < 3 || enviroment.length > 250)
    errors.enviroment = `El entorno no coincide con la longitud pedida! (Entre ${ENV_MIN_LENGTH} y ${ENV_MAX_LENGTH})`;
  else delete errors.enviroment;

  if (errors.enviroment)
    document.getElementById("formIndexEnviromentError").innerHTML =
      errors.enviroment;
  else document.getElementById("formIndexEnviromentError").innerHTML = "";
}

function verifyTemperature() {
  const checked = document.querySelector(
    'input[name="formIndexTemperature"]:checked',
  );
  const temperature = checked ? parseInt(checked.value) : null;

  if (isNaN(temperature) || temperature < 0 || temperature > 2)
    errors.temperature = "La temperatura es obligatoria";
  else delete errors.temperature;

  if (errors.temperature)
    document.getElementById("formIndexTemperatureError").innerHTML =
      errors.temperature;
  else document.getElementById("formIndexTemperatureError").innerHTML = "";
}

function verifyDescription() {
  const description = document
    .getElementById("formIndexDescription")
    .value.toString();

  if (description === "") errors.description = "La descripcion es obligatoria";
  else if (description.length < 3 || description.length > 600)
    errors.description = `La descripcion no coincide con la longitud pedida! (Entre ${DESC_MIN_LENGTH} y ${DESC_MAX_LENGTH})`;
  else delete errors.description;

  if (errors.description)
    document.getElementById("formIndexDescriptionError").innerHTML =
      errors.description;
  else document.getElementById("formIndexDescriptionError").innerHTML = "";
}

async function verifyZoneValuesInServer(formData) {
  const response = await fetch(`/verifyZone`, {
    method: "POST",
    body: formData,
  });

  let { errors, errorFlag, zoneId } = await response.json();

  return { errors: errors, errorFlag: errorFlag, zoneId: zoneId };
}

function showErrors(errorsVar) {
  if (errorsVar.name)
    document.getElementById("formIndexNameError").innerHTML = errorsVar.name;
  else document.getElementById("formIndexNameError").innerHTML = "";

  if (errorsVar.difficulty)
    document.getElementById("formIndexDifficultyError").innerHTML =
      errorsVar.difficulty;
  else document.getElementById("formIndexDifficultyError").innerHTML = "";

  if (errorsVar.image)
    document.getElementById("formIndexImageError").innerHTML = errorsVar.image;
  else document.getElementById("formIndexImageError").innerHTML = "";

  if (errorsVar.ranks)
    document.getElementById("formIndexRanksError").innerHTML = errorsVar.ranks;
  else document.getElementById("formIndexRanksError").innerHTML = "";

  if (errorsVar.enviroment)
    document.getElementById("formIndexEnviromentError").innerHTML =
      errorsVar.enviroment;
  else document.getElementById("formIndexEnviromentError").innerHTML = "";

  if (errorsVar.temperature)
    document.getElementById("formIndexTemperatureError").innerHTML =
      errorsVar.temperature;
  else document.getElementById("formIndexTemperatureError").innerHTML = "";

  if (errorsVar.description)
    document.getElementById("formIndexDescriptionError").innerHTML =
      errorsVar.description;
  else document.getElementById("formIndexDescriptionError").innerHTML = "";
}

async function submitZone(event) {
  event.preventDefault();

  let zoneFormData = new FormData(event.target);

  displaySpinner();

  let { errors, errorFlag, zoneId } =
    await verifyZoneValuesInServer(zoneFormData);

  try {
    setTimeout(() => {
      if (errorFlag) {
        let alertMessage = "Hay errores en el formulario, compruebelos!<br>";

        for (const property in errors) {
          if (property == "others")
            alertMessage += "Errores que no son del formulario: ";
          alertMessage += `${errors[property]}<br>`;
        }

        displayButton(modalCloseButton, () => modal.hide());
        hideButton(modalAcceptButton);

        modalText.innerHTML = alertMessage;
        modal.show();
        showErrors(errors);
      } else {
        displayButton(modalAcceptButton, () =>
          window.location.replace(`/details?id=${zoneId}`),
        );
        hideButton(modalCloseButton);

        modalText.innerHTML = "No ha habido ningun error!";
        modal.show();
      }

      hideSpinner();
    }, 600);
  } catch (error) {
    console.log(error);
  }
}
