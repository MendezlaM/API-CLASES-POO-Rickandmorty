const express = require("express");

/**
 * Crea un router para manejar las rutas de especies.
 * @param {Object} options - Opciones para configurar el router.
 * @param {Object} options.client - Cliente para interactuar con la API externa.
 * @param {Function} options.handleError - Función para manejar errores.
 * @param {Function} options.sendClientResult - Función para enviar resultados al cliente.
 * @returns {Object} - Router configurado.
 */
function createSpeciesRouter({ client, handleError, sendClientResult }) {
  const router = express.Router();

  // La API no ofrece un recurso /species; species es un filtro de personajes.
  // req.query permite paginar, por ejemplo /species/human?page=2.
  router.get("/:species", async (req, res) => {
    try {
      sendClientResult(
        res,
        await client.getCharactersBySpecies(req.params.species, req.query),
      );
    } catch (error) {
      handleError(res, error);
    }
  });

  return router;
}

module.exports = createSpeciesRouter;