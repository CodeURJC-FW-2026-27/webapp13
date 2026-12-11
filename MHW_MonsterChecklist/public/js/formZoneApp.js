async function uploadNewZone(event){
    event.preventDefault();
    const zoneFormData= new FormData(event.target);

    const response = await fetch(`/newZone`,{
        method: "POST",
        body: zoneFormData,
    });
    //Queda por redireccionar al usuario pero se sube correctamente
    const result = await response.json();
    
    alert(`Se ha añadido la Zona, ${result._id}`)
}

function previewImage(){
    const input = document.getElementById("formIndexImage");//users uploadImage
    const previewCard = document.getElementById("imagePreview");//container of the image to preview
    const previewImg = document.getElementById("imagePreviewImg");//the img tag to insert the image to preview
    const oldImageBox = document.getElementById("oldImageBox");//case were an edit is happening
    //no image uploaded OR user deletes the image uploaded then nothing to SHOW
    if (!input ||  !previewCard || !previewImg) return;

    let currentUrl = null;

    function clearPreview(){
        if (currentUrl){
            //delete the URL therefore the image from the preview
            URL.revokeObjectURL(currentUrl);
            currentUrl = null;        
        }
        previewImg.removeAttribute("src");
        previewCard.style.display = "none";
        if (oldImageBox) oldImageBox.style.display = "block"; // vuelve la foto original
    }
    input.addEventListener("change", ()=>{
        //take the uploaded File
        const file= input.files[0]
        //console.log(file);
        //console.log(currentUrl);
        //its not an image then we delete the URL from the preview BOX
        if (!file||!file.type.startsWith("image/")){
            clearPreview();
            return
        }

        if (currentUrl) URL.revokeObjectURL(currentUrl);
        
        //need to create an URL so we can view the users uploaded img
        currentUrl = URL.createObjectURL(file);//
        //console.log(currentUrl)

        previewImg.src=currentUrl;//insert the url in the src of the preview input
        //show the image and the Text on the html
        previewCard.style.display = "block";
        // 
        if (oldImageBox) oldImageBox.style.display = "none"; // la nueva sustituye a la vieja
    });
}
function deleteImage() {
  const input = document.getElementById("formIndexImage");
  if (!input) return;
  input.value = "";
  input.dispatchEvent(new Event("change")); //trigger the eventListener Manually so it clears the preview
}

document.addEventListener("DOMContentLoaded",previewImage)