const mongoose = require("mongoose");

// ======================================
// MODELO DE PEDIDOS DE SUSOFT.COM
// ======================================

const orderSchema = new mongoose.Schema(
    {
        usuario: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        productos: [
            {
                producto: {
                    type: mongoose.Schema.Types.ObjectId,
                    ref: "Product",
                    required: true
                },

                nombre: {
                    type: String,
                    required: true
                },

                precio: {
                    type: Number,
                    required: true
                },

                cantidad: {
                    type: Number,
                    required: true,
                    min: 1
                }
            }
        ],

        total: {
            type: Number,
            required: true,
            min: 0
        },

        estado: {
            type: String,
            enum: ["Pendiente", "Confirmado", "Cancelado"],
            default: "Confirmado"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Order", orderSchema);
