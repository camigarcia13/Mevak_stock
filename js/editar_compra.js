document.addEventListener("DOMContentLoaded", function () {

    const params = new URLSearchParams(window.location.search);
    const idCompra = params.get("id");

    const tbody = document.querySelector("#tablaEditarCompra tbody");
    const totalDiv = document.getElementById("totalCompra");
    const inputFecha = document.getElementById("fechaCompra");

    fetch(`php/obtener_compra_editar.php?id=${idCompra}`)
        .then(res => res.json())
        .then(data => {

            if (data.length === 0) return;

            inputFecha.value = data[0].fecha_compra;

            renderTabla(data);
        });

    function renderTabla(detalles) {

        tbody.innerHTML = "";
        let total = 0;

        detalles.forEach(item => {

            const subtotal = item.cantidad * item.precio_costo;
            total += subtotal;

            const fila = document.createElement("tr");

            fila.innerHTML = `
                <td>${item.nombre_producto}</td>
                <td>${item.color}</td>
                <td>${item.medida}</td>
                <td>
                    <input type="number" min="0" value="${item.cantidad}" 
                        class="input-cantidad"
                        data-id="${item.id_detalle}">
                </td>
                <td>
                    <input type="number" step="0.01" min="0" value="${item.precio_costo}"
                        class="input-precio"
                        data-id="${item.id_detalle}">
                </td>
                <td class="subtotal">$${subtotal.toFixed(2)}</td>
            `;

            tbody.appendChild(fila);
        });

        totalDiv.innerHTML = `<strong>Total: $${total.toFixed(2)}</strong>`;

        agregarEventosRecalculo();
    }

    function agregarEventosRecalculo() {

        document.querySelectorAll(".input-cantidad, .input-precio")
            .forEach(input => {
                input.addEventListener("input", recalcularTotales);
            });
    }

    function recalcularTotales() {

        let total = 0;

        document.querySelectorAll("#tablaEditarCompra tbody tr")
            .forEach(fila => {

                const cantidad = fila.querySelector(".input-cantidad").value;
                const precio = fila.querySelector(".input-precio").value;

                const subtotal = cantidad * precio;
                fila.querySelector(".subtotal").innerText =
                    "$" + subtotal.toFixed(2);

                total += subtotal;
            });

        totalDiv.innerHTML =
            `<strong>Total: $${total.toFixed(2)}</strong>`;
    }

    document.getElementById("guardarCambios")
        .addEventListener("click", function () {

            const fecha = inputFecha.value;

            const detalles = [];

            document.querySelectorAll("#tablaEditarCompra tbody tr")
                .forEach(fila => {

                    detalles.push({
                        id_detalle: fila.querySelector(".input-cantidad").dataset.id,
                        cantidad: fila.querySelector(".input-cantidad").value,
                        precio_costo: fila.querySelector(".input-precio").value
                    });

                });

            fetch("php/actualizar_compra.php", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    id_compra: idCompra,
                    fecha: fecha,
                    detalles: detalles
                })
            })

.then(res => res.json())
.then(data => {

    console.log(data);

    if (data.success) {

       const mensaje = document.createElement("div");

mensaje.textContent = "Compra actualizada correctamente.";

mensaje.style.background = "#d4edda";
mensaje.style.color = "#155724";
mensaje.style.padding = "10px";
mensaje.style.marginTop = "15px";
mensaje.style.borderRadius = "5px";
mensaje.style.textAlign = "center";

document.body.prepend(mensaje);

setTimeout(() => {

    window.location.href = "ver_compras.html";

}, 1200);

    } else {

        const mensaje = document.createElement("div");

mensaje.textContent = data.error;

mensaje.style.background = "#f8d7da";
mensaje.style.color = "#721c24";
mensaje.style.padding = "10px";
mensaje.style.marginTop = "15px";
mensaje.style.borderRadius = "5px";
mensaje.style.textAlign = "center";

document.body.prepend(mensaje);

    }

})
.catch(error => {

    console.error(error);

});

        });

});
