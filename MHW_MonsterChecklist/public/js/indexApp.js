const LIMIT_ZONES_SHOWN = 6;
let index = 6;
let loading = false;
let finished = false;

function rankToNumber(r) {
    switch (r) {
      case "LR":
        return 0;
      case "HR":
        return 1;
      case "MR":
        return 2;
    }
  }

function getDifficulty(zone) {
  return "⭐".repeat(zone.difficulty);
}

function getRanks(zone) {
  let s = "";
  if (zone.ranks[0]) {
    s += "LR ";
  }
  if (zone.ranks[1]) {
    s += "HR ";
  }
  if (zone.ranks[2]) {
    s += "MR";
  }
  if (s == "") {
    s = "None";
  }

  return s;
}

function getTemperature(zone) {
  let s = "";
  switch (zone.temperature) {
    case 0:
      s = "Frostbite";
      break;
    case 1:
      s = "Temperate climate";
      break;
    case 2:
      s = "Scorching";
      break;
    default:
      s = "None";
      break;
  }

  return s;
}

document.addEventListener("DOMContentLoaded", () => {
  window.addEventListener("scroll", () => {
    //checks everytime the position of the Vertical Scroll bar
    const isBottom =
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 10;

    //if the scrollbar reaches the bottom it triggers the function
    if (isBottom) {
      loadMoreZones();
    }
  });
});

async function loadMoreZones() {
  if (loading || finished) return;

  loading = true;
  const spinner = document.getElementById("zonesSpinner");
  spinner.style.display = "block";

  async function addMoreZones() {
    try {

      let filterinUrl=location.pathname;
      let filterValue=new URLSearchParams(location.search);
      filter=filterinUrl.split("/").filter(Boolean);

     if (filter.length===1) filter=filter[0]; //we are in the search route
     else filter=filter[1]  //we are in the filters route
     let value;
      
      switch (filter) {
        

         case "difficulty":
          value = parseInt(filterValue.get("difficulty"))
           filterD = { difficulty: value };
           break;

         case "rank":
           value = filterValue.get("rank")
           filterD = { [`ranks.${rankToNumber(value)}`]: true };
           break;

           case "temperature":
           value = parseInt(filterValue.get("temperature"))
           filterD = { temperature: value };
           break;
          
           case "search":
            value = filterValue.get("zoneName");
            filterD = {name:value};
            break;
           case undefined:
           filterD = undefined;
           break;
       }
       filterD=JSON.stringify(filterD);
      const response = await fetch(
        `/loadMoreZones?index=${index}&limit=${LIMIT_ZONES_SHOWN}&filter=${filterD}`,
      ); // try to load more zones

      if (!response.ok) {
        throw new Error(`Error al cargar zonas: ${response.status}`);
      } // error

      const newZones = await response.json();
      if (newZones.length === 0) {
        finished = true;
        return;
      } // if there are no more zones

      const zonesDiv = document.getElementById("zonesDiv");

      index += newZones.length;
      for (let i = 0; i < newZones.length; i++) {
        zonesDiv.innerHTML += `        
        <div class="col IndexCol">
          <div class="card">
                    <a href="./details?id=${newZones[i]._id}"
                      ><img
                        class="card-img-top"
                        src="/image?filename=${newZones[i].image}"
                        alt="..."
                    /></a>
                    <div class="card-body">
              <h2 class="card-title h4">${newZones[i].name}</h2>
              <table class="table">
                  <tr>
                  <td>Dificultad</td>
                  <td>${getDifficulty(newZones[i])}</td>
                  </tr>
                  <tr>
                  <td>Categoria</td>
                  <td>${getRanks(newZones[i])}</td>
                  </tr>
                  
                  <tr>
                  <td>Temperatura</td>
                  <td>${getTemperature(newZones[i])}</td>
                  </tr>
              </table>
              <p class="card-text">${newZones[i].description}</p>
              <a class="btn btn-primary" href="./details?id=${newZones[i]._id}"
                  >Detalles →
              </a>
              </div>       
          </div>
        </div>`;
      }
    } catch (error) {
      console.error("NO se pudieron cargar más zonas");
    } finally {
      loading = false;
      spinner.style.display = "none";
    }
  }

  setTimeout(() => addMoreZones(), 300);
}
