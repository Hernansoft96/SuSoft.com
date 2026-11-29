
// ======================================
// CONFIGURACIÓN GENERAL
// ======================================

const API_URL = "https://susoft-backend.onrender.com/api";
const API_AUTH = `${API_URL}/auth`;
const API_PRODUCTOS = `${API_URL}/productos`;
const API_PEDIDOS = `${API_URL}/pedidos`;

let products = [];
let selectedCategory = "Todos";
let cart = [];
let adminProducts = [];

// ======================================
// ELEMENTOS DEL HTML
// ======================================

const productGrid = document.getElementById("product-grid");
const searchInput = document.getElementById("search-input");
const categories = document.getElementById("categories");

const cartCount = document.getElementById("cart-count");
const cartButton = document.getElementById("cart-button");
const cartDialog = document.getElementById("cart-dialog");
const cartItems = document.getElementById("cart-items");
const cartTotal = document.getElementById("cart-total");
const closeCart = document.getElementById("close-cart");
const confirmOrderButton = document.getElementById("confirm-order");

const toast = document.getElementById("toast");

const loginButton = document.getElementById("login-button");
const registerButton = document.getElementById("register-button");

const loginDialog = document.getElementById("login-dialog");
const registerDialog = document.getElementById("register-dialog");

const closeLogin = document.getElementById("close-login");
const closeRegister = document.getElementById("close-register");

const goRegister = document.getElementById("go-register");
const goLogin = document.getElementById("go-login");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const userMenu = document.getElementById("user-menu");
const userMenuButton = document.getElementById("user-menu-button");
const userDropdown = document.getElementById("user-dropdown");
const userName = document.getElementById("user-name");
const logoutButton = document.getElementById("logout-button");
const adminButton = document.getElementById("admin-button");

const profileButton = document.getElementById("profile-button");
const profileDialog = document.getElementById("profile-dialog");
const closeProfile = document.getElementById("close-profile");

const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileDate = document.getElementById("profile-date");

const ordersButton = document.getElementById("orders-button");
const ordersDialog = document.getElementById("orders-dialog");
const closeOrders = document.getElementById("close-orders");
const ordersList = document.getElementById("orders-list");

// Panel de administración
const adminDialog = document.getElementById("admin-dialog");
const closeAdmin = document.getElementById("close-admin");
const adminProductForm = document.getElementById("admin-product-form");
const adminProductsList = document.getElementById("admin-products-list");
const adminFormTitle = document.getElementById("admin-form-title");
const adminSaveButton = document.getElementById("admin-save-button");
const adminCancelEdit = document.getElementById("admin-cancel-edit");
const adminRefreshButton = document.getElementById("admin-refresh-button");

const adminProductId = document.getElementById("admin-product-id");
const adminProductName = document.getElementById("admin-product-name");
const adminProductDescription = document.getElementById("admin-product-description");
const adminProductPrice = document.getElementById("admin-product-price");
const adminProductCategory = document.getElementById("admin-product-category");
const adminProductImage = document.getElementById("admin-product-image");
const adminProductStock = document.getElementById("admin-product-stock");

// ======================================
// FORMATO DE PRECIOS
// ======================================

const formatPrice = (price) =>
    new Intl.NumberFormat("es-CO", {
        style: "currency",
        currency: "COP",
        maximumFractionDigits: 0
    }).format(price);

// ======================================
// PROTECCIÓN DE TEXTO HTML
// ======================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

// ======================================
// MENSAJES TEMPORALES
// ======================================

function showToast(message) {

    toast.textContent = message;
    toast.classList.add("show");

    clearTimeout(showToast.timeout);

    showToast.timeout = setTimeout(() => {
        toast.classList.remove("show");
    }, 2500);
}

// ======================================
// SESIÓN Y PERMISOS
// ======================================

function getCurrentUser() {

    try {
        return JSON.parse(localStorage.getItem("susoft-user")) || null;
    } catch (error) {
        return null;
    }
}

function getToken() {
    return localStorage.getItem("susoft-token");
}

function isAdmin() {
    const usuario = getCurrentUser();

    return Boolean(
        getToken() &&
        usuario &&
        usuario.rol === "admin"
    );
}

