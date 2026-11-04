class ClientController {
  // Versión didáctica inicial: guarda la dirección de la API y tiene menos herramientas
  // que ApiClient, para que sea fácil ver primero cómo funciona una petición HTTP.
  constructor(baseUrl = "https://rickandmortyapi.com/api") {
    this.baseUrl = baseUrl;
  }

  // Hace la petición HTTP y convierte respuestas fallidas en errores comprensibles.
  async request(path) {
    const response = await fetch(new URL(path, `${this.baseUrl}/`));

    if (!response.ok) {
      const error = new Error(`Rick and Morty API returned ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return response.json();
  }

  getAll() {
    return this.request("character");
  }

  getById(id) {
    return this.request(`character/${encodeURIComponent(id)}`);
  }

  // Los filtros son parámetros de búsqueda; no representan una operación de escritura.
  getByFilter(filters) {
    const query = new URLSearchParams(
      Object.entries(filters)
        .filter(([, value]) => value !== undefined && value !== null && value !== "")
        .map(([key, value]) => [key, String(value)]),
    );
    return this.request(`character/?${query.toString()}`);
  }

  getByStatus(status) {
    return this.getByFilter({ status });
  }

  getBySpecies(species) {
    return this.getByFilter({ species });
  }

  getByLocation(location) {
    return this.getByFilter({ location });
  }

  getByName(name) {
    return this.getByFilter({ name });
  }
}

module.exports = ClientController;
