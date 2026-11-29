
const express = require("express");
const router = express.Router();

const {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
} = require("../controllers/productController");

const authMiddleware = require("../middleware/authMiddleware");
const adminMiddleware = require("../middleware/adminMiddleware");

// ======================================
// CONSULTAS PÚBLICAS
// ======================================

// Consultar todos los productos
router.get("/", obtenerProductos);

// Consultar un producto por ID
router.get("/:id", obtenerProducto);

// ======================================
// OPERACIONES EXCLUSIVAS DEL ADMINISTRADOR
// ======================================

// Registrar un producto
router.post("/", authMiddleware, adminMiddleware, crearProducto);

// Actualizar un producto
router.put("/:id", authMiddleware, adminMiddleware, actualizarProducto);

// Eliminar un producto
router.delete("/:id", authMiddleware, adminMiddleware, eliminarProducto);

module.exports = router;
