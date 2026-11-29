const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

// ======================================
// REGISTRAR USUARIO
// ======================================

const register = async (req, res) => {

    try {

        const { nombre, correo, password } = req.body;

        // Validar campos
        if (!nombre || !correo || !password) {
            return res.status(400).json({
                mensaje: "Todos los campos son obligatorios."
            });
        }

        // Validar longitud de contraseña
        if (password.length < 8) {
            return res.status(400).json({
                mensaje: "La contraseña debe tener al menos 8 caracteres."
            });
        }

        // Comprobar si el correo ya existe
        const usuarioExistente = await User.findOne({
            correo: correo.trim().toLowerCase()
        });

        if (usuarioExistente) {
            return res.status(409).json({
                mensaje: "Este correo ya está registrado."
            });
        }

        // Encriptar contraseña
        const passwordHash = await bcrypt.hash(password, 12);

        // Crear usuario
        const nuevoUsuario = await User.create({
            nombre: nombre.trim(),
            correo: correo.trim().toLowerCase(),
            password: passwordHash
        });

        res.status(201).json({
    mensaje: "Usuario registrado correctamente.",
    usuario: {
        id: nuevoUsuario._id,
        nombre: nuevoUsuario.nombre,
        correo: nuevoUsuario.correo,
        createdAt: nuevoUsuario.createdAt
    }
    });

    } catch (error) {

        console.error("Error en el registro:", error);

        res.status(500).json({
            mensaje: "Error al registrar el usuario."
        });

    }

};


// ======================================
// INICIAR SESIÓN
// ======================================

const login = async (req, res) => {

    try {

        const { correo, password } = req.body;

        if (!correo || !password) {
            return res.status(400).json({
                mensaje: "Correo y contraseña son obligatorios."
            });
        }

        // Buscar usuario
        const usuario = await User.findOne({
            correo: correo.trim().toLowerCase()
        });

        if (!usuario) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos."
            });
        }

        // Verificar contraseña
        const passwordValida = await bcrypt.compare(
            password,
            usuario.password
        );

        if (!passwordValida) {
            return res.status(401).json({
                mensaje: "Correo o contraseña incorrectos."
            });
        }

        // Generar token
        const token = jwt.sign(
            {
                id: usuario._id,
                correo: usuario.correo,
                rol: usuario.rol
            },
            process.env.JWT_SECRET,
            {
                expiresIn: "2h"
            }
        );

   
        res.json({
        mensaje: "Inicio de sesión exitoso.",
        token,
        usuario: {
        id: usuario._id,
        nombre: usuario.nombre,
        correo: usuario.correo,
        rol: usuario.rol,
        createdAt: usuario.createdAt
        }
    });


    } catch (error) {

        console.error("Error en el inicio de sesión:", error);

        res.status(500).json({
            mensaje: "Error al iniciar sesión."
        });

    }

};


module.exports = {
    register,
    login
};