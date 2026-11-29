# SuSoft.com

**Tienda virtual de accesorios, componentes y servicios tecnológicos.**

SuSoft.com es un proyecto de emprendimiento tecnológico desarrollado como parte de la práctica académica del programa de Ingeniería de Software. Su propósito es ofrecer una plataforma web para consultar productos tecnológicos, gestionar un carrito de compras, registrar pedidos demostrativos y administrar el catálogo de productos.

## 🌐 Sitio web y repositorio

- **Tienda publicada:** https://hernansoft96.github.io/SuSoft.com/
- **Repositorio:** https://github.com/Hernansoft96/SuSoft.com
- **API publicada:** https://susoft-backend.onrender.com
- **Estado de la API:** https://susoft-backend.onrender.com/api/health
- **Catálogo de productos:** https://susoft-backend.onrender.com/api/productos

## 🎯 Objetivo del proyecto

Desarrollar una plataforma de comercio electrónico que permita gestionar productos tecnológicos y ofrecer a los usuarios una experiencia sencilla para consultar el catálogo, crear una cuenta, iniciar sesión, administrar un carrito y registrar pedidos demostrativos.

## ✨ Funcionalidades principales

### Usuarios
- Registro de usuarios.
- Inicio y cierre de sesión.
- Autenticación mediante tokens JWT.
- Consulta y actualización de la información del perfil, según las opciones disponibles en la interfaz.
- Consulta del historial de pedidos.

### Catálogo de productos
- Visualización de productos disponibles.
- Consulta de precios, descripciones y disponibilidad.
- Clasificación por categorías.
- Búsqueda de productos.
- Administración del catálogo mediante funciones restringidas al administrador.

### Carrito y pedidos
- Incorporación de productos al carrito.
- Modificación de cantidades y eliminación de productos.
- Confirmación de pedidos demostrativos.
- Registro de pedidos en la base de datos.
- Actualización del inventario al confirmar un pedido.
- Consulta del historial de compras.

### Administración
- Panel administrativo.
- Creación de productos.
- Actualización de productos.
- Eliminación o desactivación de productos, según la operación disponible.
- Control de acceso mediante autenticación y rol de administrador.

## 🏗️ Arquitectura

El proyecto utiliza una arquitectura cliente-servidor. El frontend presenta la interfaz y consume los servicios expuestos por el backend mediante solicitudes HTTP. El backend procesa las operaciones, aplica las validaciones correspondientes y se comunica con MongoDB Atlas para almacenar y consultar la información.

| Componente | Tecnología | Función |
|---|---|---|
| Frontend | HTML5, CSS3 y JavaScript | Interfaz e interacción con el usuario |
| Backend | Node.js y Express | Lógica del servidor y servicios API |
| Base de datos | MongoDB Atlas | Almacenamiento de usuarios, productos y pedidos |
| ODM | Mongoose | Modelado y acceso a los documentos de MongoDB |
| Autenticación | JSON Web Token (JWT) | Gestión de sesiones mediante tokens |
| Protección de contraseñas | bcryptjs | Hash de contraseñas |
| Publicación del frontend | GitHub Pages | Alojamiento del sitio web estático |
| Publicación del backend | Render | Alojamiento del servidor y la API |
| Control de versiones | Git y GitHub | Seguimiento y publicación del código |

## 🛠️ Tecnologías y dependencias

- HTML5
- CSS3
- JavaScript
- Node.js
- Express
- MongoDB Atlas
- Mongoose
- JSON Web Tokens (`jsonwebtoken`)
- `bcryptjs`
- `cors`
- `dotenv`
- `nodemon` (desarrollo)
- Git y GitHub
- GitHub Pages
- Render

## 📁 Estructura del proyecto

```text
SuSoft.com/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── .env.example
│   ├── .gitignore
│   ├── package.json
│   ├── package-lock.json
│   └── server.js
│
├── docs/
│   ├── img/
│   ├── index.html
│   ├── script.js
│   └── styles.css
│
├── frontend/
│   ├── img/
│   ├── index.html
│   ├── script.js
│   └── styles.css
│
├── .gitignore
└── README.md
```

