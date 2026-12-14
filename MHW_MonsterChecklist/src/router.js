import express from "express";
import multer from "multer";

import * as database from "./database.js";

import {
  difficultyMap,
  effectsMap,
  elementsMap,
  rankMap,
  resistancesMap,
  speciesMap,
  temperatureMap,
  weaknessesMap,
} from "./defaultVariables.js";

import { getRanks, getDifficulty, getTemperature } from "./variableGetters.js";

import {
  buildMonster,
  buildZone,
  verifyMonsterValues,
  verifyZoneValues,
} from "./entityBuildersAndVerifiers.js";

import {
  renderMonsterForm,
  renderZoneForm,
  makeMultiOptions,
  makeRadioSelector,
} from "./renderers.js";

const router = express.Router();
export default router;

const upload = multer({ dest: "uploads/" });

//
//
//
// Verify filter applied
router.get("/", async (req, res) => {
  //number of Zones shown per page
  const lastZone = 6;
  const initialZone = 0;

  // Keep the page number within the valid range.
  let zones = await database.getZonesPage(initialZone, lastZone);

  // Render the index.html template with the zones and pagination information
  res.render("index.html", {
    headerTitle: "Bestiario Monster Hunter",
    zones,
    //Activates the infinite scroll ONLY in the index page.
    infiniteScroll: true,
    getDifficulty,
    getRanks,
    getTemperature,
  });
});
router.get("/loadMoreZones", async (req, res) => {
  const index = parseInt(req.query.index);
  const limit = parseInt(req.query.limit);
  //Returns a JSON list
  const zones = await database.getZonesByScroll(index, limit);
  res.json(zones);
});

// /image
router.get("/image", (req, res) => {
  let filename = req.query.filename;
  // If filename has \ or / then path traversal attack is detected
  if (/[\\/]/.test(filename)) {
    return res.status(400);
  }

  res.download("uploads/" + filename);
});

// /details
router.get("/details", async (req, res) => {
  const id = req.query.id;

  const zone = await database.getZone(id);

  if (zone === null) {
    // if the zone doesn't exist
    res.render("generalReturn.html", {
      headerTitle: "Error",
      message: "La zona no existe!",
      destinationLink: "/",
      destination: "Home",
    });
  } else {
    // if the zone exists

    res.render("details.html", {
      id: id,
      headerTitle: zone.name,
      zone: zone,
      monsters: zone.monsters,
      getRanks,
      getDifficulty,
      getTemperature,

      getMinSize: function () {
        if (this.minSize) return this.minSize.toString();
        else return "N/A";
      },
      getMaxSize: function () {
        if (this.maxSize) return this.maxSize.toString();
        else return "N/A";
      },

      formAction: `/newMonster?id=${zone._id}`,
      submitLabel: "Crear",
      cancelLink: `./`,
      imageRequired: true,

      difficultyOptions: makeRadioSelector(
        difficultyMap,
        () => false,
        "formIndexDifficultyButton",
      ), // we pass an arrow function that always returns false because we don't want any option to be selected by default
      rankOptions: makeRadioSelector(
        difficultyMap,
        () => false,
        "formIndexRank",
      ),

      temperatureOptions: makeRadioSelector(
        temperatureMap,
        () => false,
        "formIndexTemperature",
      ),

      speciesOptions: makeMultiOptions(speciesMap, null), // null so there is no option selected
      elementOptions: makeMultiOptions(elementsMap, null),
      effectOptions: makeMultiOptions(effectsMap, null),
      weaknessOptions: makeMultiOptions(weaknessesMap, null),
      resistanceOptions: makeMultiOptions(resistancesMap, null),
    });
  }
});

// /form_index  - create new zone
router.get("/form_index", (req, res) => {
  renderZoneForm(res);
});

// /updateZoneForm - edit existing zone
router.get("/updateZoneForm", async (req, res) => {
  const zone = await database.getZone(req.query.id);

  if (zone === null) {
    return res.render("generalReturn.html", {
      headerTitle: "Error",
      message: "La zona no existe!",
      destinationLink: "/",
      destination: "Home",
    });
  }

  renderZoneForm(res, zone);
});

// /newZone - saves new zone to database
router.post("/newZone", upload.single("formIndexImage"), async (req, res) => {
  const newZone = buildZone(req, req?.file?.filename); // the file could not exist, so we first check for that
  newZone.monsters = [];
  const errorMessage = await verifyZoneValues(newZone);

  if (errorMessage === "") {
    await database.addZone(newZone);

    //we need the zone id to redirect to its details page
    res.json({ _id: newZone._id });
  } else {
    //Error not contorlled on the client side
    return res.status(400).json({ error: errorMessage });
  }
});

