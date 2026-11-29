const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
    {
        nombre: {
            type: String,
            required: true,
            trim: true
        },

        correo: {
            type: String,
            required: true,
            unique: true,
            lowercase: true,
            trim: true
        },

        password: {
            type: String,
            required: true
        },

        rol: {
            type: String,
            enum: ["usuario", "admin"],
            default: "usuario"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("User", userSchema);
