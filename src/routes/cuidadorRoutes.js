const express = require("express");

const router = express.Router();

const cuidadorController = require("../controllers/cuidadorController");
const autenticar = require("../middlewares/autenticar");
const autorizarDono = require("../middlewares/autorizarDono");

// Cadastro continua público.
router.post("/", cuidadorController.criar);

router.get("/", autenticar, cuidadorController.listar);

router.get("/:id", autenticar, cuidadorController.buscarPorId);

router.put("/:id", autenticar, autorizarDono("cuidador"), cuidadorController.atualizar);

router.delete("/:id", autenticar, autorizarDono("cuidador"), cuidadorController.excluir);

module.exports = router;