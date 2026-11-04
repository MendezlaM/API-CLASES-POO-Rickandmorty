// Clase base reutilizable para comunicarse con una API HTTP.
// No sabe qué son personajes o localidades: solo administra las peticiones HTTP, la caché y los reintentos.


class ApiClient {
  constructor({
    baseUrl,
    // Tiempo que una respuesta GET permanece disponible en la caché (30 000 ms = 30 s).
    cacheTtlMs = 30_000,
    // Cantidad máxima de respuestas que se mantienen en memoria.
    maxCacheEntries = 100,
    // Pausa mínima entre solicitudes para no enviarlas todas a la vez.
    minRequestIntervalMs = 250,
    // Reintentos permitidos cuando el error parece temporal.
    maxRetries = 2,
  }) {
    if (
      typeof baseUrl !== "string" ||
      !Number.isInteger(cacheTtlMs) ||
      !Number.isInteger(maxCacheEntries) ||
      !Number.isInteger(minRequestIntervalMs) ||
      !Number.isInteger(maxRetries) ||
      cacheTtlMs < 0 ||
      maxCacheEntries < 1 ||
      minRequestIntervalMs < 0 ||
      maxRetries < 0
    ) {
      throw new RangeError("API client options must be valid");
    }

    this.baseUrl = new URL(baseUrl).toString().replace(/\/$/, "");
    this.cacheTtlMs = cacheTtlMs;
    this.maxCacheEntries = maxCacheEntries;
    this.minRequestIntervalMs = minRequestIntervalMs;
    this.maxRetries = maxRetries;
    // Map permite buscar una respuesta guardada usando la URL como clave.
    this.cache = new Map();
    // Comparte la misma promesa si llegan varias solicitudes iguales simultáneamente.
    this.pendingRequests = new Map();
    // Las solicitudes pasan por esta promesa en orden, como una fila.
    this.requestQueue = Promise.resolve();
    this.lastRequestAt = 0;
  }

  // Método central: construye la URL, consulta primero la caché y luego hace la petición.
  // options usa el formato de fetch; por ejemplo, puede incluir method, headers o body.
  request(path, options = {}) {
    const url = new URL(path, `${this.baseUrl}/`);
    const method = (options.method || "GET").toUpperCase();
    const cacheKey = `${method}:${url.toString()}`;
    // Solo se cachean lecturas GET: no se deben reutilizar respuestas de escrituras.
    const shouldCache = method === "GET" && this.cacheTtlMs > 0;

    this.removeExpiredCacheEntries();

    const cached = shouldCache ? this.cache.get(cacheKey) : undefined;
    if (cached) {
      return Promise.resolve(cached.data);
    }

    const pendingRequest = shouldCache ? this.pendingRequests.get(cacheKey) : undefined;
    if (pendingRequest) {
      return pendingRequest;
    }

    const result = this.enqueue(() => this.requestWithRetry(url, options))
      .then((data) => {
        if (shouldCache) {
          this.cache.set(cacheKey, {
            data,
            expiresAt: Date.now() + this.cacheTtlMs,
          });
          this.evictOldestCacheEntry();
        }

        return data;
      })
      .finally(() => {
        this.pendingRequests.delete(cacheKey);
      });

    if (shouldCache) {
      this.pendingRequests.set(cacheKey, result);
    }

    return result;
  }

  removeExpiredCacheEntries() {
    const now = Date.now();

    for (const [key, entry] of this.cache) {
      if (entry.expiresAt <= now) {
        this.cache.delete(key);
      }
    }
  }

  // Si la caché supera el límite configurado, elimina las respuestas más antiguas.
  evictOldestCacheEntry() {
    while (this.cache.size > this.maxCacheEntries) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
  }

  // Encadena las tareas para que la siguiente solicitud espere a que termine la anterior.
  enqueue(task) {
    const result = this.requestQueue.then(task);
    this.requestQueue = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  // Ejecuta una llamada HTTP. Solo repite errores de red, 429 (límite de llamadas)
  // y errores 5xx del servidor; no repite, por ejemplo, un 404.
  async requestWithRetry(url, options) {
    for (let attempt = 0; ; attempt += 1) {
      await this.waitForRateLimit();

      try {
        const response = await fetch(url, options);

        if (!response.ok) {
          const error = new Error(`API request failed with status ${response.status}`);
          error.status = response.status;
          error.retryAfterMs = this.getRetryAfterMs(response);
          error.retryable = response.status === 429 || response.status >= 500;
          throw error;
        }

        return await response.json();
      } catch (error) {
        const canRetry =
          attempt < this.maxRetries &&
          (error.retryable === true || error instanceof TypeError);

        if (!canRetry) {
          throw error;
        }

        const delay =
          error.retryAfterMs ?? Math.min(250 * 2 ** attempt, 2_000);
        await this.wait(delay);
      }
    }
  }

  // Espera lo necesario para respetar el intervalo mínimo entre llamadas.
  async waitForRateLimit() {
    const elapsed = Date.now() - this.lastRequestAt;
    const delay = Math.max(0, this.minRequestIntervalMs - elapsed);

    if (delay > 0) {
      await this.wait(delay);
    }

    this.lastRequestAt = Date.now();
  }

  // Lee Retry-After del servidor para saber cuánto esperar después de un 429.
  getRetryAfterMs(response) {
    const retryAfter = response.headers.get("retry-after");

    if (!retryAfter) {
      return undefined;
    }

    const seconds = Number(retryAfter);
    if (Number.isFinite(seconds)) {
      return Math.max(0, seconds * 1_000);
    }

    const retryAt = Date.parse(retryAfter);
    return Number.isNaN(retryAt) ? undefined : Math.max(0, retryAt - Date.now());
  }

  // Pausa asíncrona; devuelve una promesa que se resuelve al terminar el tiempo.
  wait(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
  }

  // Permite descartar manualmente todas las respuestas guardadas.
  clearCache() {
    this.cache.clear();
  }
}

module.exports = ApiClient;
