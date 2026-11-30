const express = require("express");

/**
 * Crea un router para manejar las rutas de personajes.
 * @param {Object} options - Opciones para configurar el router.
 * @param {Object} options.client - Cliente para interactuar con la API externa.
 * @param {Object} options.characterRepository - Repositorio para manejar personajes en memoria.
 * @param {Function} options.handleError - Función para manejar errores.
 * @param {Function} options.sendClientResult - Función para enviar resultados al cliente.
 * @returns {Object} - Router configurado.
 */

function createCharacterRouter({
  client,
  characterRepository,
  handleError,
  sendClientResult,
}) {
  const router = express.Router();

  // GET /characters consulta personajes en la API externa.
  // req.query permite enviar filtros y paginación, por ejemplo /characters?page=2.
  router.get("/", async (req, res) => {
    try {
      sendClientResult(res, await client.getCharacters(req.query));
    } catch (error) {
      handleError(res, error);
    }
  });

  // Estas rutas operan sobre los registros locales que viven en memoria.
  router.get("/local", (_req, res) => {
    res.json(characterRepository.getAll());
  });

  router.get("/local/:id", (req, res) => {
    try {
      res.json(characterRepository.getById(req.params.id));
    } catch (error) {
      handleError(res, error);
    }
  });

  // El parámetro :id se obtiene desde req.params.id.
  router.get("/:id", async (req, res) => {
    try {
      sendClientResult(res, await client.getCharacterById(req.params.id));
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/status/:status", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getCharactersByStatus(req.params.status, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/location/:location", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getCharactersByLocation(req.params.location, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/name/:name", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getCharactersByName(req.params.name, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  // express.json() analiza el cuerpo JSON y lo deja disponible en req.body.
  // POST /local crea un nuevo personaje en memoria. Donde se recibe por body un objeto JSON con los datos del personaje.
  router.post("/local", (req, res) => {
    try {
      res.status(201).json(characterRepository.create(req.body));
    } catch (error) {
      handleError(res, error);
    }
  });

  // PUT /local/:id actualiza un personaje existente en memoria. Donde se recibe por body un objeto JSON con los datos del personaje.
  router.put("/local/:id", (req, res) => {
    try {
      res.json(characterRepository.update(req.params.id, req.body));
    } catch (error) {
      handleError(res, error);
    }
  });

  // DELETE /local/:id elimina un personaje existente en memoria.
  router.delete("/local/:id", (req, res) => {
    try {
      const character = characterRepository.delete(req.params.id);
      res.json({ message: "Character deleted from memory", character });
    } catch (error) {
      handleError(res, error);
    }
  });

  return router;
}

module.exports = createCharacterRouter;