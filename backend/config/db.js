const mongoose = require("mongoose");

const conectarDB = async () => {
    try {
        
        await mongoose.connect(process.env.MONGO_URI);
        console.log("BASE DE DATOS DEL SERVIDOR:", mongoose.connection.name);
        console.log("SERVIDOR MONGODB:", mongoose.connection.host);

        console.log("MongoDB conectado correctamente a SuSoft.com");
    } catch (error) {
        console.error("Error al conectar con MongoDB:", error.message);
        process.exit(1);
    }
};

module.exports = conectarDB;
