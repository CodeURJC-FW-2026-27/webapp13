//https://developer.mozilla.org/en-US/docs/Web/API/HTML_Drag_and_Drop_API/File_drag_and_drop
const dropZone = document.getElementById("formImagePreviewBox");

const previewCard = document.getElementById("imagePreview");
const previewImg = document.getElementById("imagePreviewImg"); //the img tag to insert the image to preview
const fileInput = document.getElementById("formIndexImageInput");
const oldImageBox = document.getElementById("oldImageBox");

dropZone.addEventListener("drop", dropHandler);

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
    if (!dropZone.contains(e.target)) {
      e.dataTransfer.dropEffect = "none";
    }
  }
});

dropZone.addEventListener("dragover", (e) => {
  const fileItems = [...e.dataTransfer.items].filter(
    (item) => item.kind === "file",
  );
  if (fileItems.length > 0) {
    e.preventDefault();
    if (fileItems.some((item) => item.type.startsWith("image/"))) {
      e.dataTransfer.dropEffect = "copy";
    } else {
      e.dataTransfer.dropEffect = "none";
    }
  }
});

dropZone.addEventListener("dragenter", (e) => {
  dropZone.classList.add("dragover");
});

dropZone.addEventListener("dragleave", (e) => {
  if (!dropZone.contains(e.relatedTarget)) {
    dropZone.classList.remove("dragover");
  }
});

fileInput.addEventListener("change", (e) => {
  displayImages(e.target.files[0]);
});

function displayImages(file) {
  if (!file) return;
  if (file.type.startsWith("image/")) {
    URL.revokeObjectURL(previewImg.src);

    previewImg.src = URL.createObjectURL(file);
    previewImg.alt = file.name;
    previewImg.style.display = "block";
    previewCard.style.display = "block";
  }
}

function dropHandler(ev) {
  ev.preventDefault();

  dropZone.classList.remove("dragover");

  const file = ev.dataTransfer.files[0];

  if (!file) return;

  if (file.type.startsWith("image/")) {
    fileInput.files = ev.dataTransfer.files;

    displayImages(file);
  }
}

function deleteImage() {
  if (fileInput.value) {
    URL.revokeObjectURL(previewImg.src);
    previewImg.removeAttribute("src");
    previewImg.style.display = "none";
    previewCard.style.display = "none";
    fileInput.value = "";
  } else {
    oldImageBox.style.display = "none";
    document.getElementsByName("formIndexOldImage")[0].value =
      "DEFAULT_IMAGE.gif";
  }
}
