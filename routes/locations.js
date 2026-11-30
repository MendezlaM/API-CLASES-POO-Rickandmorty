const express = require("express");

/**
 * Crea un router para manejar las rutas de localidades.
 * @param {Object} options - Opciones para configurar el router.
 * @param {Object} options.client - Cliente para interactuar con la API externa.
 * @param {Function} options.handleError - Función para manejar errores.
 * @param {Function} options.sendClientResult - Función para enviar resultados al cliente.
 * @returns {Object} - Router configurado.
 */
function createLocationRouter({ client, handleError, sendClientResult }) {
  const router = express.Router();

  // GET /locations consulta el recurso location de la API externa.
  // req.query permite paginar, por ejemplo /locations?page=2.
  router.get("/", async (req, res) => {
    try {
      sendClientResult(res, await client.getLocations(req.query));
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/name/:name", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getLocationsByName(req.params.name, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/dimension/:dimension", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getLocationsByDimension(req.params.dimension, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  router.get("/:id", async (req, res) => {
    try {
      sendClientResult(res, await client.getLocationById(req.params.id));
    } catch (error) {
      handleError(res, error);
    }
  });

  return router;
}

module.exports = createLocationRouter;