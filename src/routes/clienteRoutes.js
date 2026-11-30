const express = require("express");

const router = express.Router();

const clienteController = require("../controllers/clienteController");
const autenticar = require("../middlewares/autenticar");
const autorizarDono = require("../middlewares/autorizarDono");

// Cadastro continua público, senão ninguém consegue criar conta.
router.post("/", clienteController.criar);

router.get("/", autenticar, clienteController.listar);

router.get("/:id", autenticar, clienteController.buscarPorId);

router.put("/:id", autenticar, autorizarDono("cliente"), clienteController.atualizar);

router.delete("/:id", autenticar, autorizarDono("cliente"), clienteController.excluir);

module.exports = router;