// /deleteZone
router.get("/deleteZone", async (req, res) => {
  const zoneId = req.query.id;

  const zone = await database.getZone(zoneId);

  if (zone === null) {
    res.render("index");
  } else {
    await database.deleteZone(zoneId);
    res.render("generalReturn.html", {
      headerTitle: "Todo correcto!",
      message: `La zona ${zone.name} ha sido eliminada correctamente!`,
      destinationLink: "/",
      destination: "Home",
    });
  }
});

// /deleteMonster
router.get("/deleteMonster", async (req, res) => {
  //get the id of the Monster
  const zoneId = req.query.zoneId;
  const monsterId = req.query.monsterId;

  if ((await database.zoneExists(zoneId)) === false) {
    res.render("generalReturn.html", {
      headerTitle: "Error",
      message: "La zona no existe!",
      destinationLink: "/",
      destination: "Home",
    });
  } else {
    //get the Monsters array
    let arrayMonsters = await database.getZoneMonsters(zoneId);

    //get the position of the Monster in the array (if the Monster doesn't exist, findIndex will return -1) - https://www.w3schools.com/jsref/jsref_findindex.asp
    let i = arrayMonsters.findIndex(
      (monster) => monster._id.toString() === monsterId,
    );

    if (i === -1) {
      res.render("generalReturn.html", {
        headerTitle: "Error",
        message: "El monstruo no existe!",
        destinationLink: "/",
        destination: "Home",
      });
    } else {
      const monsterName = arrayMonsters[i].name;
      arrayMonsters.splice(i, 1); // https://www.w3schools.com/jsref/jsref_splice.asp

      //update the array of Monsters in DB
      await database.deleteMonster(zoneId, arrayMonsters);

      res.render("generalReturn.html", {
        headerTitle: "Todo correcto!",
        message: `El monstruo ${monsterName} ha sido eliminado correctamente!`,
        destinationLink: `./details?id=${zoneId}`,
        destination: "Zona",
      });
    }
  }
});

// Call to render the Monsters Form 1st step to the creation or edit of Monsters
router.get("/formMonster", async (req, res) => {
  const zoneId = req.query.zoneId;
  const monsterId = req.query.monsterId;

  if ((await database.zoneExists(zoneId)) === false) {
    res.render("generalReturn.html", {
      headerTitle: "Error",
      message: "La zona no existe!",
      destinationLink: "/",
      destination: "Home",
    });
    //
  } else {
    if (!monsterId) {
      renderMonsterForm(res, zone);
      //
    } else {
      const monster = await database.getMonster(zoneId, monsterId);

      if (!monster) {
        res.render("generalReturn.html", {
          headerTitle: "Error",
          message: "El monstruo no existe!",
          destinationLink: `./details?id=${zoneId}`,
          destination: "Zona",
        });
        //
      } else {
        const zone = await database.getZone(zoneId);

        renderMonsterForm(res, zone, monster);
      }
    }
  }
});

// /newMonster
router.post(
  "/newMonster",
  upload.single("formDetailsMonsterImage"),
  async (req, res) => {
    const zoneId = req.query.id;
    let zoneName = await database.getZone(zoneId);
    zoneName = zoneName.name;

    let monster = buildMonster(req, req?.file?.filename);
    monster.habitat = zoneName;

    let errorMessage = await verifyMonsterValues(monster, zoneId);

    if (errorMessage === "") {
      await database.addMonster(zoneId, monster);

      res.render("generalReturn.html", {
        headerTitle: "Todo correcto!",
        message: `El monstruo ${monster.name} ha sido añadido correctamente!`,
        destinationLink: `./details?id=${zoneId}`,
        destination: "Zona",
      });
      //
    } else {
      res.render("generalReturn.html", {
        headerTitle: "Error",
        message: `Error : ${errorMessage}`,
        destinationLink: `./details?id=${zoneId}`,
        destination: "Zona",
      });
    }
  },
);

