const express = require("express");
const ClientController = require("../controller/client.js");

const router = express.Router();
const controller = new ClientController();

function handleError(res, error) {
  const status = Number.isInteger(error.status) ? error.status : 502;
  res.status(status).json({ error: error.message });
}

router.get("/character/:id", async (req, res) => {
  try {
    const character = await controller.getById(req.params.id);
    res.json(character);
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/characters", async (req, res) => {
  try {
    const characters = await controller.getAll();
    res.json(characters);
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/characters/status/:status", async (req, res) => {
  try {
    res.json(await controller.getByStatus(req.params.status));
  } catch (error) {
    handleError(res, error);
  }
});
json;
router.get("/characters/species/:species", async (req, res) => {
  try {
    res.json(await controller.getBySpecies(req.params.species));
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/characters/location/:location", async (req, res) => {
  try {
    res.json(await controller.getByLocation(req.params.location));
  } catch (error) {
    handleError(res, error);
  }
});

router.get("/characters/name/:name", async (req, res) => {
  try {
    res.json(await controller.getByName(req.params.name));
  } catch (error) {
    handleError(res, error);
  }
});

router.post("/characters/:name", async (req, res) => {
  try {
    const name = req.params.name;
    const characters = await controller.getByName(name);
    res.json(characters);
  } catch (error) {
    handleError(res, error);
  }
});

module.exports = router;