function getAuthHeaders() {

    const token = getToken();

    return {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${token}`
    };
}

// ======================================
// CARRITO POR USUARIO
// ======================================

function getCartStorageKey() {

    const usuario = getCurrentUser();

    if (usuario && usuario.id) {
        return `susoft-cart-${usuario.id}`;
    }

    return "susoft-cart-invitado";
}

function loadCart() {

    try {

        const savedCart = localStorage.getItem(getCartStorageKey());

        cart = savedCart ? JSON.parse(savedCart) : [];

        if (!Array.isArray(cart)) {
            cart = [];
        }

    } catch (error) {

        console.error("No se pudo recuperar el carrito:", error);
        cart = [];

    }
}

function saveCart() {

    localStorage.setItem(
        getCartStorageKey(),
        JSON.stringify(cart)
    );
}

loadCart();

// ======================================
// CATÁLOGO DESDE MONGODB
// ======================================

async function loadProducts() {

    try {

        const response = await fetch(API_PRODUCTOS);

        if (!response.ok) {
            throw new Error("No se pudieron cargar los productos.");
        }

        const data = await response.json();

        products = data
            .filter(product => product.activo)
            .map(product => ({
                id: product._id,
                name: product.nombre,
                description: product.descripcion,
                price: product.precio,
                category: product.categoria,
                image: product.imagen,
                stock: product.stock,
                tag: "Disponible"
            }));

        renderProducts();

        console.log("Productos cargados desde MongoDB:", products);

    } catch (error) {

        console.error("Error al cargar productos:", error);

        productGrid.innerHTML = `
            <div class="empty-results">
                <h3>No pudimos cargar los productos.</h3>
                <p>Verifica que el servidor backend esté funcionando.</p>
            </div>
        `;

    }
}

// ======================================
// BUSCADOR Y CATEGORÍAS
// ======================================

function normalizeText(text) {

    return String(text)
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase();
}

function renderProducts() {

    const searchTerm = normalizeText(searchInput.value.trim());

    const filteredProducts = products.filter(product => {

        const matchesCategory =
            selectedCategory === "Todos" ||
            normalizeText(product.category) === normalizeText(selectedCategory);

        const matchesSearch =
            normalizeText(product.name).includes(searchTerm) ||
            normalizeText(product.category).includes(searchTerm) ||
            normalizeText(product.description).includes(searchTerm);

        return matchesCategory && matchesSearch;
    });

    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `
            <div class="empty-results">
                <h3>No encontramos productos 🔎</h3>
                <p>Prueba con otro nombre o selecciona otra categoría.</p>
            </div>
        `;

        return;
    }

    productGrid.innerHTML = filteredProducts.map(product => {

        const agotado = product.stock <= 0;
        const pocasUnidades = product.stock > 0 && product.stock <= 5;

        const estadoStock = agotado
            ? "Agotado"
            : pocasUnidades
                ? `¡Últimas ${product.stock} unidades!`
                : `${product.stock} unidades disponibles`;

        return `
            <article class="product-card">

                <div class="product-art">

                    <span class="product-tag">${escapeHTML(product.tag)}</span>

                    ${
                        product.image
                            ? `<img src="${escapeHTML(product.image)}" alt="${escapeHTML(product.name)}" class="product-image">`
                            : `<span class="product-emoji" aria-hidden="true"></span>`
                    }

                </div>

                <div class="product-info">

                    <span class="product-category">${escapeHTML(product.category)}</span>

                    <h3>${escapeHTML(product.name)}</h3>

                    <p class="product-description">${escapeHTML(product.description)}</p>

                    <p class="product-stock">${estadoStock}</p>

                    <div class="product-bottom">

                        <span class="product-price">
                            ${formatPrice(product.price)}
                        </span>

                        <button
                            type="button"
                            class="add-button"
                            data-add="${escapeHTML(product.id)}"
                            aria-label="Agregar ${escapeHTML(product.name)} al carrito"
                            title="${agotado ? "Producto agotado" : "Agregar al carrito"}"
                            ${agotado ? "disabled" : ""}
                        >+</button>

                    </div>

                </div>

            </article>
        `;

    }).join("");
}

// ======================================
// EVENTOS DE CATEGORÍAS
// ======================================

categories.addEventListener("click", event => {

    const button = event.target.closest("[data-category]");

    if (!button) return;

    selectedCategory = button.dataset.category;

    categories.querySelectorAll(".category").forEach(categoryButton => {
        categoryButton.classList.toggle(
            "active",
            categoryButton === button
        );
    });

    renderProducts();
});

searchInput.addEventListener("input", renderProducts);

// ======================================
// AGREGAR PRODUCTOS AL CARRITO
// ======================================

function addToCart(productId) {

    const product = products.find(
        item => String(item.id) === String(productId)
    );

    if (!product) return;

    if (product.stock <= 0) {
        showToast("Este producto está agotado.");
        return;
    }

    const cartItem = cart.find(
        item => String(item.id) === String(productId)
    );

    const cantidadEnCarrito = cartItem ? cartItem.quantity : 0;

    if (cantidadEnCarrito >= product.stock) {
        showToast("No hay más unidades disponibles.");
        return;
    }

    if (cartItem) {
        cartItem.quantity += 1;
    } else {
        cart.push({
            ...product,
            quantity: 1
        });
    }

    saveCart();
    updateCart();

    showToast(`${product.name} se agregó al carrito 🛒`);
}

productGrid.addEventListener("click", event => {

    const button = event.target.closest("[data-add]");

    if (!button) return;

    addToCart(button.dataset.add);
});

// ======================================
// QUITAR PRODUCTOS DEL CARRITO
// ======================================

function removeFromCart(productId) {

    const cartItem = cart.find(
        item => String(item.id) === String(productId)
    );

    if (!cartItem) return;

    if (cartItem.quantity > 1) {
        cartItem.quantity -= 1;
    } else {
        cart = cart.filter(
            item => String(item.id) !== String(productId)
        );
    }

    saveCart();
    updateCart();

    showToast("Cantidad actualizada correctamente.");
}

cartItems.addEventListener("click", event => {

    const button = event.target.closest("[data-remove]");

    if (!button) return;

    removeFromCart(button.dataset.remove);
});

// ======================================
// ACTUALIZAR CARRITO
// ======================================

function updateCart() {

    const totalItems = cart.reduce(
        (total, item) => total + item.quantity,
        0
    );

    const totalPrice = cart.reduce(
        (total, item) => total + item.price * item.quantity,
        0
    );

    cartCount.textContent = totalItems;
    cartTotal.textContent = formatPrice(totalPrice);

    if (cart.length === 0) {

        cartItems.innerHTML = `
            <div class="empty-results">
                <p>Tu carrito está vacío 🛒</p>
                <small>Explora el catálogo y agrega tus productos favoritos.</small>
            </div>
        `;

        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-row">

            <div class="cart-row-image">
                <img
                    src="${escapeHTML(item.image)}"
                    alt="${escapeHTML(item.name)}"
                    onerror="this.style.display='none'"
                >
            </div>

            <div class="cart-row-info">
                <strong>${escapeHTML(item.name)}</strong>
                <small>
                    ${item.quantity} × ${formatPrice(item.price)}
                </small>
            </div>

            <button
                type="button"
                class="remove-button"
                data-remove="${escapeHTML(item.id)}"
            >
                Quitar
            </button>

        </div>
    `).join("");
}

