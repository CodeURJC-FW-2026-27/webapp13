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

import {
  getRanks,
  getDifficulty,
  getTemperature,
  getMaxSize,
  getMinSize,
} from "./variableGetters.js";

import {
  buildMonster,
  buildZone,
  verifyMonsterValues,
  verifyZoneValues,
  verifyZoneUniqueName,
} from "./entityBuildersAndVerifiers.js";

import {
  renderMonsterForm,
  renderZoneForm,
  makeMultiOptions,
  makeRadioSelector,
  addEditOptionsToMonster,
} from "./renderers.js";

const router = express.Router();
export default router;

const upload = multer({ dest: "uploads/" });

const DEFAULT_IMAGE = "DEFAULT_IMAGE.gif";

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
    getDifficulty,
    getRanks,
    getTemperature,
  });
});

// /load more zones
router.get("/loadMoreZones", async (req, res) => {
  const index = parseInt(req.query.index);
  const limit = parseInt(req.query.limit);
  let filter=req.query.filter;
  console.log(typeof filter);
  if (filter!=="undefined"){filter=JSON.parse(filter)}
  else{filter=undefined};

  console.log(typeof(filter));



  //Returns a JSON list
  const zones = await database.getZonesByScroll(index, limit, filter);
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
      monsters: addEditOptionsToMonster(zone.monsters),
      getRanks,
      getDifficulty,
      getTemperature,

      getMinSize,
      getMaxSize,

      formAction: `/newMonster?id=${zone._id}`,
      submitLabel: "Crear",
      cancelLink: `./`,
      imageRequired: true,

      difficultyOptions: makeRadioSelector(
        difficultyMap,
        () => false,
        "formIndexDifficultyButton",
      ), // we pass an arrow function that always returns false because we don't want any option to be selected by default
      rankOptions: makeRadioSelector(rankMap, () => false, "formIndexRank"),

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

// /deleteZone
router.get("/deleteZone", async (req, res) => {
  const zoneId = req.query.zoneId;
  const zone = await database.getZone(zoneId);

  console.log(zone);

  let errors = "";

  if (zone === null) {
    errors = "La zona no existe!";
    res.json({ errors: errors, errorFlag: true });
  } else {
    await database.deleteZone(zoneId);

    res.json({ errors: errors, errorFlag: false });
  }
});

// A ver si se puede simplificar un poco el codigo
// /verifyZone
router.post(
  "/verifyZone",
  upload.single("formIndexImageInput"),
  async (req, res) => {
    let image = req?.file?.filename ? req.file.filename : DEFAULT_IMAGE;
    let zone = buildZone(req, image);
    let zoneId = req.body.formIndexZoneId;

    let { errors, errorFlag } = verifyZoneValues(zone);

    if (zoneId != "") // we got an id from a zone to update
    {
      let DBZone = await database.getZone(zoneId);

      if (DBZone === null) {
        //the provided zone doesn't exist
        errorFlag = true;
        errors.others = "La zona NO existe";
        res.json({ errors: errors, errorFlag: errorFlag, zoneId: zoneId });
      } else {
        let { errorName, errorFlagName } = await verifyZoneUniqueName(
          zone.name,
          DBZone.name,
        );

        if (errorFlagName) errors.name = errorName;

        if (errorFlagName || errorFlag) {
          //we got an error
          res.json({ errors: errors, errorFlag: true, zoneId: zoneId });
        } else {
          zone.monsters = structuredClone(DBZone.monsters); // DEEP cloning of the monsters (eso es de POO :) )

          if (zone.monsters) {
            for (let monster of zone.monsters) {
              //change the habitat name
              monster.habitat = zone.name;
            }
          }

          if (!req?.file?.filename) zone.image = req.body.formIndexOldImage;

          await database.updateZone(zoneId, zone);

          res.json({ errors: errors, errorFlag: errorFlag, zoneId: zoneId });
        }
      }
    } else {
      let { errorName, errorFlagName } = await verifyZoneUniqueName(zone.name);

      if (errorFlagName) {
        errors.name = errorName;
        errorFlag = true;
      }

      if (errorFlag || errorFlagName) {
        res.json({ errors: errors, errorFlag: errorFlag });
      } else {
        await database.addZone(zone);

        res.json({ errors: errors, errorFlag: errorFlag, zoneId: zone._id });
      }
    }
  },
);

// /deleteMonster
router.get("/deleteMonster", async (req, res) => {
  //get the id of the Monster
  const zoneId = req.query.zoneId;
  const monsterId = req.query.monsterId;
  let errors = "";

  if ((await database.zoneExists(zoneId)) === false) {
    errors = "La zona no existe!";

    res.json({ errors: errors, errorFlag: true });
  } else {
    if ((await database.getMonster(zoneId, monsterId)) === -1) {
      errors = "El monstruo no existe!";

      res.json({ errors: errors, errorFlag: true });
    } else {
      //update the array of Monsters in DB
      await database.deleteMonster(zoneId, monsterId);

      res.json({ errors: errors, errorFlag: false });
    }
  }
});

// Falta esto (se ocupa nico)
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

// Falta esto  (se ocupa nico)
// /newMonster
router.post(
  "/newMonster",
  upload.single("formDetailsMonsterImage"),
  async (req, res) => {
    const zoneId = req.query.id;
    let zone = await database.getZone(zoneId);
    let zoneName = zone.name;

    let monster = buildMonster(req, req?.file?.filename);
    monster.habitat = zoneName;

    let errorMessage = await verifyMonsterValues(monster, zoneId);

    if (errorMessage === "") {
      await database.addMonster(zoneId, monster);

      console.log(await database.getMonster(monster._id));
      console.log(monster._id);
      //render the template html
      res.render(
        "monsterCards.html",
        {
          zone: { _id: zoneId }, //each monster needs their zone id to do actions
          monsters: addEditOptionsToMonster([monster]),
          getRanks,
          getDifficulty,
          getMinSize,
          getMaxSize,
        },
        // Adding this third parameter prevents the window from reloading to "load" the template
        // and turns "monsterCards.html" into a String already rendered with Mustache
        // html = "monsterCards.html"
        (error, monsterCardsHTML) => {
          if (error)
            return res
              .status(500)
              .json({ error: "No se pudo generar la card" });
          res.json({
            html: monsterCardsHTML.trim(),
            count: (zone.monsters?.length ?? 0) + 1,
          });
        },
      );
      //
    } else {
      return res.status(400).json({ error: errorMessage });
    }
  },
);

// Falta esto  (se ocupa nico)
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

      res.render(
        "monsterCards.html",
        {
          zone: { _id: zoneId }, // monsterCard needs the zone._id
          monsters: addEditOptionsToMonster([newMonster]),
          getRanks,
          getDifficulty,
          getMinSize,
          getMaxSize,
        },
        (error, monsterCardsHTML) => {
          if (error)
            return res
              .status(500)
              .json({ error: "No se pudo generar la card" });
          res.json({ html: monsterCardsHTML.trim() });
        },
      );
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

//Falta poder buscar parte de una palabra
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

// /filter
router.get("/filter/:filter", async (req, res) => {
  const filter = req.params.filter.toString();
console.log(filter)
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
  });
});
