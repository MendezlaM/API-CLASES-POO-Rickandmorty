const express = require("express");
const morgan = require("morgan");
const cors = require("cors");
const router = require("./routes/index.js");

const server = express();

server.use(morgan("dev"));
server.use(cors());
server.use(express.json());

// Conecta el router principal con la raíz del servidor.
// Así, el router decide qué hacer con "/", "/characters", etc.
server.use("/", router);

if (require.main === module) {
  server.listen(3000, () => {
    console.log("Server is running on port 3000");
  });
}

module.exports = server;