// ======================================
// ABRIR Y CERRAR CARRITO
// ======================================

cartButton.addEventListener("click", () => {
    cartDialog.showModal();
});

closeCart.addEventListener("click", () => {
    cartDialog.close();
});

cartDialog.addEventListener("click", event => {

    if (event.target === cartDialog) {
        cartDialog.close();
    }

});

// ======================================
// CONFIRMAR PEDIDO
// ======================================

confirmOrderButton.addEventListener("click", async () => {

    if (cart.length === 0) {
        showToast("Tu carrito está vacío.");
        return;
    }

    const token = getToken();

    if (!token) {
        showToast("Debes iniciar sesión para confirmar tu pedido.");
        cartDialog.close();
        loginDialog.showModal();
        return;
    }

    confirmOrderButton.disabled = true;
    confirmOrderButton.textContent = "Procesando...";

    try {

        const response = await fetch(API_PEDIDOS, {

            method: "POST",

            headers: getAuthHeaders(),

            body: JSON.stringify({
                productos: cart.map(item => ({
                    producto: item.id,
                    cantidad: item.quantity
                }))
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.mensaje || "No se pudo confirmar el pedido.");
        }

        cart = [];

        saveCart();
        updateCart();

        cartDialog.close();

        showToast("¡Tu pedido se registró correctamente!");

        console.log("Pedido registrado:", data);

        await loadProducts();

    } catch (error) {

        console.error("Error al confirmar pedido:", error);
        showToast(error.message);

    } finally {

        confirmOrderButton.disabled = false;
        confirmOrderButton.textContent = "Confirmar pedido";

    }

});

// ======================================
// VENTANAS DE AUTENTICACIÓN
// ======================================

loginButton.addEventListener("click", () => {
    loginDialog.showModal();
});

registerButton.addEventListener("click", () => {
    registerDialog.showModal();
});

closeLogin.addEventListener("click", () => {
    loginDialog.close();
});

closeRegister.addEventListener("click", () => {
    registerDialog.close();
});

goRegister.addEventListener("click", () => {
    loginDialog.close();
    registerDialog.showModal();
});

goLogin.addEventListener("click", () => {
    registerDialog.close();
    loginDialog.showModal();
});

loginDialog.addEventListener("click", event => {
    if (event.target === loginDialog) {
        loginDialog.close();
    }
});

registerDialog.addEventListener("click", event => {
    if (event.target === registerDialog) {
        registerDialog.close();
    }
});

// ======================================
// REGISTRO DE USUARIOS
// ======================================

if (registerForm) {

    registerForm.addEventListener("submit", async event => {

        event.preventDefault();

        const nombre = document.getElementById("register-name").value.trim();
        const correo = document.getElementById("register-email").value.trim();
        const password = document.getElementById("register-password").value;
        const confirmPassword = document.getElementById("register-confirm").value;

        if (password !== confirmPassword) {
            showToast("Las contraseñas no coinciden.");
            return;
        }

        try {

            const response = await fetch(`${API_AUTH}/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    nombre,
                    correo,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.mensaje || "No se pudo registrar el usuario.");
            }

            showToast("¡Cuenta creada correctamente!");

            registerForm.reset();
            registerDialog.close();
            loginDialog.showModal();

        } catch (error) {

            console.error("Error en el registro:", error);
            showToast(error.message);

        }

    });

}

// ======================================
// ACTUALIZAR INTERFAZ DEL USUARIO
// ======================================

function updateUserInterface() {

    const usuario = getCurrentUser();
    const token = getToken();

    const sesionActiva = Boolean(
        token && usuario && usuario.nombre
    );

    if (sesionActiva) {

        userMenu.hidden = false;
        loginButton.hidden = true;
        registerButton.hidden = true;

        userName.textContent = usuario.nombre;

        // Solo el administrador ve este acceso
        adminButton.hidden = usuario.rol !== "admin";

    } else {

        userMenu.hidden = true;
        loginButton.hidden = false;
        registerButton.hidden = false;

        userDropdown.hidden = true;
        adminButton.hidden = true;

        userMenuButton.setAttribute("aria-expanded", "false");

    }
}

// ======================================
// MENÚ DEL USUARIO
// ======================================

userMenuButton.addEventListener("click", () => {

    const abierto = !userDropdown.hidden;

    userDropdown.hidden = abierto;

    userMenuButton.setAttribute(
        "aria-expanded",
        String(!abierto)
    );

});

document.addEventListener("click", event => {

    if (!userMenu.contains(event.target)) {

        userDropdown.hidden = true;

        userMenuButton.setAttribute(
            "aria-expanded",
            "false"
        );

    }

});

// ======================================
// MI PERFIL
// ======================================

profileButton.addEventListener("click", () => {

    const usuario = getCurrentUser();

    if (!usuario) {
        showToast("No se encontraron los datos del usuario.");
        return;
    }

    profileName.textContent = usuario.nombre || "No disponible";
    profileEmail.textContent = usuario.correo || "No disponible";

    if (usuario.createdAt) {

        const fecha = new Date(usuario.createdAt);

        profileDate.textContent = isNaN(fecha.getTime())
            ? "No disponible"
            : fecha.toLocaleDateString("es-CO");

    } else {

        profileDate.textContent = "No disponible";

    }

    userDropdown.hidden = true;
    userMenuButton.setAttribute("aria-expanded", "false");

    profileDialog.showModal();

});

closeProfile.addEventListener("click", () => {
    profileDialog.close();
});

profileDialog.addEventListener("click", event => {

    if (event.target === profileDialog) {
        profileDialog.close();
    }

});

// ======================================
// MIS PEDIDOS
// ======================================

ordersButton.addEventListener("click", () => {

    userDropdown.hidden = true;
    userMenuButton.setAttribute("aria-expanded", "false");

    ordersDialog.showModal();

    loadMyOrders();

});

async function loadMyOrders() {

    const token = getToken();

    if (!token) {
        showToast("Debes iniciar sesión para consultar tus pedidos.");
        ordersDialog.close();
        return;
    }

    ordersList.innerHTML = `
        <div class="empty-results">
            <p>Cargando tus pedidos...</p>
        </div>
    `;

    try {

        const response = await fetch(`${API_PEDIDOS}/mis-pedidos`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.mensaje || "No se pudieron cargar tus pedidos.");
        }

        const pedidos = Array.isArray(data)
            ? data
            : data.pedidos;

        if (!Array.isArray(pedidos) || pedidos.length === 0) {

            ordersList.innerHTML = `
                <div class="empty-results">
                    <p>Todavía no tienes pedidos 📦</p>
                    <small>Cuando confirmes una compra, aparecerá aquí.</small>
                </div>
            `;

            return;
        }

        ordersList.innerHTML = pedidos.map(pedido => {

            const fecha = new Date(pedido.createdAt);

            const fechaTexto = isNaN(fecha.getTime())
                ? "Fecha no disponible"
                : fecha.toLocaleDateString("es-CO");

            const productosHTML = pedido.productos.map(item => `
                <div class="order-product">
                    <span>${escapeHTML(item.nombre)}</span>
                    <small>
                        ${item.cantidad} × ${formatPrice(item.precio)}
                    </small>
                </div>
            `).join("");

            return `
                <article class="order-card">

                    <div class="order-header">
                        <strong>Pedido #${escapeHTML(pedido._id.slice(-6))}</strong>
                        <span class="order-status">${escapeHTML(pedido.estado)}</span>
                    </div>

                    <div class="order-date">
                        Fecha: ${fechaTexto}
                    </div>

                    <div class="order-products">
                        ${productosHTML}
                    </div>

                    <div class="order-total">
                        <span>Total del pedido</span>
                        <strong>${formatPrice(pedido.total)}</strong>
                    </div>

                </article>
            `;

        }).join("");

    } catch (error) {

        console.error("Error al consultar pedidos:", error);

        ordersList.innerHTML = `
            <div class="empty-results">
                <p>No pudimos cargar tus pedidos.</p>
                <small>${escapeHTML(error.message)}</small>
            </div>
        `;

    }

}

closeOrders.addEventListener("click", () => {
    ordersDialog.close();
});

ordersDialog.addEventListener("click", event => {

    if (event.target === ordersDialog) {
        ordersDialog.close();
    }

});

// ======================================
// CERRAR SESIÓN
// ======================================

logoutButton.addEventListener("click", () => {

    saveCart();

    localStorage.removeItem("susoft-token");
    localStorage.removeItem("susoft-user");

    if (adminDialog.open) {
        adminDialog.close();
    }

    loadCart();

    updateUserInterface();
    updateCart();

    showToast("Has cerrado sesión correctamente.");

});

// ======================================
// INICIAR SESIÓN
// ======================================

if (loginForm) {

    loginForm.addEventListener("submit", async event => {

        event.preventDefault();

        const correo = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        try {

            const response = await fetch(`${API_AUTH}/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    correo,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.mensaje || "No se pudo iniciar sesión.");
            }

            localStorage.setItem("susoft-token", data.token);

            localStorage.setItem(
                "susoft-user",
                JSON.stringify(data.usuario)
            );

            loadCart();

            updateUserInterface();
            updateCart();

            showToast(`¡Bienvenido, ${data.usuario.nombre}!`);

            loginForm.reset();
            loginDialog.close();

            console.log("Sesión iniciada correctamente.");

        } catch (error) {

            console.error("Error en el inicio de sesión:", error);
            showToast(error.message);

        }

    });

}

// ======================================
// PANEL DE ADMINISTRACIÓN
// ======================================

// Abrir panel
adminButton.addEventListener("click", async () => {

    userDropdown.hidden = true;
    userMenuButton.setAttribute("aria-expanded", "false");

    if (!isAdmin()) {
        showToast("No tienes permisos de administrador.");
        updateUserInterface();
        return;
    }

    adminDialog.showModal();

    resetAdminForm();

    await loadAdminProducts();

});

// Cerrar panel
closeAdmin.addEventListener("click", () => {
    adminDialog.close();
});

adminDialog.addEventListener("click", event => {

    if (event.target === adminDialog) {
        adminDialog.close();
    }

});

// ======================================
// CONSULTAR PRODUCTOS PARA ADMINISTRAR
// ======================================

async function loadAdminProducts() {

    if (!isAdmin()) {
        showToast("No tienes permisos para consultar esta sección.");
        return;
    }

    adminProductsList.innerHTML = `
        <p class="loading">Cargando productos...</p>
    `;

    try {

        const response = await fetch(API_PRODUCTOS, {
            method: "GET"
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.mensaje || "No se pudieron consultar los productos.");
        }

        adminProducts = data;

        renderAdminProducts();

    } catch (error) {

        console.error("Error al consultar productos de administración:", error);

        adminProductsList.innerHTML = `
            <div class="empty-results">
                <p>No se pudieron cargar los productos.</p>
                <small>${escapeHTML(error.message)}</small>
            </div>
        `;

    }

}

// ======================================
// MOSTRAR PRODUCTOS EN ADMINISTRACIÓN
// ======================================


function renderAdminProducts() {

    if (!adminProducts.length) {

        adminProductsList.innerHTML = `
            <div class="empty-results">
                <p>No hay productos registrados.</p>
            </div>
        `;

        return;
    }

    adminProductsList.innerHTML = adminProducts.map(product => {

        const activo = product.activo;

        return `
            <article class="admin-product-card">

                <div class="admin-product-info">

                    <h4>${escapeHTML(product.nombre)}</h4>

                    <p>${escapeHTML(product.categoria)}</p>

                    <p class="admin-product-price">
                        ${formatPrice(product.precio)}
                    </p>

                    <p>Existencias: ${product.stock}</p>

                    <span class="admin-product-status ${activo ? "active" : "inactive"}">
                        ${activo ? "Activo" : "Inactivo"}
                    </span>

                </div>

                <div class="admin-product-actions">

                    <button
                        type="button"
                        class="category"
                        data-edit-product="${escapeHTML(product._id)}"
                    >
                        ✏️ Editar
                    </button>

                    <button
                        type="button"
                        class="category"
                        data-toggle-product="${escapeHTML(product._id)}"
                    >
                        ${activo ? "Desactivar" : "Reactivar"}
                    </button>

                    <button
                        type="button"
                        class="category"
                        data-delete-product="${escapeHTML(product._id)}"
                    >
                        🗑️ Eliminar
                    </button>

                </div>

            </article>
        `;

    }).join("");

}


// ======================================
// EDITAR PRODUCTO
// ======================================


 // ======================================
 // EDITAR, ACTIVAR, DESACTIVAR Y ELIMINAR
 // ======================================

adminProductsList.addEventListener("click", event => {

    const editButton = event.target.closest("[data-edit-product]");
    const toggleButton = event.target.closest("[data-toggle-product]");
    const deleteButton = event.target.closest("[data-delete-product]");

    if (editButton) {

        const product = adminProducts.find(
            item => String(item._id) === String(editButton.dataset.editProduct)
        );

        if (!product) {
            showToast("No se encontró el producto.");
            return;
        }

        adminProductId.value = product._id;
        adminProductName.value = product.nombre;
        adminProductDescription.value = product.descripcion;
        adminProductPrice.value = product.precio;
        adminProductCategory.value = product.categoria;
        adminProductImage.value = product.imagen || "";
        adminProductStock.value = product.stock;

        adminFormTitle.textContent = "Editar producto";
        adminSaveButton.textContent = "Guardar cambios";
        adminCancelEdit.hidden = false;

        adminProductForm.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        return;
    }

    if (toggleButton) {
        toggleProductStatus(toggleButton.dataset.toggleProduct);
        return;
    }

    if (deleteButton) {
        deleteProduct(deleteButton.dataset.deleteProduct);
    }

});

// ======================================
// ELIMINAR PRODUCTO DE FORMA SEGURA
// ======================================

async function deleteProduct(productId) {

    if (!isAdmin()) {
        showToast("No tienes permisos para realizar esta acción.");
        return;
    }

    const product = adminProducts.find(
        item => String(item._id) === String(productId)
    );

    if (!product) {
        showToast("No se encontró el producto.");
        return;
    }

    const confirmacion = window.confirm(
        `¿Estás seguro de eliminar definitivamente "${product.nombre}"? Esta acción no se puede deshacer.`
    );

    if (!confirmacion) return;

    try {

        const response = await fetch(
            `${API_PRODUCTOS}/${productId}`,
            {
                method: "DELETE",
                headers: getAuthHeaders()
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.mensaje || "No se pudo eliminar el producto."
            );
        }

        showToast("Producto eliminado correctamente.");

        if (adminProductId.value === productId) {
            resetAdminForm();
        }

        await loadAdminProducts();
        await loadProducts();

    } catch (error) {

        console.error("Error al eliminar producto:", error);
        showToast(error.message);

    }

}

// ======================================
// LIMPIAR FORMULARIO ADMINISTRADOR
// ======================================

function resetAdminForm() {

    adminProductForm.reset();

    adminProductId.value = "";

    adminFormTitle.textContent = "Registrar producto";
    adminSaveButton.textContent = "Guardar producto";

    adminCancelEdit.hidden = true;

}

adminCancelEdit.addEventListener("click", resetAdminForm);

// ======================================
// CREAR Y ACTUALIZAR PRODUCTOS
// ======================================

adminProductForm.addEventListener("submit", async event => {

    event.preventDefault();

    if (!isAdmin()) {
        showToast("No tienes permisos para realizar esta acción.");
        return;
    }

    const id = adminProductId.value.trim();

    const producto = {
        nombre: adminProductName.value.trim(),
        descripcion: adminProductDescription.value.trim(),
        precio: Number(adminProductPrice.value),
        categoria: adminProductCategory.value,
        imagen: adminProductImage.value.trim(),
        stock: Number(adminProductStock.value)
    };

    if (
        !producto.nombre ||
        !producto.descripcion ||
        !producto.categoria ||
        !Number.isFinite(producto.precio) ||
        producto.precio < 0 ||
        !Number.isInteger(producto.stock) ||
        producto.stock < 0
    ) {
        showToast("Revisa los datos del producto.");
        return;
    }

    adminSaveButton.disabled = true;
    adminSaveButton.textContent = "Guardando...";

    try {

        const esEdicion = Boolean(id);

        const response = await fetch(
            esEdicion ? `${API_PRODUCTOS}/${id}` : API_PRODUCTOS,
            {
                method: esEdicion ? "PUT" : "POST",
                headers: getAuthHeaders(),
                body: JSON.stringify(
                    esEdicion
                        ? producto
                        : { ...producto, activo: true }
                )
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.mensaje || "No se pudo guardar el producto.");
        }

        showToast(
            esEdicion
                ? "Producto actualizado correctamente."
                : "Producto registrado correctamente."
        );

        resetAdminForm();

        await loadAdminProducts();
        await loadProducts();

    } catch (error) {

        console.error("Error al guardar producto:", error);
        showToast(error.message);

    } finally {

        adminSaveButton.disabled = false;

        adminSaveButton.textContent = adminProductId.value
            ? "Guardar cambios"
            : "Guardar producto";

    }

});

// ======================================
// ACTIVAR Y DESACTIVAR PRODUCTOS
// ======================================

async function toggleProductStatus(productId) {

    if (!isAdmin()) {
        showToast("No tienes permisos para realizar esta acción.");
        return;
    }

    const product = adminProducts.find(
        item => String(item._id) === String(productId)
    );

    if (!product) {
        showToast("No se encontró el producto.");
        return;
    }

    const nuevoEstado = !product.activo;

    const confirmacion = window.confirm(
        nuevoEstado
            ? `¿Deseas reactivar el producto "${product.nombre}"?`
            : `¿Deseas desactivar el producto "${product.nombre}"?`
    );

    if (!confirmacion) return;

    try {

        const response = await fetch(`${API_PRODUCTOS}/${productId}`, {

            method: "PUT",

            headers: getAuthHeaders(),

            body: JSON.stringify({
                activo: nuevoEstado
            })

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.mensaje || "No se pudo actualizar el estado.");
        }

        showToast(
            nuevoEstado
                ? "Producto reactivado correctamente."
                : "Producto desactivado correctamente."
        );

        await loadAdminProducts();
        await loadProducts();

    } catch (error) {

        console.error("Error al cambiar estado del producto:", error);
        showToast(error.message);

    }

}

// ======================================
// ACTUALIZAR LISTADO ADMINISTRATIVO
// ======================================

adminRefreshButton.addEventListener("click", async () => {

    await loadAdminProducts();

    showToast("Listado actualizado.");

});

// ======================================
// RESTAURAR SESIÓN AL CARGAR LA PÁGINA
// ======================================

updateUserInterface();

// ======================================
// INICIAR APLICACIÓN
// ======================================

updateCart();
loadProducts();

console.log("SuSoft.com se ha iniciado correctamente.");
