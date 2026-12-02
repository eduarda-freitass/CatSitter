const express = require("express");

const router = express.Router();

const cuidadorController = require("../controllers/cuidadorController");
const autenticar = require("../middlewares/autenticar");
const autorizarDono = require("../middlewares/autorizarDono");

// Perfis são privados: só o dono consulta, edita e exclui. Cadastro continua público.
router.post("/", cuidadorController.criar);

router.get("/:id", autenticar, autorizarDono("cuidador"), cuidadorController.buscarPorId);

router.put("/:id", autenticar, autorizarDono("cuidador"), cuidadorController.atualizar);

router.delete("/:id", autenticar, autorizarDono("cuidador"), cuidadorController.excluir);

module.exports = router;