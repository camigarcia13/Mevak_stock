document.addEventListener("DOMContentLoaded", function () {

    let comprasGlobal = [];

    const tabla = document.querySelector("#tablaCompras tbody");
    const inputBuscar = document.getElementById("buscarProveedor");
    const selectOrden = document.getElementById("ordenFecha");
    const params = new URLSearchParams(window.location.search);
    const idProveedor = params.get("id");
    
function mostrarMensaje(texto, tipo = "success") {

    const mensaje = document.createElement("div");

    mensaje.textContent = texto;

    mensaje.style.padding = "12px";
    mensaje.style.margin = "15px 0";
    mensaje.style.borderRadius = "5px";
    mensaje.style.textAlign = "center";
    mensaje.style.fontWeight = "bold";


    if (tipo === "success") {

        mensaje.style.background = "#d4edda";
        mensaje.style.color = "#155724";

    } else {

        mensaje.style.background = "#f8d7da";
        mensaje.style.color = "#721c24";

    }


    const tabla = document.querySelector("#tablaCompras");

    tabla.parentNode.insertBefore(mensaje, tabla);


    setTimeout(() => {

        mensaje.remove();

    }, 2500);

}

    fetch("php/obtener_todas_compras.php")
        .then(res => res.json())
        .then(data => {
            comprasGlobal = data;
            renderizarTabla();
        });

    function renderizarTabla() {

        tabla.innerHTML = "";

        let comprasFiltradas = [...comprasGlobal];

        //id para tabla de proveedores
        if (idProveedor) {

    comprasFiltradas = comprasFiltradas.filter(compra =>
        compra.id_proveedor == idProveedor
    );

}
        // 🔎 FILTRO POR NOMBRE
        const textoBusqueda = inputBuscar.value.toLowerCase();

        if (textoBusqueda !== "") {
            comprasFiltradas = comprasFiltradas.filter(compra =>
                compra.nombre_proveedor.toLowerCase().includes(textoBusqueda)
            );
        }

        // 📅 ORDEN POR FECHA
        const orden = selectOrden.value;

        comprasFiltradas.sort((a, b) => {
            const fechaA = new Date(a.fecha_compra);
            const fechaB = new Date(b.fecha_compra);

            return orden === "asc"
                ? fechaA - fechaB
                : fechaB - fechaA;
        });

        // Render
        comprasFiltradas.forEach(compra => {

            const fila = document.createElement("tr");


                fila.innerHTML = `
    <td>${compra.fecha_compra}</td>
    <td>${compra.nombre_proveedor}</td>
    <td>$${parseFloat(compra.monto_total).toFixed(2)}</td>
    <td>
        <button class="btn-toggle">Ver detalles</button>
        <button class="btn-editar">Modificar compra</button>
        <button class="btn-eliminar">Eliminar compra</button>
    </td>
`;

            tabla.appendChild(fila);
            
            fila.querySelector(".btn-editar").addEventListener("click", function () {
    window.location.href = `editar_compra.html?id=${compra.id_compra}`;
});

            fila.querySelector(".btn-toggle").addEventListener("click", function () {

                if (fila.nextSibling && fila.nextSibling.classList.contains("detalle-row")) {
                    fila.nextSibling.remove();
                    this.textContent = "Ver detalles";
                    return;
                }

                fetch(`php/obtener_detalle_compra.php?id=${compra.id_compra}`)
                    .then(res => res.json())
                    .then(detalles => {
                        const filaDetalle = document.createElement("tr");
                        filaDetalle.classList.add("detalle-row");

                        let html = `
                            <td colspan="4">
                                <table class="tabla-detalle">
                                    <thead>
                                        <tr>
                                            <th>Producto</th>
                                            <th>Color</th>
                                            <th>Medida</th>
                                            <th>Cantidad</th>
                                            <th>Precio</th>
                                            <th>Subtotal</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                        `;

                        let total = 0;

                        detalles.forEach(item => {
                            const subtotal = item.cantidad * item.precio_costo;
                            total += subtotal;

                            html += `
                                <tr>
                                    <td>${item.nombre_producto}</td>
                                    <td>${item.color}</td>
                                    <td>${item.medida}</td>
                                    <td>${item.cantidad}</td>
                                    <td>$${parseFloat(item.precio_costo).toFixed(2)}</td>
                                    <td>$${subtotal.toFixed(2)}</td>
                                </tr>
                            `;
                        });

                        html += `
                                    </tbody>
                                </table>
                                <div class="total-compra">
                                    Total: $${total.toFixed(2)}
                                </div>
                            </td>
                        `;

                        filaDetalle.innerHTML = html;
                        fila.after(filaDetalle);
                        fila.querySelector(".btn-toggle").textContent = "Cerrar";
                    });

            });

            fila.querySelector(".btn-eliminar").addEventListener("click", function () {

    if (!confirm("Estas segura de que queres eliminar esta compra?")) {
        return;
    }

    fetch("php/eliminar_compra.php", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded"
        },
        body: `id=${compra.id_compra}`
    })
    .then(res => res.json())
    .then(data => {

    if(data.success){

        mostrarMensaje(
            "Compra eliminada correctamente",
            "success"
        );


        setTimeout(() => {

            location.reload();

        }, 1500);


    }else{

        mostrarMensaje(
            data.error,
            "error"
        );

    }

    });

});


        });
    }

    // Eventos
    inputBuscar.addEventListener("input", renderizarTabla);
    selectOrden.addEventListener("change", renderizarTabla);

});

