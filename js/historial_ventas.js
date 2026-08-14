document.addEventListener("DOMContentLoaded", function () {

    const fechaInput = document.getElementById("fechaDesde");
    const btnBuscar = document.getElementById("btnBuscar");
    const listaVentas = document.getElementById("listaVentas");
    const btnHoy = document.getElementById("btnHoy");
    const cantidadVentas = document.getElementById("cantidadVentas");
    const facturacionTotal = document.getElementById("facturacionTotal");


    /*
    ==========================================
    OBTENER FECHA DE HOY
    ==========================================
    */

    const hoy = new Date();

    const año = hoy.getFullYear();

    const mes = String(hoy.getMonth() + 1)
        .padStart(2, "0");

    const dia = String(hoy.getDate())
        .padStart(2, "0");

    const fechaHoy = `${año}-${mes}-${dia}`;


    /*
    ==========================================
    ESTABLECER FECHA INICIAL
    ==========================================
    */

    fechaInput.value = fechaHoy;


    /*
    ==========================================
    CARGAR VENTAS
    ==========================================
    */

    cargarVentas(fechaHoy);


    /*
    ==========================================
    BOTÓN BUSCAR
    ==========================================
    */

    btnBuscar.addEventListener("click", function () {

        const fecha = fechaInput.value;

        if (!fecha) {

            alert("Seleccioná una fecha.");

            return;
        }

        cargarVentas(fecha);

    });

document
    .getElementById("cerrarModalVenta")
    .addEventListener("click", function () {

        document
            .getElementById("modalVenta")
            .classList.remove("activo");

    });

    document
    .getElementById("modalVenta")
    .addEventListener("click", function (event) {

        if (event.target === this) {

            this.classList.remove("activo");

        }

    });

    document
    .getElementById("btnHoy")
    .addEventListener("click", function () {

        fechaInput.value = fechaHoy;

        cargarVentas(fechaHoy);

    });

    fechaInput.addEventListener("change", function () {

    const fecha = this.value;

    if (!fecha) {
        return;
    }

    cargarVentas(fecha);

});

});
/*
    ==========================================
    FUNCIÓN CARGAR VENTAS
    ==========================================
    */

    function cargarVentas(fecha) {
    listaVentas.innerHTML = `
            <div class="cargando">
                <i class="fa-solid fa-spinner fa-spin"></i>
                Cargando ventas...
            </div>
        `;


        fetch(`php/obtener_ventas.php?fecha=${fecha}`)

            .then(response => {

                if (!response.ok) {

                    throw new Error(
                        "Error en la respuesta del servidor."
                    );

                }

                return response.json();

            })

            .then(data => {

                if (!data.success) {

                    throw new Error(data.error);

                }


                /*
                ==========================================
                ACTUALIZAR RESUMEN
                ==========================================
                */

                cantidadVentas.textContent =
                    data.cantidad_ventas;

                facturacionTotal.textContent =
                    formatearPrecio(
                        data.facturacion_total
                    );


                /*
                ==========================================
                MOSTRAR VENTAS
                ==========================================
                */

                renderizarVentas(data.ventas);

            })

            .catch(error => {

                console.error(
                    "Error al cargar ventas:",
                    error
                );


                listaVentas.innerHTML = `
                    <div class="mensaje-error">

                        <i class="fa-solid fa-triangle-exclamation"></i>

                        <strong>
                            No se pudieron cargar las ventas
                        </strong>

                        <span>
                            Intentá nuevamente.
                        </span>

                    </div>
                `;

            });

    }


    /*
    ==========================================
    RENDERIZAR VENTAS
    ==========================================
    */

    function renderizarVentas(ventas) {

        listaVentas.innerHTML = "";


        /*
        ==========================================
        SIN VENTAS
        ==========================================
        */

        if (ventas.length === 0) {

            listaVentas.innerHTML = `

                <div class="mensaje-vacio">

                    <div class="icono-vacio">
                        <i class="fa-solid fa-receipt"></i>
                    </div>

                    <strong>
                        No hay ventas registradas
                    </strong>

                    <span>
                        No se realizaron ventas en esta fecha.
                    </span>

                </div>

            `;

            return;
        }


        /*
        ==========================================
        CREAR TARJETAS
        ==========================================
        */

        ventas.forEach(venta => {

            const tarjeta =
                document.createElement("article");

            tarjeta.classList.add(
                "venta-card"
            );


            /*
            ==========================================
            OBTENER HORA
            ==========================================
            */

            const fechaVenta =
                new Date(
                    venta.fecha_venta.replace(" ", "T")
                );


            const hora =
                fechaVenta.toLocaleTimeString(
                    "es-AR",
                    {
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                );


            /*
            ==========================================
            TEXTO PRODUCTOS
            ==========================================
            */

            const textoProductos =
                venta.productos_diferentes === 1
                    ? "1 producto"
                    : `${venta.productos_diferentes} productos`;


            const textoUnidades =
                venta.unidades_vendidas === 1
                    ? "1 unidad"
                    : `${venta.unidades_vendidas} unidades`;


            /*
            ==========================================
            HTML
            ==========================================
            */

            tarjeta.innerHTML = `

                <div class="venta-info">

                    <div class="venta-identificacion">

                        <span class="venta-numero">
                            Venta #${venta.id_venta}
                        </span>

                        <span class="venta-hora">
                            ${hora}
                        </span>

                    </div>


                    <div class="venta-cantidad">

                        ${textoProductos}

                        <span>·</span>

                        ${textoUnidades}

                    </div>

                </div>


                <div class="venta-acciones">

                    <strong class="venta-total">
                        ${formatearPrecio(venta.total)}
                    </strong>

                    <button
                        class="btn-detalles"
                        type="button"
                    >

                        Ver detalles

                        <i class="fa-solid fa-chevron-right"></i>

                    </button>

                </div>

            `;


            listaVentas.appendChild(tarjeta);


            /*
            ==========================================
            BOTÓN DETALLES
            ==========================================
            */
tarjeta
    .querySelector(".btn-detalles")
    .addEventListener("click", function () {

        abrirDetalleVenta(venta.id_venta);

    });

        });

    }

function abrirDetalleVenta(idVenta) {

    const modal = document.getElementById("modalVenta");
    const detalleVenta = document.getElementById("detalleVenta");


    /*
    ==========================================
    MOSTRAR CARGANDO
    ==========================================
    */

    detalleVenta.innerHTML = `

        <div class="detalle-cargando">

            <i class="fa-solid fa-spinner fa-spin"></i>

            <span>
                Cargando detalle...
            </span>

        </div>

    `;


    modal.classList.add("activo");


    /*
    ==========================================
    OBTENER DETALLE
    ==========================================
    */

    fetch(
        `php/obtener_detalle_venta.php?id_venta=${idVenta}`
    )

        .then(response => {

            if (!response.ok) {

                throw new Error(
                    "Error en la respuesta del servidor."
                );

            }

            return response.json();

        })

        .then(data => {


            if (!data.success) {

                throw new Error(data.error);

            }


            renderizarDetalleVenta(data);

        })

        .catch(error => {

            console.error(
                "Error al obtener detalle:",
                error
            );


            detalleVenta.innerHTML = `

                <div class="detalle-error">

                    <i class="fa-solid fa-triangle-exclamation"></i>

                    <strong>
                        No se pudo cargar el detalle
                    </strong>

                    <span>
                        ${error.message}
                    </span>

                </div>

            `;

        });

}

function renderizarDetalleVenta(data) {

    const detalleVenta =
        document.getElementById("detalleVenta");


    const venta = data.venta;
    const detalles = data.detalles;


    /*
    ==========================================
    FECHA
    ==========================================
    */

    const fecha =
        new Date(
            venta.fecha_venta.replace(" ", "T")
        );


    const fechaFormateada =
        fecha.toLocaleDateString(
            "es-AR",
            {
                day: "2-digit",
                month: "2-digit",
                year: "numeric"
            }
        );


    const hora =
        fecha.toLocaleTimeString(
            "es-AR",
            {
                hour: "2-digit",
                minute: "2-digit"
            }
        );


    /*
    ==========================================
    PRODUCTOS
    ==========================================
    */

    let productosHTML = "";


    detalles.forEach(detalle => {

        const imagen = detalle.imagen
            ? `
                <img
                    src="/mevak_stock/uploads/${detalle.imagen}"
                    alt="${detalle.nombre_producto}"
                >
              `
            : `
                <div class="detalle-sin-imagen">

                    <i class="fa-regular fa-image"></i>

                </div>
              `;


        productosHTML += `

            <div class="detalle-producto">

                <div class="detalle-producto-imagen">

                    ${imagen}

                </div>


                <div class="detalle-producto-info">

                    <strong>
                        ${detalle.nombre_producto}
                    </strong>

                    <span>
                        ${detalle.material ?? ""}
                    </span>

                    <span>
                        ${detalle.color ?? "-"}
                        ·
                        ${detalle.medida ?? "-"}
                    </span>

                </div>


                <div class="detalle-producto-precio">

                    <span>
                        ${detalle.cantidad}
                        ×
                        ${formatearPrecio(detalle.precio_venta)}
                    </span>

                    <strong>
                        ${formatearPrecio(detalle.subtotal)}
                    </strong>

                </div>

            </div>

        `;

    });


    /*
    ==========================================
    ARMAR MODAL
    ==========================================
    */

    detalleVenta.innerHTML = `

        <div class="detalle-header">

            <div>

                <h2>
                    Venta #${venta.id_venta}
                </h2>

                <span>
                    ${fechaFormateada}
                    ·
                    ${hora}
                </span>

            </div>

        </div>


        <div class="detalle-productos">

            ${productosHTML}

        </div>


        <div class="detalle-total">

            <span>
                Total
            </span>

            <strong>
                ${formatearPrecio(venta.total)}
            </strong>

        </div>

    `;

}
    /*
    ==========================================
    FORMATEAR PRECIO
    ==========================================
    */

    function formatearPrecio(valor) {

        return Number(valor).toLocaleString(
            "es-AR",
            {
                style: "currency",
                currency: "ARS",
                minimumFractionDigits: 2
            }
        );

    }
