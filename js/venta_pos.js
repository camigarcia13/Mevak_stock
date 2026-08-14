let carrito = [];
let productosPOS = [];
let idCategoriaActual = null;
document.addEventListener("DOMContentLoaded", function () {

    
    // =========================
    // CARGAR PRODUCTOS
    // =========================

    fetch("php/obtener_productos_pos.php")
        .then(response => response.json())
        .then(data => {

            console.log("RESPUESTA DEL POS:", data);

            if (!data.success) {
                throw new Error(data.error);
            }

            productosPOS = data.productos;
        
            filtrarProductos();

            renderizarProductos(productosPOS);

        })
        .catch(error => {
            console.error("Error al cargar productos:", error);
        });

        document.getElementById("btnFinalizar")
    .addEventListener("click", finalizarVenta);

        const modalVariaciones =
    document.getElementById("modalVariaciones");

const cerrarModalVariaciones =
    document.getElementById("cerrarModalVariaciones");


cerrarModalVariaciones.addEventListener(
    "click",
    () => {

        modalVariaciones.style.display = "none";

    }
);

document.querySelectorAll(".categoria").forEach(boton => {

    boton.addEventListener("click", function () {

        categoriaActual = this.dataset.categoria;

        console.log("Categoría seleccionada:", categoriaActual);

        document.querySelectorAll(".categoria").forEach(btn => {
            btn.classList.remove("activa");
        });

        this.classList.add("activa");

        filtrarProductos();

    });

});

document
    .querySelector(".btn-vaciar")
    .addEventListener("click", vaciarCarrito);

    cargarCategoriasPOS();
});

    // =========================
    // RENDERIZAR PRODUCTOS
    // =========================

function renderizarProductos(productos) {

        const contenedor = document.getElementById("productosGrid");

        contenedor.innerHTML = "";

        productos.forEach(producto => {

            const tarjeta = document.createElement("div");

            tarjeta.classList.add("producto-card");

            const imagen = producto.imagen
                ? `/mevak_stock/uploads/${producto.imagen}`
                : "";

            tarjeta.innerHTML = `
                <div class="producto-imagen">
                    ${
                        imagen
                            ? `<img 
                                src="${imagen}" 
                                alt="${producto.nombre_producto}"
                              >`
                            : `<span>Sin imagen</span>`
                    }
                </div>

                <div class="producto-info">

                    <h3>${producto.nombre_producto}</h3>

                    <p>${producto.material ?? ""}</p>

                    <button 
                        class="btn-agregar"
                        type="button"
                    >
                        + Agregar
                    </button>

                </div>
            `;

            contenedor.appendChild(tarjeta);


            // =========================
            // BOTÓN AGREGAR
            // =========================

            tarjeta
                .querySelector(".btn-agregar")
                .addEventListener("click", () => {

                    abrirVariaciones(producto);

                });

        });
    }


    // =========================
    // SELECCIONAR PRODUCTO
    // =========================

function abrirVariaciones(producto) {

    const modal = document.getElementById("modalVariaciones");

    const nombre = document.getElementById("modalProductoNombre");
    const material = document.getElementById("modalProductoMaterial");
    const imagen = document.getElementById("modalProductoImagen");
    const variacionesGrid = document.getElementById("variacionesGrid");


    // =========================
    // INFORMACIÓN DEL PRODUCTO
    // =========================

    nombre.textContent = producto.nombre_producto;

    material.textContent = producto.material ?? "";


    if (producto.imagen) {

        imagen.innerHTML = `
            <img
                src="/mevak_stock/uploads/${producto.imagen}"
                alt="${producto.nombre_producto}"
            >
        `;

    } else {

        imagen.innerHTML = `
            <span>Sin imagen</span>
        `;
    }


    // =========================
    // LIMPIAR VARIACIONES
    // =========================

    variacionesGrid.innerHTML = `
        <p>Cargando variaciones...</p>
    `;


    // =========================
    // ABRIR MODAL
    // =========================

    modal.style.display = "flex";


    // =========================
    // OBTENER VARIACIONES
    // =========================

    fetch(`php/obtener_variaciones.php?id_producto=${producto.id_producto}`)

        .then(response => response.json())

        .then(variaciones => {

            variacionesGrid.innerHTML = "";


            if (variaciones.length === 0) {

                variacionesGrid.innerHTML = `
                    <p>
                        No hay variaciones disponibles.
                    </p>
                `;

                return;
            }


            variaciones.forEach(variacion => {

                const tarjeta = document.createElement("div");

                tarjeta.classList.add("variacion-card");


                const sinStock =
                    Number(variacion.stock_actual) <= 0;


                if (sinStock) {
                    tarjeta.classList.add("sin-stock");
                }


                tarjeta.innerHTML = `

                    <div class="variacion-medida">
                        Medida: ${variacion.medida ?? "-"}
                    </div>

                    <div class="variacion-color">
                        Color: ${variacion.color ?? "-"}
                    </div>

                    <div class="variacion-precio">
                        $${Number(
                            variacion.precio_venta
                        ).toFixed(2)}
                    </div>

                    <div class="variacion-stock">

                        ${
                            sinStock
                                ? "Sin stock"
                                : `Stock: ${variacion.stock_actual}`
                        }

                    </div>

                `;


                // =========================
                // SELECCIONAR VARIACIÓN
                // =========================

                if (!sinStock) {

    tarjeta.addEventListener(
        "click",
        () => {

            agregarAlCarrito(
                producto,
                variacion
            );

        }
    );

}


                variacionesGrid.appendChild(tarjeta);

            });

        })

        .catch(error => {

            console.error(
                "Error al obtener variaciones:",
                error
            );

            variacionesGrid.innerHTML = `
                <p>
                    Error al cargar las variaciones.
                </p>
            `;

        });
}