### Descripción de directorios

- **`backend/config/`:** configuración y conexión con la base de datos.
- **`backend/controllers/`:** lógica de autenticación, productos y pedidos.
- **`backend/middleware/`:** validación de autenticación y autorización.
- **`backend/models/`:** esquemas de usuarios, productos y pedidos.
- **`backend/routes/`:** definición de las rutas de la API.
- **`frontend/`:** archivos de desarrollo de la interfaz web.
- **`docs/`:** versión del frontend utilizada para publicar el sitio mediante GitHub Pages.

## ⚙️ Instalación y ejecución local

### Requisitos previos

Para ejecutar el backend se necesita:

- Node.js y npm.
- Git.
- Una base de datos MongoDB accesible desde la máquina donde se ejecutará el servidor.
- Las variables de entorno necesarias para la conexión a la base de datos y la firma de tokens.

### 1. Clonar el repositorio

```bash
git clone https://github.com/Hernansoft96/SuSoft.com.git
```

### 2. Ingresar al directorio del backend

```bash
cd SuSoft.com/backend
```

### 3. Instalar las dependencias

```bash
npm install
```

En Windows PowerShell, si la política de ejecución impide utilizar `npm`, se puede ejecutar el comando equivalente con `npm.cmd`:

```powershell
npm.cmd install
```

### 4. Configurar las variables de entorno

Crear un archivo llamado `.env` dentro de la carpeta `backend`, tomando como referencia `backend/.env.example`.

El archivo debe contener las variables siguientes, con valores propios:

```env
PORT=3000
MONGO_URI=tu_uri_de_conexion_a_mongodb
JWT_SECRET=una_clave_secreta_larga_y_aleatoria
```

- `PORT`: puerto local en el que se ejecutará el servidor.
- `MONGO_URI`: cadena de conexión de la base de datos MongoDB.
- `JWT_SECRET`: clave privada utilizada para firmar y verificar los tokens JWT.

**Seguridad:** no compartir ni publicar el archivo `.env`, la cadena de conexión, las contraseñas ni la clave JWT. El repositorio incluye `.gitignore` para excluir los archivos de entorno.

### 5. Iniciar el servidor

Modo desarrollo, con reinicio automático mediante Nodemon:

```bash
npm run dev
```

En Windows PowerShell:

```powershell
npm.cmd run dev
```

Modo de ejecución normal:

```bash
npm start
```

En Windows PowerShell:

```powershell
npm.cmd start
```

Si la configuración es correcta, el servidor mostrará mensajes de inicio y conexión con MongoDB. Con el puerto local configurado en `3000`, la API estará disponible en `http://localhost:3000`.

### 6. Verificar la API

Abrir estas direcciones en el navegador:

- Estado del servidor: http://localhost:3000/api/health
- Catálogo de productos: http://localhost:3000/api/productos

La ruta de estado debe informar que la API está funcionando. La ruta de productos debe devolver los productos registrados y activos según la lógica del backend.

### Ejecución del frontend

El frontend de producción está publicado mediante GitHub Pages en:

https://hernansoft96.github.io/SuSoft.com/

Para desarrollar localmente, se pueden abrir los archivos de `frontend/` con un servidor estático de desarrollo. El backend debe permitir el origen local utilizado por ese servidor en su configuración CORS. En producción, el backend está configurado para aceptar solicitudes desde el dominio público de GitHub Pages.

## 🔌 API del backend

La API está organizada por recursos y se encuentra bajo el prefijo `/api`.

| Recurso | Ruta base | Propósito |
|---|---|---|
| Estado | `/api/health` | Comprobar el estado del servidor |
| Productos | `/api/productos` | Consultar y administrar el catálogo |
| Autenticación | `/api/auth` | Registro e inicio de sesión |
| Pedidos | `/api/pedidos` | Registrar y consultar pedidos |

