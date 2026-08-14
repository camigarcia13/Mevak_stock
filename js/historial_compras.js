document.addEventListener("DOMContentLoaded", function() {
    const params = new URLSearchParams(window.location.search);
    const idProveedor = params.get('id');

    if (!idProveedor) {
        alert('Proveedor no especificado.');
        return;
    }

    fetch(`php/obtener_compras.php?id=${idProveedor}`)
        .then(response => response.json())
        .then(data => {
            const contenedor = document.getElementById('contenedorCompras');

            if (data.length === 0) {
                contenedor.innerHTML = '<p>No hay compras registradas para este proveedor.</p>';
                return;
            }

            data.forEach(compra => {
                const divCompra = document.createElement('div');
                divCompra.classList.add('compra');

                divCompra.innerHTML = `
                    <div class="header-compra">
                        <div>
                            <strong>Fecha:</strong> ${compra.fecha_compra} |
                            <strong>Monto Total:</strong> $${compra.monto_total}
                        </div>
                        <button class="btn-toggle" data-id="${compra.id_compra}">+</button>
                    </div>
                    <div class="detalle-compra" id="detalle-${compra.id_compra}"></div>
                `;

                contenedor.appendChild(divCompra);
            });

            // Agregar eventos a los botones de expansión
            document.querySelectorAll('.btn-toggle').forEach(boton => {
                boton.addEventListener('click', function() {
                    const idCompra = this.getAttribute('data-id');
                    const detalleDiv = document.getElementById(`detalle-${idCompra}`);

                    if (detalleDiv.style.display === 'block') {
                        detalleDiv.style.display = 'none';
                        this.textContent = '▼';
                    } else {
                        // Si aún no se cargaron los detalles, consultamos con AJAX
                        if (detalleDiv.innerHTML.trim() === '') {
                            fetch(`php/obtener_detalle_compra.php?id=${idCompra}`)
                                .then(response => response.json())
                                .then(detalles => {
                                    if (detalles.length === 0) {
                                        detalleDiv.innerHTML = '<p>No hay detalles para esta compra.</p>';
                                    } else {
                                        let html = `
    <table class="tabla-detalle">
        <thead>
            <tr>
                <th>Producto</th>
                <th>Color</th>
                <th>Medida</th>
                <th>Cantidad</th>
                <th>Precio Unitario</th>
                <th>Subtotal</th>
            </tr>
        </thead>
        <tbody>
`;

let totalGeneral = 0;

detalles.forEach(item => {

    const subtotal = item.cantidad * item.precio_costo_actual;
    totalGeneral += subtotal;

    html += `
        <tr>
            <td>${item.nombre_producto}</td>
            <td>${item.color}</td>
            <td>${item.medida}</td>
            <td>${item.cantidad}</td>
            <td>$${parseFloat(item.precio_costo_actual).toFixed(2)}</td>
            <td>$${subtotal.toFixed(2)}</td>
        </tr>
    `;
});

html += `
        </tbody>
    </table>
    <div class="total-compra">
        <strong>Total de la compra: $${totalGeneral.toFixed(2)}</strong>
    </div>
`;

detalleDiv.innerHTML = html;
                            }
                                })
                                .catch(error => {
                                    console.error('Error al obtener detalles:', error);
                                    detalleDiv.innerHTML = '<p>Error al cargar los detalles.</p>';
                                });
                        }
                        detalleDiv.style.display = 'block';
                        this.textContent = '▲';
                    }
                });
            });
        })
        .catch(error => {
            console.error('Error al obtener historial:', error);
            document.getElementById('contenedorCompras').innerHTML = '<p>Error al cargar los datos.</p>';
        });
});
