const express = require("express");
const router = express.Router();
//se importan los paquetes de node.
//--------------------------------------

const RickAndMortyClient = require("../controller/client.js");
const CharacterMemoryRepository = require("../controller/character-memory-repository.js");
//Se importan las clases que se van a usar para manejar la API externa y el repositorio de personajes en memoria.
//--------------------------------------

const createCharacterRouter = require("./characters.js");
const createLocationRouter = require("./locations.js");
const createSpeciesRouter = require("./species.js");
//Se importan los routers para cada recurso de la API.
//------------------------------------

// Una sola instancia comparte la cola y la caché entre todos los recursos.
const client = new RickAndMortyClient();
const characterRepository = new CharacterMemoryRepository();

/**
 * Esta es una funcion para el manejo de errores en las rutas de la API.
 * Se encarga de enviar una respuesta con el código de estado y un mensaje explicativo.
 * recibe dos parametros: res (la respuesta de express) y error (el error que ocurrió).
 * @param {*} res
 * @param {*} error
 */
function handleError(res, error) {
  // El status puede venir en un Error, en la respuesta del cliente HTTP
  // o directamente como número si una clase cliente lo lanza.
  const reportedStatus =
    typeof error === "number"
      ? error
      : (error?.status ?? error?.response?.status);
  const status =
    Number.isInteger(reportedStatus) &&
    reportedStatus >= 400 &&
    reportedStatus <= 599
      ? reportedStatus
      : 500;

  let explanation;

  // Mensajes sencillos para que sea claro qué significa cada código HTTP.
  switch (status) {
    case 400:
      explanation = "La solicitud enviada no es válida";
      break;
    case 401:
      explanation = "Se requiere autenticación para acceder al recurso";
      break;
    case 403:
      explanation = "No tienes permiso para acceder al recurso";
      break;
    case 404:
      explanation = "No se encontró el recurso solicitado";
      break;
    case 409:
      explanation =
        "La solicitud entra en conflicto con el estado actual del recurso";
      break;
    case 422:
      explanation = "Los datos enviados no se pueden procesar";
      break;
    case 429:
      explanation =
        "Se realizaron demasiadas solicitudes; intenta de nuevo más tarde";
      break;
    case 502:
      explanation =
        "El servidor recibió una respuesta inválida de otro servicio";
      break;
    case 503:
      explanation = "El servicio no está disponible temporalmente";
      break;
    case 504:
      explanation = "El servicio tardó demasiado en responder";
      break;
    default:
      explanation =
        status >= 500
          ? "Ocurrió un error en el servidor"
          : "Ocurrió un error en la solicitud";
  }

  const detail = error instanceof Error ? error.message : undefined;
  res.status(status).json({
    error: detail ? `${explanation}: ${detail}` : explanation,
  });
}

/**
 * Esta es una funcion para enviar resultados de la API al cliente.
 * Se encarga de manejar la respuesta según el estado devuelto.
 * recibe dos parametros: res (la respuesta de express) y result (el resultado de la operación).
 * @param {*} res
 * @param {*} result
 */
function sendClientResult(res, result) {
  const returnedStatus = typeof result === "number" ? result : result?.status;

  if (
    Number.isInteger(returnedStatus) &&
    returnedStatus >= 400 &&
    returnedStatus <= 599
  ) {
    handleError(res, result);
    return;
  }

  res.json(result);
}

/**
 * Esta es la ruta principal de la API.
 * Se encarga de mostrar un mensaje de bienvenida y las rutas disponibles.
 * También se encarga de delegar las rutas a los routers correspondientes.
 * @param {*} req
 * @param {*} res
 */
// Ruta de bienvenida: explica qué recursos ofrece este servidor.
router.get("/", (_req, res) => {
  res.json({
    message:
      "Bienvenido a la API de Rick and Morty por la clase de Programación Orientada a Objetos de la UTAP.",
    routes: [
      "GET /api/characters",
      "GET /api/characters/:id",
      "GET /api/characters/status/:status",
      "GET /api/characters/location/:location",
      "GET /api/characters/name/:name",
      "GET /api/locations",
      "GET /api/locations/:id",
      "GET /api/locations/name/:name",
      "GET /api/locations/dimension/:dimension",
      "GET /api/species/:species (filtra personajes)",
      "GET /api/characters/local",
      "GET /api/characters/local/:id",
      "POST /api/characters/local",
      "PUT /api/characters/local/:id",
      "DELETE /api/characters/local/:id",
    ],
  });
});

// Cada router se ocupa de un recurso y recibe las clases que necesita.
router.use(
  "/characters",
  createCharacterRouter({
    client,
    characterRepository,
    handleError,
    sendClientResult,
  }),
);
router.use(
  "/locations",
  createLocationRouter({ client, handleError, sendClientResult }),
);
router.use(
  "/species",
  createSpeciesRouter({ client, handleError, sendClientResult }),
);

module.exports = router;
