class CharacterMemoryRepository {
  // Administra el CRUD local, separado del cliente que consulta la API externa.
  // Este Map vive en la memoria del proceso: los datos se pierden al reiniciar el servidor.
  constructor() {
    this.characters = new Map();
    this.nextId = 1;
  }

  // values() obtiene los personajes del Map; el spread los entrega como un arreglo JSON-friendly.
  getAll() {
    return [...this.characters.values()];
  }

  // Convierte el ID recibido por la ruta (texto) a número para buscarlo en el Map.
  getById(id) {
    const character = this.characters.get(Number(id));

    if (!character) {
      throw this.notFoundError(id);
    }

    return character;
  }

  // Valida los datos, asigna un ID sencillo y agrega el personaje al almacenamiento en memoria.
  create(characterData) {
    this.validateCharacter(characterData);

    const character = {
      ...characterData,
      id: this.nextId,
    };

    this.characters.set(this.nextId, character);
    this.nextId += 1;
    return character;
  }

  // En este ejemplo PUT reemplaza los datos del registro existente, conservando su ID.
  update(id, characterData) {
    this.validateCharacter(characterData);

    const numericId = Number(id);
    const currentCharacter = this.characters.get(numericId);
    if (!currentCharacter) {
      throw this.notFoundError(id);
    }

    const updatedCharacter = {
      ...characterData,
      id: numericId,
    };

    this.characters.set(numericId, updatedCharacter);
    return updatedCharacter;
  }

  delete(id) {
    const numericId = Number(id);
    const character = this.characters.get(numericId);

    if (!character) {
      throw this.notFoundError(id);
    }

    this.characters.delete(numericId);
    return character;
  }

  // Rechaza cuerpos inválidos antes de modificar el almacenamiento local.
  validateCharacter(characterData) {
    if (
      !characterData ||
      typeof characterData !== "object" ||
      Array.isArray(characterData) ||
      typeof characterData.name !== "string" ||
      characterData.name.trim() === ""
    ) {
      const error = new Error("Character data must include a non-empty name");
      error.status = 400;
      throw error;
    }
  }

  notFoundError(id) {
    const error = new Error(`Character with id ${id} was not found`);
    error.status = 404;
    return error;
  }
}

module.exports = CharacterMemoryRepository;
