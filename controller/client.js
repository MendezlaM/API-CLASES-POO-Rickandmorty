const ApiClient = require("./api-client.js");
//Se importa la clase ApiClient, que implementa fetch, caché y reintentos para hacer solicitudes HTTP a cualquier API externa.
//--------------------------------------

/**
 * Clase que implementa un cliente Principal para la API de Rick and Morty.
 * Hereda de ApiClient, que implementa fetch, caché y reintentos.
 * Esta clase se encarga de construir las rutas correctas para la API de nuestro proyecto.
 * @extends ApiClient
 * @example
 * const client = new RickAndMortyClient();
 * const characters = await client.getCharacters({ species: "human" });
 * console.log(characters);
 */
class RickAndMortyClient extends ApiClient {
  constructor(options = {}) {
    // super(...) ejecuta el constructor de ApiClient y le entrega su configuración.
    // Las opciones permiten ajustar caché, reintentos y espera, pero no la API utilizada.
    super({
      baseUrl: "https://rickandmortyapi.com/api",
      ...options,
    });
  }

  /**
   * Construye la ruta para un recurso de la API con filtros opcionales.
   * Convierte un recurso y un objeto de filtros en una ruta para la API.
   * Ejemplo: ("character", { species: "human" }) -> "character/?species=human".
   * URLSearchParams codifica correctamente los valores para incluirlos en una URL.
   * @param {*} resource son los recursos de la API, por ejemplo "character" o "location".
   * @param {*} filters son los filtros opcionales para la consulta, por ejemplo { species: "human", status: "alive" }.
   * @returns
   */
  buildResourcePath(resource, filters = {}) {
    const query = new URLSearchParams(
      Object.entries(filters)
        .filter(
          ([, value]) => value !== undefined && value !== null && value !== "",
        )
        .map(([key, value]) => [key, String(value)]),
    );
    const queryString = query.toString();

    return queryString ? `${resource}/?${queryString}` : resource;
  }

  /**
   * Obtiene una lista de personajes con filtros opcionales (incluye "page" para paginar).
   * @param {*} filters los filtros para la consulta.
   * @returns
   */
  getCharacters(filters = {}) {
    return this.request(this.buildResourcePath("character", filters));
  }

  /**
   * Obtiene un personaje por su ID.
   * @param {*} id el ID del personaje.
   * @returns
   */
  getCharacterById(id) {
    return this.request(`character/${encodeURIComponent(id)}`);
  }

  /**
   * Obtiene una lista de personajes por su estado.
   * @param {*} status el estado de los personajes.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getCharactersByStatus(status, filters = {}) {
    return this.getCharacters({ ...filters, status });
  }

  /**
   * Obtiene una lista de personajes por su especie.
   * @param {*} species la especie de los personajes.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getCharactersBySpecies(species, filters = {}) {
    return this.getCharacters({ ...filters, species });
  }

  /**
   * Obtiene una lista de personajes por su ubicación.
   * @param {*} location la ubicación de los personajes.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getCharactersByLocation(location, filters = {}) {
    return this.getCharacters({ ...filters, location });
  }

  /**
   * Obtiene una lista de personajes por su nombre.
   * @param {*} name el nombre de los personajes.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getCharactersByName(name, filters = {}) {
    return this.getCharacters({ ...filters, name });
  }

  /**
   * La API ofrece localidades como recurso propio, a diferencia de las especies,
   * que se usan como filtro de personajes.
   * @param {*} filters
   * @returns
   */
  getLocations(filters = {}) {
    return this.request(this.buildResourcePath("location", filters));
  }

  /**
   * Obtiene una localidad por su ID.
   * @param {*} id el ID de la localidad.
   * @returns
   */
  getLocationById(id) {
    return this.request(`location/${encodeURIComponent(id)}`);
  }

  /**
   * Obtiene una lista de localidades por su nombre.
   * @param {*} name el nombre de las localidades.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getLocationsByName(name, filters = {}) {
    return this.getLocations({ ...filters, name });
  }

  /**
   * Obtiene una lista de localidades por su dimensión.
   * @param {*} dimension la dimensión de las localidades.
   * @param {*} filters filtros extra, por ejemplo { page: 2 }.
   * @returns
   */
  getLocationsByDimension(dimension, filters = {}) {
    return this.getLocations({ ...filters, dimension });
  }
}

module.exports = RickAndMortyClient;