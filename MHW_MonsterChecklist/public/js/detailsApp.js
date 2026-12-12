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
    p.innerHTML += nameZone
    //Confirmation
    isDelete=confirmDelete(nameZone);

    //Yay or NAy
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


function confirmDelete(name){
    return confirm(`¿Estas seguro que quieres borrar la zona:
         ${name} con todos sus monstruos asociados?`);
}