class ClientController {

  
  async request(url) {
    const response = await fetch(url);

    if (!response.ok) {
      const error = new Error(`Rick and Morty API returned ${response.status}`);
      error.status = response.status;
      throw error;
    }

    return response.json();
  }

  async getByFilter(filters) {
    const query = new URLSearchParams(filters);
    return this.request(
      `https://rickandmortyapi.com/api/character/?${query.toString()}`,
    );
  }

  async getById(id) {
    return this.request(`https://rickandmortyapi.com/api/character/${encodeURIComponent(id)}`);
  }

  async getAll() {
    return this.request("https://rickandmortyapi.com/api/character");
  }

  async getByStatus(status) {
    return this.getByFilter({ status });
  }

  async getBySpecies(species) {
    return this.getByFilter({ species });
  }

  async getByLocation(location) {
    return this.getByFilter({ location });
  }

  async getByName(name) {
    return this.getByFilter({ name });
  }
}

module.exports = ClientController;
