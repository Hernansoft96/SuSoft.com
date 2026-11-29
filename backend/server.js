const express = require("express");
const cors = require("cors");
require("dotenv").config();

const conectarDB = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");

const app = express();

// Middlewares
app.use(cors({
    origin: [
        "https://hernansoft96.github.io"
    ]
}));
app.use(express.json());
// Rutas de productos
app.use("/api/productos", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/pedidos", orderRoutes);

// Ruta principal
app.get("/", (req, res) => {
    res.json({
        mensaje: "Bienvenido al backend de SuSoft.com",
        estado: "Servidor funcionando correctamente"
    });
});

// Ruta de comprobación
app.get("/api/health", (req, res) => {
    res.json({
        estado: "OK",
        mensaje: "La API de SuSoft.com está funcionando"
    });
});

// Puerto del servidor
const PORT = process.env.PORT || 3000;

// Conectar base de datos e iniciar servidor
const iniciarServidor = async () => {
    await conectarDB();

    app.listen(PORT, () => {
        console.log(`Servidor SuSoft.com funcionando en http://localhost:${PORT}`);
    });
};

iniciarServidor();
