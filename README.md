# API de Rick and Morty - UTAP

Proyecto educativo para aprender a crear un servidor con **Node.js** y
**Express**. El servidor consume la API pública de Rick and Morty y permite
administrar una colección sencilla de personajes en memoria.

## Requisitos

- Node.js 18 o superior.
- npm, que viene incluido con Node.js.
- Conexión a Internet para consultar la API pública de Rick and Morty.

## Instalar y ejecutar

Los archivos del servidor y su `package.json` están dentro de `src`. Desde la
carpeta principal del proyecto, ejecuta:

```bash
cd src  -- o el nombre con el cual trajo el proyecto
npm ci
npm start
```

El servidor quedará disponible en <http://localhost:3000>. Para detenerlo,
presiona `Ctrl+C` en la terminal.

## ¿Qué encontrarán?

- **Página de inicio:** `http://localhost:3000/`. Muestra el logo de UTAP y
  enlaces útiles.
- **Bienvenida de la API:** `http://localhost:3000/api`. Devuelve un mensaje y
  la lista de rutas disponibles en formato JSON.
- **Consultas externas:** personajes, localidades y filtros que consultan la
  API oficial de Rick and Morty.
- **CRUD local:** permite crear, consultar, actualizar y eliminar personajes
  guardados en la memoria del servidor. Estos datos se pierden al detener o
  reiniciar el servidor.
- **Registro de peticiones:** Morgan muestra en la terminal el método, la ruta,
  el código HTTP y el tiempo de respuesta. Los códigos usan colores cuando la
  terminal los admite.

## Rutas principales

Todas las rutas de la API comienzan con `/api`.

| Método | Ruta | Descripción |
| --- | --- | --- |
| `GET` | `/api/characters` | Lista personajes desde la API oficial. |
| `GET` | `/api/characters/:id` | Busca un personaje externo por ID. |
| `GET` | `/api/characters/status/:status` | Filtra personajes por estado, por ejemplo `alive`. |
| `GET` | `/api/characters/location/:location` | Filtra personajes por localidad. |
| `GET` | `/api/characters/name/:name` | Busca personajes por nombre. |
| `GET` | `/api/locations` | Lista localidades desde la API oficial. |
| `GET` | `/api/locations/:id` | Busca una localidad externa por ID. |
| `GET` | `/api/locations/name/:name` | Filtra localidades por nombre. |
| `GET` | `/api/locations/dimension/:dimension` | Filtra localidades por dimensión. |
| `GET` | `/api/species/:species` | Filtra personajes por especie. |
| `GET` | `/api/characters/local` | Lista los personajes guardados en memoria. |
| `GET` | `/api/characters/local/:id` | Busca un personaje local por ID. |
| `POST` | `/api/characters/local` | Crea un personaje local. |
| `PUT` | `/api/characters/local/:id` | Reemplaza los datos de un personaje local. |
| `DELETE` | `/api/characters/local/:id` | Elimina un personaje local. |

### Probar una petición con Thunder Client

Thunder Client es una extensión de Visual Studio Code para enviar peticiones
HTTP desde el editor, sin usar la terminal.

1. Abre la sección **Extensions** de Visual Studio Code y busca e instala
   **Thunder Client**, si todavía no está instalado.
2. Abre Thunder Client desde la barra lateral y selecciona **New Request**.
3. Selecciona el método `POST` y escribe esta URL:
   `http://localhost:3000/api/characters/local`
4. Abre la pestaña **Body**, selecciona el formato **JSON** y pega este objeto:

```json
{
  "name": "Rick Sanchez",
  "status": "Alive",
  "species": "Human"
}
```

5. Presiona **Send**. La respuesta debe mostrar el personaje creado y su ID.
6. Para comprobar que quedó guardado, crea otra petición `GET` a
   `http://localhost:3000/api/characters/local` y presiona **Send**.

El ID devuelto al crear el personaje se puede usar en las rutas locales `GET`,
`PUT` y `DELETE`.

## Organización del código

- `index.js`: configura y arranca el servidor Express.
- `routes/`: define las rutas de la API y separa personajes, localidades
  y especies.
- `controller/`: contiene los clientes HTTP y la lógica para consultar la
  API externa.
- `controller/character-memory-repository.js`: almacena y administra los
  personajes locales en memoria.
- `public/`: contiene la página HTML y los recursos estáticos, como el
  logo de UTAP.