// /updateMonster
router.post(
  "/updateMonster",
  upload.single("formDetailsMonsterImage"),
  async (req, res) => {
    const zoneId = req.query.zoneId;
    const monsterId = req.query.monsterId;

    let oldMonster = await database.getMonster(zoneId, monsterId);

    let oldImage = oldMonster.image;

    if (req?.file?.filename) oldImage = req?.file?.filename;

    let newMonster = buildMonster(req, oldImage);
    newMonster.habitat = oldMonster.habitat;

    let errorMessage = await verifyMonsterValues(
      newMonster,
      zoneId,
      oldMonster.name,
    );

    if (errorMessage === "") {
      await database.updateMonster(zoneId, monsterId, newMonster);

      res.render("generalReturn.html", {
        headerTitle: "Todo correcto!",
        message: `El monstruo ${newMonster.name} se ha actualizado correctamente`,
        destinationLink: "/details?id=" + zoneId,
        destination: "Zona",
      });
      //
    } else {
      res.render("generalReturn.html", {
        headerTitle: "Error",
        message: `Error : ${errorMessage}`,
        destinationLink: "/details?id=" + zoneId,
        destination: "Zona",
      });
    }
  },
);

// /updateZone
router.post(
  "/updateZone",
  upload.single("formIndexImage"),
  async (req, res) => {
    const zoneId = req.query.id;
    let zone = await database.getZone(zoneId);

    if (zone === null) {
      res.status(404).json({ error: "La zona NO existe", status: 404 });
    } else {
      //filling the inputs
      let oldImage = zone.image;

      if (req?.file?.filename) oldImage = req?.file?.filename;

      let newZone = buildZone(req, oldImage);

      let errorMessage = await verifyZoneValues(newZone, zone.name);

      if (errorMessage === "") {
        newZone.monsters = [];
        //if the Zone has monsters init we copy them into the new Zone monsters array else it´ll be an empty array
        if (zone.monsters.length !== 0) {
          for (let monster of zone.monsters) {
            monster.habitat = newZone.name;
            newZone.monsters.push(monster);
          }
        }
        await database.updateZone(zoneId, newZone);
        //Redireccion a details desde cliente
        res.json({ _id: zoneId });
      } else {
        res.status(400).json({ error: "La zona NO existe", status: 404 });
      }
    }
  },
);

// /search
router.get("/search", async (req, res) => {
  const pageSize = 6;
  const searchTerm = (req.query.zoneName ?? "").trim();

  const totalZones = searchTerm
    ? await database.countZonesByName(searchTerm)
    : 0;

  const totalPages = Math.ceil(totalZones / pageSize);

  let currentPage = Number.parseInt(req.query.page, 10) || 1;
  currentPage = Math.max(1, Math.min(currentPage, totalPages || 1));

  const zones = searchTerm
    ? await database.searchZonesByName(searchTerm, currentPage, pageSize)
    : [];

  res.render("index.html", {
    headerTitle: "Bestiario Monster Hunter",
    zones,
    searchTerm,
    pageUrl: `/search?zoneName=${encodeURIComponent(searchTerm)}&page=`,
    pages: Array.from({ length: totalPages }, (_, i) => ({
      number: i + 1,
      isCurrent: i + 1 === currentPage,
    })),
    currentPage,
    hasPages: totalPages > 1,
    previousPage: currentPage - 1,
    nextPage: currentPage + 1,
    hasPrevious: currentPage > 1,
    hasNext: currentPage < totalPages,
    getRanks,
    getDifficulty,
    getTemperature,
  });
});

router.get("/filter/:filter", async (req, res) => {
  const filter = req.params.filter.toString();

  let zones = null;
  let headerTitle = null;
  let filterD = null;

  function tempToString(t) {
    switch (t) {
      case 0:
        return "Frostbite";
      case 1:
        return "Temperate climate";
      case 2:
        return "Scorching";
    }
  }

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

  function difficultyToNumber(d) {
    return parseInt(d);
  }

  switch (filter) {
    case "difficulty":
      let difficulty = difficultyToNumber(req.query.difficulty);
      filterD = { difficulty: difficulty };

      zones = await database.getZonesWithFilter(filterD);

      headerTitle = `Dificultad: ${"⭐".repeat(difficulty)}`;

      console.log(difficulty, filter, zones, headerTitle);
      break;
    case "rank":
      let rank = req.query.rank;
      filterD = { [`ranks.${rankToNumber(rank)}`]: true };
      zones = await database.getZonesWithFilter(filterD);

      headerTitle = `Categoria: ${rank}`;

      break;
    case "temperature":
      let temperature = Number(req.query.temperature);

      filterD = { temperature: temperature };
      zones = await database.getZonesWithFilter(filterD);

      headerTitle = `Temperatura: ${tempToString(temperature)}`;
      break;
  }

  res.render("index.html", {
    headerTitle,
    zones,
    getRanks,
    getDifficulty,
    getTemperature,
    infiniteScroll: false,
  });
});
