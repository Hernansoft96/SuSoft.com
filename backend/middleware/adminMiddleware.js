const adminMiddleware = (req, res, next) => {

    if (!req.usuario || req.usuario.rol !== "admin") {
        return res.status(403).json({
            mensaje: "No tienes permisos para realizar esta acción."
        });
    }

    next();
};

module.exports = adminMiddleware;
