
const mongoose = require("mongoose");
const Product = require("../models/Product");
const Order = require("../models/Order");

// ======================================
// OBTENER TODOS LOS PRODUCTOS
// ======================================

const obtenerProductos = async (req, res) => {
    try {
        const productos = await Product.find();

        res.json(productos);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al obtener los productos",
            error: error.message
        });
    }
};

// ======================================
// OBTENER UN PRODUCTO POR ID
// ======================================

const obtenerProducto = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                mensaje: "Identificador de producto no válido"
            });
        }

        const producto = await Product.findById(req.params.id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.json(producto);
    } catch (error) {
        res.status(500).json({
            mensaje: "Error al consultar el producto",
            error: error.message
        });
    }
};

// ======================================
// REGISTRAR UN PRODUCTO
// ======================================

const crearProducto = async (req, res) => {
    try {
        const nuevoProducto = new Product(req.body);

        const productoGuardado = await nuevoProducto.save();

        res.status(201).json({
            mensaje: "Producto registrado correctamente",
            producto: productoGuardado
        });
    } catch (error) {
        res.status(400).json({
            mensaje: "Error al registrar el producto",
            error: error.message
        });
    }
};

// ======================================
// ACTUALIZAR UN PRODUCTO
// ======================================

const actualizarProducto = async (req, res) => {
    try {
        if (!mongoose.isValidObjectId(req.params.id)) {
            return res.status(400).json({
                mensaje: "Identificador de producto no válido"
            });
        }

        const producto = await Product.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.json({
            mensaje: "Producto actualizado correctamente",
            producto
        });
    } catch (error) {
        res.status(400).json({
            mensaje: "Error al actualizar el producto",
            error: error.message
        });
    }
};

// ======================================
// ELIMINAR UN PRODUCTO DE FORMA SEGURA
// ======================================

const eliminarProducto = async (req, res) => {
    try {
        const { id } = req.params;

        // Validar identificador
        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                mensaje: "Identificador de producto no válido"
            });
        }

        // Buscar si el producto aparece en algún pedido
        const pedidoExistente = await Order.findOne({
            "productos.producto": id
        });

        if (pedidoExistente) {
            return res.status(409).json({
                mensaje: "No se puede eliminar este producto porque aparece en el historial de pedidos. Puedes desactivarlo."
            });
        }

        // Eliminar producto sin pedidos asociados
        const producto = await Product.findByIdAndDelete(id);

        if (!producto) {
            return res.status(404).json({
                mensaje: "Producto no encontrado"
            });
        }

        res.json({
            mensaje: "Producto eliminado correctamente"
        });

    } catch (error) {
        res.status(500).json({
            mensaje: "Error al eliminar el producto",
            error: error.message
        });
    }
};

// ======================================
// EXPORTAR FUNCIONES
// ======================================

module.exports = {
    obtenerProductos,
    obtenerProducto,
    crearProducto,
    actualizarProducto,
    eliminarProducto
};
