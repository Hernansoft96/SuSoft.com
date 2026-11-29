const mongoose = require("mongoose");

const productoSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        descripcion: {
            type: String,
            required: true,
            trim: true
        },

        precio: {
            type: Number,
            required: true,
            min: 0
        },

        categoria: {
            type: String,
            required: true,
            trim: true
        },

        imagen: {
            type: String,
            default: ""
        },

        stock: {
            type: Number,
            required: true,
            default: 0,
            min: 0
        },

        activo: {
            type: Boolean,
            default: true
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("Product", productoSchema,"productos");