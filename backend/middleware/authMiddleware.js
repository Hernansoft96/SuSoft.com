
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ======================================
// VERIFICAR AUTENTICACIÓN DEL USUARIO
// ======================================

const authMiddleware = async (req, res, next) => {

    try {

        // Obtener el encabezado de autorización
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                mensaje: "Debes iniciar sesión para realizar esta acción."
            });
        }

        // Extraer el token
        const token = authHeader.split(" ")[1];

        // Verificar el token
        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        // Consultar el usuario en MongoDB
        const usuario = await User.findById(decoded.id)
            .select("_id nombre correo rol");

        // Comprobar que el usuario todavía exista
        if (!usuario) {
            return res.status(401).json({
                mensaje: "El usuario ya no existe. Inicia sesión nuevamente."
            });
        }

        // Guardar los datos actualizados del usuario
        req.usuario = {
            id: usuario._id.toString(),
            nombre: usuario.nombre,
            correo: usuario.correo,
            rol: usuario.rol
        };

        // Continuar con la siguiente función
        next();

    } catch (error) {

        return res.status(401).json({
            mensaje: "Sesión inválida o expirada. Inicia sesión nuevamente."
        });

    }

};

module.exports = authMiddleware;
