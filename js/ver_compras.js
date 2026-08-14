function abrirDetalleCompra(idCompra) {

    fetch("php/obtener_detalle_compra.php?id=" + idCompra)
        .then(res => res.json())
        .then(data => {

            const tbody = document.getElementById("tablaDetalleCompra");
            tbody.innerHTML = "";

            let totalGeneral = 0;

            data.forEach(item => {

                const subtotal = item.cantidad * item.precio_costo_actual;
                totalGeneral += subtotal;

                tbody.innerHTML += `
                    <tr>
                        <td>${item.nombre_producto}</td>
                        <td>${item.materias}</td>
                        <td>${item.color}</td>
                        <td>${item.medida}</td>
                        <td>${item.cantidad}</td>
                        <td>$${parseFloat(item.precio_costo_actual).toFixed(2)}</td>
                        <td>$${subtotal.toFixed(2)}</td>
                    </tr>
                `;
            });

            document.getElementById("totalDetalleCompra").innerText =
                "$" + totalGeneral.toFixed(2);

            document.getElementById("modalDetalleCompra").style.display = "flex";
        });
}