function agregarAlCarrito(producto, variacion) {

    const idDetalle = Number(variacion.id_detalle);

    // Buscar si la variación ya está en el carrito
    const productoExistente = carrito.find(
        item => Number(item.id_detalle) === idDetalle
    );


    if (productoExistente) {

        // Verificar stock antes de aumentar
        if (
            productoExistente.cantidad >=
            Number(variacion.stock_actual)
        ) {

            alert("No hay más stock disponible.");

            return;
        }

        productoExistente.cantidad++;

    } else {

        carrito.push({

            id_detalle: idDetalle,

            id_producto: Number(producto.id_producto),

            nombre_producto:
                producto.nombre_producto,

            material:
                producto.material,

            color:
                variacion.color,

            medida:
                variacion.medida,

            precio_venta:
                Number(variacion.precio_venta),

            stock_actual:
                Number(variacion.stock_actual),

            cantidad: 1,

            imagen:
                producto.imagen

        });

    }


    // Cerrar modal
    document.getElementById(
        "modalVariaciones"
    ).style.display = "none";


    // Actualizar carrito
    renderizarCarrito();

}

function renderizarCarrito() {

    const contenedor =
        document.getElementById("carritoItems");

    const cantidadItems =
        document.getElementById("cantidadItems");

    const subtotalElemento =
        document.getElementById("subtotal");

    const totalElemento =
        document.getElementById("totalVenta");


    // Limpiar carrito
    contenedor.innerHTML = "";


    // Carrito vacío
    if (carrito.length === 0) {

        contenedor.innerHTML = `

            <div class="carrito-vacio">

                <div class="carrito-icono">
                    🛒
                </div>

                <strong>
                    No hay productos
                </strong>

                <span>
                    Seleccioná un producto
                    para comenzar la venta
                </span>

            </div>

        `;

        cantidadItems.textContent =
            "0 productos";

        subtotalElemento.textContent =
            "$0,00";

        totalElemento.textContent =
            "$0,00";

        return;
    }


    let subtotal = 0;
    let unidades = 0;


    carrito.forEach(item => {

        const subtotalItem =
            item.precio_venta *
            item.cantidad;

        subtotal += subtotalItem;

        unidades += item.cantidad;


        const elemento =
            document.createElement("div");

        elemento.classList.add(
            "carrito-item"
        );


        const imagen = item.imagen
            ? `
                <img
                    src="/mevak_stock/uploads/${item.imagen}"
                    alt="${item.nombre_producto}"
                >
              `
            : `
                <div class="carrito-sin-imagen">
                    —
                </div>
              `;


        elemento.innerHTML = `

            <div class="carrito-item-imagen">
                ${imagen}
            </div>

            <div class="carrito-item-info">

                <strong>
                    ${item.nombre_producto}
                </strong>

                <span>
                    ${item.color}
                    ·
                    ${item.medida ?? "-"}
                </span>

                <small>
                    $${item.precio_venta.toFixed(2)}
                    c/u
                </small>

            </div>

            <div class="carrito-item-controles">

                <button
                    class="btn-cantidad btn-restar"
                    type="button"
                >
                    −
                </button>

                <span class="cantidad">
                    ${item.cantidad}
                </span>

                <button
                    class="btn-cantidad btn-sumar"
                    type="button"
                >
                    +
                </button>

            </div>

            <div class="carrito-item-subtotal">

                $${subtotalItem.toFixed(2)}
                <button
        <button
    class="btn-eliminar-item"
    type="button"
    title="Eliminar producto"
    aria-label="Eliminar producto"
>
    <i class="fa-solid fa-trash-can"></i>
</button>

            </div>

        `;


        contenedor.appendChild(elemento);


        // =========================
        // RESTAR
        // =========================

        elemento
            .querySelector(".btn-restar")
            .addEventListener(
                "click",
                () => {

                    disminuirCantidad(
                        item.id_detalle
                    );

                }
            );


        // =========================
        // SUMAR
        // =========================

        elemento
            .querySelector(".btn-sumar")
            .addEventListener(
                "click",
                () => {

                    aumentarCantidad(
                        item.id_detalle
                    );

                }
            );
        // Eliminar una fila 
            elemento
    .querySelector(".btn-eliminar-item")
    .addEventListener("click", () => {

        eliminarDelCarrito(
            item.id_detalle
        );

    });

    });


    // =========================
    // ACTUALIZAR RESUMEN
    // =========================

    cantidadItems.textContent =
        `${unidades} ${
            unidades === 1
                ? "producto"
                : "productos"
        }`;


    subtotalElemento.textContent =
        `$${subtotal.toFixed(2)}`;


    totalElemento.textContent =
        `$${subtotal.toFixed(2)}`;
}

