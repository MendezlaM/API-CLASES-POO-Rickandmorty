const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const path = require("node:path");
const router = require("./routes/index.js");

const server = express();

// Morgan muestra cada petición; método y código HTTP usan colores distintos.
server.use(
  morgan((tokens, req, res) => {
    const status = Number(tokens.status(req, res));
    const useColors = process.stdout.isTTY;
    const color = (value, code) =>
      useColors ? `\x1b[${code}m${value}\x1b[0m` : value;
    const statusColor =
      status >= 500 ? 31 : status >= 400 ? 33 : status >= 300 ? 36 : 32;

    return [
      color(tokens.method(req, res), 36),
      tokens.url(req, res),
      color(status || "-", statusColor),
      `${tokens["response-time"](req, res)} ms`,
    ].join(" ");
  }),
);
server.use(cors());
server.use(express.json());

// Publica archivos como el logo bajo rutas como /assets/logo.png.
//el metodo path.join() se utiliza para unir segmentos de ruta de manera segura y compatible con diferentes sistemas operativos. 
// En este caso, se está uniendo el directorio actual (__dirname) con la carpeta "public" para formar la ruta completa hacia los archivos estáticos que se desean servir.
server.use(express.static(path.join(__dirname, "public")));

// La página principal se envía como archivo HTML.
server.get("/", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "html", "index.html"));
});

// Todas las rutas de la API quedan agrupadas bajo /api.
server.use("/api", router);

if (require.main === module) {
  server.listen(3000, () => {
    console.log("Server is running on port 3000");
  });
}

module.exports = server;
