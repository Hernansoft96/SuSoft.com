const express = require("express");
const router = express.Router();

const Order = require("../models/Order");
const Product = require("../models/Product");
const authMiddleware = require("../middleware/authMiddleware");

// ======================================
// REGISTRAR UN PEDIDO Y ACTUALIZAR STOCK
// ======================================

router.post("/", authMiddleware, async (req, res) => {

    // Guardaremos los descuentos para poder revertirlos
    // si ocurre un error antes de guardar el pedido.
    const descuentos = [];

    try {

        const { productos } = req.body;

        if (!Array.isArray(productos) || productos.length === 0) {
            return res.status(400).json({
                mensaje: "El pedido debe contener al menos un producto."
            });
        }

        const productosValidos = productos.every((item) =>
            typeof item.producto === "string" &&
            /^[0-9a-fA-F]{24}$/.test(item.producto) &&
            Number.isInteger(item.cantidad) &&
            item.cantidad > 0
        );

        if (!productosValidos) {
            return res.status(400).json({
                mensaje: "Los productos o cantidades no son válidos."
            });
        }

        // Obtener los productos directamente de MongoDB
        const ids = productos.map((item) => item.producto);

        const productosBD = await Product.find({
            _id: { $in: ids },
            activo: true
        });

        if (productosBD.length !== new Set(ids).size) {
            return res.status(400).json({
                mensaje: "Uno o más productos no existen o están desactivados."
            });
        }

        // Agrupar cantidades de productos repetidos
        const cantidades = {};

        productos.forEach((item) => {
            cantidades[item.producto] =
                (cantidades[item.producto] || 0) + item.cantidad;
        });

        // Construir el detalle usando datos confiables de MongoDB
        const detalle = productosBD.map((productoBD) => ({
            producto: productoBD._id,
            nombre: productoBD.nombre,
            precio: productoBD.precio,
            cantidad: cantidades[productoBD._id.toString()]
        }));

        // Calcular el total desde los precios de la base de datos
        const total = detalle.reduce(
            (suma, item) => suma + item.precio * item.cantidad,
            0
        );

        // Descontar existencias de manera atómica
        for (const item of detalle) {

            const productoActualizado = await Product.findOneAndUpdate(
                {
                    _id: item.producto,
                    activo: true,
                    stock: { $gte: item.cantidad }
                },
                {
                    $inc: { stock: -item.cantidad }
                },
                {
                    returnDocument: "after"
                }
            );


            if (!productoActualizado) {

                const error = new Error(
                    `No hay suficientes existencias de ${item.nombre}.`
                );

                error.status = 400;

                throw error;
            }

            // Registrar el descuento para poder restaurarlo si falla el pedido
            descuentos.push({
                producto: item.producto,
                cantidad: item.cantidad
            });
        }

        // Crear el pedido
        const nuevoPedido = new Order({
            usuario: req.usuario.id,
            productos: detalle,
            total
        });

        await nuevoPedido.save();

        res.status(201).json({
            mensaje: "Pedido registrado correctamente. Inventario actualizado.",
            pedido: nuevoPedido
        });

    } catch (error) {

        console.error("Error al registrar pedido:", error);

        // Restaurar el stock si el pedido no pudo completarse
        for (const descuento of descuentos) {

            try {

                await Product.updateOne(
                    { _id: descuento.producto },
                    {
                        $inc: { stock: descuento.cantidad }
                    }
                );

            } catch (errorRestauracion) {

                console.error(
                    "Error al restaurar existencias:",
                    errorRestauracion
                );

            }
        }

        res.status(error.status || 500).json({
            mensaje: error.status === 400
                ? error.message
                : "No fue posible registrar el pedido."
        });

    }

});

// ======================================
// CONSULTAR MIS PEDIDOS
// ======================================

router.get("/mis-pedidos", authMiddleware, async (req, res) => {

    try {

        const pedidos = await Order.find({
            usuario: req.usuario.id
        }).sort({ createdAt: -1 });

        res.json({
            pedidos
        });

    } catch (error) {

        console.error("Error al consultar pedidos:", error);

        res.status(500).json({
            mensaje: "No fue posible consultar tus pedidos."
        });

    }

});

module.exports = router;