function aumentarCantidad(idDetalle) {

    const item = carrito.find(
        producto =>
            Number(producto.id_detalle) ===
            Number(idDetalle)
    );


    if (!item) return;


    if (item.cantidad >= item.stock_actual) {

        alert("No hay más stock disponible.");

        return;
    }


    item.cantidad++;


    renderizarCarrito();
}

function disminuirCantidad(idDetalle) {

    const indice = carrito.findIndex(
        producto =>
            Number(producto.id_detalle) ===
            Number(idDetalle)
    );


    if (indice === -1) return;


    const item = carrito[indice];


    if (item.cantidad > 1) {

        item.cantidad--;

    } else {

        carrito.splice(indice, 1);

    }


    renderizarCarrito();
}

function vaciarCarrito() {

    if (carrito.length === 0) {
        return;
    }

    const confirmar = confirm(
        "¿Deseás vaciar la venta actual?"
    );

    if (!confirmar) {
        return;
    }

    carrito = [];

    renderizarCarrito();
}

function eliminarDelCarrito(idDetalle) {

    carrito = carrito.filter(
        item =>
            Number(item.id_detalle) !==
            Number(idDetalle)
    );

    renderizarCarrito();
}

function cargarCategoriasPOS() {

    const contenedor = document.getElementById("categorias");

    fetch("php/obtener_categorias.php")
        .then(response => response.json())
        .then(categorias => {

            contenedor.innerHTML = "";

            // =========================
            // BOTÓN TODAS
            // =========================

            const botonTodas = document.createElement("button");

            botonTodas.classList.add("categoria", "activa");
            botonTodas.textContent = "Todas";

            botonTodas.addEventListener("click", () => {

                idCategoriaActual = null;

                activarCategoria(botonTodas);

                filtrarProductos();

            });

            contenedor.appendChild(botonTodas);


            // =========================
            // CATEGORÍAS
            // =========================

            categorias.forEach(categoria => {

                const boton = document.createElement("button");

                boton.classList.add("categoria");

                boton.textContent = categoria.nombre_categoria;

                boton.dataset.idCategoria =
                    categoria.id_categoria;

                boton.addEventListener("click", () => {

                    idCategoriaActual =
                        Number(categoria.id_categoria);

                    console.log(
                        "Categoría seleccionada:",
                        categoria.nombre_categoria
                    );

                    console.log(
                        "ID categoría:",
                        idCategoriaActual
                    );

                    activarCategoria(boton);

                    filtrarProductos();

                });

                contenedor.appendChild(boton);

            });

        })
        .catch(error => {

            console.error(
                "Error al cargar categorías:",
                error
            );

        });
}

function activarCategoria(botonSeleccionado) {

    document
        .querySelectorAll(".categoria")
        .forEach(boton => {

            boton.classList.remove("activa");

        });

    botonSeleccionado.classList.add("activa");
}


function filtrarProductos() {

    console.log(
        "Filtrando por ID:",
        idCategoriaActual
    );

    // TODAS
    if (idCategoriaActual === null) {

        console.log(
            "Mostrando todos:",
            productosPOS.length
        );

        renderizarProductos(productosPOS);

        return;
    }


    // CATEGORÍA ESPECÍFICA
    const productosFiltrados = productosPOS.filter(producto => {

        return Number(producto.id_categoria) ===
               idCategoriaActual;

    });


    console.log(
        "Productos encontrados:",
        productosFiltrados.length
    );

    renderizarProductos(productosFiltrados);
}

function finalizarVenta() {

    if (carrito.length === 0) {

        alert("El carrito está vacío.");

        return;
    }


    fetch("php/finalizar_venta.php", {

        method: "POST",

        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({
            carrito: carrito
        })

    })

    .then(response => response.json())

    .then(data => {

        console.log("RESPUESTA DE LA VENTA:", data);


        if (!data.success) {

            alert(
                data.error ||
                "No se pudo registrar la venta."
            );

            return;
        }


        alert(
            `Venta registrada correctamente.\n\n` +
            `Número de venta: ${data.id_venta}\n` +
            `Total: $${Number(data.total).toFixed(2)}`
        );


        /*
        ===============================
        LIMPIAR CARRITO
        ===============================
        */

        carrito = [];

        renderizarCarrito();


        /*
        ===============================
        RECARGAR PRODUCTOS
        ===============================

        Actualiza el stock mostrado
        en las tarjetas.
        */

        location.reload();

    })

    .catch(error => {

        console.error(
            "Error al finalizar la venta:",
            error
        );

        alert(
            "Ocurrió un error al comunicarse con el servidor."
        );

    });
}