Las operaciones de consulta pública del catálogo no requieren iniciar sesión. Las operaciones protegidas requieren autenticación mediante un token JWT. Las operaciones administrativas también requieren que la cuenta tenga el rol correspondiente.

Para conocer los métodos, parámetros y validaciones exactos de cada operación, se deben consultar los archivos de rutas y controladores del directorio `backend/`.

## 🗄️ Base de datos

SuSoft.com utiliza MongoDB Atlas como servicio de base de datos. La aplicación trabaja con colecciones para almacenar la información principal del sistema:

- **`users`:** información de las cuentas de usuario, incluyendo datos de autenticación y rol.
- **`productos`:** catálogo, precios, categorías, imágenes, disponibilidad e inventario.
- **`orders`:** pedidos registrados, usuario asociado, productos, cantidades, total y estado.

Mongoose se utiliza para definir los modelos y realizar las operaciones sobre la base de datos. Las contraseñas se almacenan mediante hash con bcryptjs; no se deben guardar ni mostrar como texto plano.

## 🔐 Seguridad y control de acceso

El backend implementa mecanismos de seguridad para proteger las operaciones:

- Autenticación mediante tokens JWT.
- Verificación del token en las rutas protegidas.
- Consulta del usuario en la base de datos para validar su existencia y rol.
- Contraseñas protegidas mediante hash con bcryptjs.
- Separación de permisos entre usuarios y administradores.
- Restricción de las operaciones de administración del catálogo al rol administrador.
- Variables sensibles almacenadas en el archivo `.env`, excluido del repositorio.

Estas medidas forman parte de la implementación académica del proyecto y no sustituyen una auditoría de seguridad ni una evaluación de preparación para un comercio electrónico de producción.

## 🚀 Despliegue

El proyecto se publica mediante servicios separados:

### Frontend — GitHub Pages

El sitio web se publica desde la carpeta `docs/` del repositorio mediante GitHub Pages.

URL: https://hernansoft96.github.io/SuSoft.com/

### Backend — Render

El servidor Node.js y Express se encuentra desplegado en Render.

URL base: https://susoft-backend.onrender.com

El servicio utiliza variables de entorno configuradas en la plataforma para conectarse a MongoDB Atlas y firmar los tokens de autenticación.

### Base de datos — MongoDB Atlas

MongoDB Atlas aloja la base de datos utilizada por el backend. La conexión se realiza mediante la variable `MONGO_URI`, configurada de forma privada en el entorno de ejecución.

**Nota sobre el plan gratuito:** el servicio de backend puede tardar unos momentos en responder después de un periodo de inactividad, debido a las condiciones del alojamiento gratuito.

## 🧪 Pruebas funcionales realizadas

Durante la validación del proyecto se comprobaron los siguientes flujos en el sitio publicado:

- Consulta y visualización del catálogo de productos.
- Registro de una cuenta.
- Inicio y cierre de sesión.
- Consulta del perfil y del historial de pedidos.
- Administración del carrito.
- Confirmación de un pedido demostrativo.
- Registro del pedido y actualización del inventario.
- Acceso al panel administrativo con una cuenta autorizada.
- Restricción de las funciones administrativas para una cuenta sin el rol correspondiente.
- Comunicación entre el frontend publicado, el backend desplegado y MongoDB Atlas.

Las evidencias de estas pruebas pueden incorporarse como capturas de pantalla en el informe académico del proyecto.

## 📌 Alcance y limitaciones

SuSoft.com implementa un flujo de compra demostrativo. Permite registrar pedidos y actualizar el inventario, pero **no procesa pagos electrónicos reales** ni se conecta con una pasarela bancaria.

El proyecto se desarrolló con fines académicos como producto de emprendimiento tecnológico. Su publicación permite demostrar el funcionamiento integrado del frontend, backend y base de datos.

## 👨‍💻 Autor

**Hernan Loaiza**

Proyecto académico del programa de Ingeniería de Software.

---

**SuSoft.com — Tecnología al alcance de todos.**
