import express from "express";
import { MongoClient, ObjectId } from "mongodb";

const router = express.Router();
export default router;

const client = new MongoClient("mongodb://localhost:27017"); //Local conexion with MongoDB

const db = client.db("MonsterHunter"); //Data base name

export const zones = db.collection("Zones"); //Document with the Zones (named "zones")
await zones.createIndex({ name: 1 }); //Creates an index (to get the names faster)
export const UPLOADS_FOLDER = "./uploads"; //Where to save the uploaded data (photos)

//const fs = require("fs/promises"); // para borrar fotos??

// Zone operations

export async function addZone(newZone) {
  return await zones.insertOne(newZone);
}

export async function addZones(newZones) {
  return await zones.insertMany(newZones);
}

export async function zoneExists(zoneId) {
  const zone = await zones.findOne({ _id: new ObjectId(zoneId) });
  return zone !== null;
}

export async function deleteZone(zoneId) {
  return await zones.findOneAndDelete({ _id: new ObjectId(zoneId) });
}

export async function deleteZones() {
  return await zones.deleteMany();
}

export async function getZone(zoneId) {
  return await zones.findOne({ _id: new ObjectId(zoneId) });
}

export async function getZones() {
  return await zones.find().toArray();
}

export async function getZoneMonsters(zoneId) {
  const monsters = await zones.findOne(
    { _id: new ObjectId(zoneId) },
    { projection: { monsters: 1 } }, // https://www.mongodb.com/es/docs/drivers/node/current/crud/query/project/
  ); // only get the monsters field from the zone document
  return monsters ? monsters.monsters : []; // return an empty array if the zone is not found or has no monsters
}

export async function updateZone(zoneId, updatedZone) {
  await zones.updateOne(
    { _id:new ObjectId(zoneId), monsters: { $type: "array" } },
    { $set: { "monsters.$[].habitat": updatedZone.name } },
  );
  return await zones.updateOne(
    { _id: new ObjectId(zoneId) },
    {
      $set: {
        name: updatedZone.name,
        difficulty: updatedZone.difficulty,
        ranks: updatedZone.ranks,
        ranks: updatedZone.ranks,
        image: updatedZone.image,
        enviroment: updatedZone.enviroment,
        temperature: updatedZone.temperature,
        description: updatedZone.description,
      },
    },
  );
  
}

export async function getZoneNames() {
  //from MongoDB documentation - https://www.mongodb.com/es/docs/drivers/node/current/crud/query/project/#single-field
  // return only* the name field
  const projectFields = { _id: 0, name: 1 };
  const cursor = zones.find().project(projectFields);

  let names = [];

  for await (const doc of cursor) {
    names.push(doc.name);
  }

  return names;
}

// Monster operations

export async function addMonster(zoneId, monster) {
  monster._id = new ObjectId();
  return await zones.updateOne(
    { _id: new ObjectId(zoneId) },
    { $push: { monsters: monster } },
  );
}

export async function deleteMonster(zoneId, monsterId) {
  let monsters = (await getZone(zoneId)).monsters;

  monsters = monsters.filter((m) => m._id.toString() !== monsterId);

  return await zones.updateOne(
    { _id: new ObjectId(zoneId) },
    { $set: { monsters: monsters } },
  );
}

export async function getMonster(zoneId, monsterId) {
  const monster = await zones.findOne(
    { _id: new ObjectId(zoneId), "monsters._id": new ObjectId(monsterId) },
    { projection: { "monsters.$": 1 } }, // for the monsters.$   - https://www.mongodb.com/es/docs/manual/reference/operator/projection/positional/
  );

  return monster?.monsters ? monster.monsters[0] : -1; // return the first monster if found, otherwise return -1
}

export async function updateMonster(zoneId, monsterId, newMonster) {
  newMonster._id = new ObjectId(monsterId);
  return await zones.updateOne(
    { _id: new ObjectId(zoneId), "monsters._id": new ObjectId(monsterId) },
    { $set: { "monsters.$": newMonster } }, // for the $set   - https://www.mongodb.com/es/docs/drivers/node/current/crud/update/modify/
  );
}

export async function getMonsterNames(zoneId) {
  const query = { _id: new ObjectId(zoneId) };
  const projectFields = { _id: 0, "monsters.name": 1 };
  const names = await zones.findOne(query, { projection: projectFields });

  return names?.monsters ? names.monsters.map((monster) => monster.name) : []; // return the array of monster names if found, otherwise return an empty array
}

// Hay que ver esto como va
// async function deleteImage(filePath) {
//   try {
//     await fs.unlink(filePath); // e.g., './uploads/photo.png'
//   } catch (err) {
//     if (err.code === 'ENOENT') console.log('File not found');
//     else throw err;
//   }
// }

// Pagination and search operations

export async function getZonesPage(page, pageSize) {
  return await zones.find().skip(page).limit(pageSize).toArray();
} // get the zones per page

export async function getZonesByScroll(index, limit, filter, key) {
  if (key === "name") {
    filter = { name: { $regex: ".*" + filter.name + ".*", $options: "i" } };
  }
  return await zones
    .find(filter)
    .sort({ _id: 1 })
    .skip(index)
    .limit(limit)
    .toArray();
}
export async function getZonesCount() {
  return await zones.countDocuments();
} // get how many zones they are

//WIP
export async function searchZonesByName(index, limit, nameInput) {
  const filter = { name: { $regex: ".*" + nameInput + ".*", $options: "i" } };
  return await zones
    .find(filter)
    .sort({ _id: 1 })
    .skip(index)
    .limit(limit)
    .toArray();
}

export async function countZonesByName(nameInput) {
  const filter = { $text: { $search: nameInput } };
  return await zones.countDocuments(filter);
}

// Filter operations

export async function getZonesWithFilter(index, limit, filter) {
  return await zones
    .find(filter)
    .sort({ _id: 1 })
    .skip(index)
    .limit(limit)
    .toArray();
}
