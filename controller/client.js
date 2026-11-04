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
   * metodo privado que :
   * Construye la ruta para un recurso de la API con filtros opcionales.
   * Convierte un recurso y un objeto de filtros en una ruta para la API.
   * Ejemplo: ("character", { species: "human" }) -> "character/?species=human".
   * URLSearchParams codifica correctamente los valores para incluirlos en una URL.
   * @param {*} resource son los recursos de la API, por ejemplo "character" o "location".
   * @param {*} filters son los filtros opcionales para la consulta, por ejemplo { species: "human", status: "alive" }.
   * @example
   * const client = new RickAndMortyClient();
   * const path = client.buildResourcePath("character", { species: "human", status: "alive" });
   * esto es lo que devuelve --->> "character/?species=human&status=alive"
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
   * Obtiene una lista de personajes con filtros opcionales.
   * @param {*} filters los filtros para la consulta.
   * @returns
   */
  getCharacters(filters = {}) {
    return this.request(this.buildResourcePath("character", filters));
  }

  /**
   * Obtiene un personaje por su ID.
   * hace uso de this.request() para hacer la solicitud GET a la API externa.
   * este metodo this.request() se encarga de construir la URL completa, verificar la caché y manejar reintentos si es necesario.
   * y viene de la clase ApiClient que es la clase base de RickAndMortyClient.
   * @param {*} id el ID del personaje.
   * @returns
   */
  getCharacterById(id) {
    return this.request(`character/${encodeURIComponent(id)}`);
  }

  /**
   * Obtiene una lista de personajes por su estado.
   * @param {*} status el estado de los personajes.
   * @returns
   */
  getCharactersByStatus(status) {
    return this.getCharacters({ status });
  }

  /**
   * Obtiene una lista de personajes por su especie.
   * @param {*} species la especie de los personajes.
   * @returns
   */
  getCharactersBySpecies(species) {
    return this.getCharacters({ species });
  }

  /**
   * Obtiene una lista de personajes por su ubicación.
   * @param {*} location la ubicación de los personajes.
   * @returns
   */
  getCharactersByLocation(location) {
    return this.getCharacters({ location });
  }

  /**
   * Obtiene una lista de personajes por su nombre.
   * @param {*} name el nombre de los personajes.
   * @returns
   */
  getCharactersByName(name) {
    return this.getCharacters({ name });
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
   * @returns
   */
  getLocationsByName(name) {
    return this.getLocations({ name });
  }

  // Busca localidades por dimensión, por ejemplo "Dimension C-137".
  /**
   * Obtiene una lista de localidades por su dimensión.
   * @param {*} dimension la dimensión de las localidades.
   * @returns
   */
  getLocationsByDimension(dimension) {
    return this.getLocations({ dimension });
  }
}

module.exports = RickAndMortyClient;
