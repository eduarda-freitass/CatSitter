// Só deixa passar se o token for do mesmo tipo e do mesmo id da rota (/:id).
const autorizarDono = (tipo) => (req, res, next) => {
    const { id, tipo: tipoDoToken } = req.usuario || {};

    if (tipoDoToken !== tipo || Number(req.params.id) !== Number(id)) {
        return res.status(403).json({
            erro: "Você não tem permissão para acessar este perfil."
        });
    }

    next();
};

module.exports = autorizarDono;