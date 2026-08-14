document.addEventListener("DOMContentLoaded", function() {

    const modal = document.getElementById("modalEditar");
    const cerrarBtn = document.querySelector(".cerrar");
    const guardarBtn = document.getElementById("guardarCambios");

    fetch('http://localhost/mevak_stock/php/obtener_proveedores.php')
        .then(response => {
            if (!response.ok) {
                throw new Error('HTTP error ' + response.status);
            }
            return response.json();
        })
        .then(data => {

            const tabla = document.querySelector('#tablaProveedores tbody');
            tabla.innerHTML = '';

            if (data.length === 0) {
                tabla.innerHTML = '<tr><td colspan="5">No hay proveedores registrados.</td></tr>';
                return;
            }

            data.forEach(proveedor => {

                const fila = document.createElement('tr');

                fila.innerHTML = `
                    <td>${proveedor.nombre_proveedor}</td>
                    <td>${proveedor.direccion}</td>
                    <td>${proveedor.telefono}</td>
                    <td>
                        <button class="btn-ver">
                            Ver Detalle
                        </button>
                    </td>
                    <td>
                        <button class="btn-modificar">
                            Modificar
                        </button>
                    </td>
                `;

                tabla.appendChild(fila);

                // VER DETALLE
                fila.querySelector('.btn-ver').addEventListener('click', function () {
                    window.location.href =`ver_compras.html?id=${proveedor.id_proveedor}`;
                });

                // MODIFICAR (ABRE MODAL)
                fila.querySelector('.btn-modificar').addEventListener('click', function () {

                    modal.style.display = "block";

                    document.getElementById("edit_id").value = proveedor.id_proveedor;
                    document.getElementById("edit_nombre").value = proveedor.nombre_proveedor;
                    document.getElementById("edit_telefono").value = proveedor.telefono;
                    document.getElementById("edit_direccion").value = proveedor.direccion;
                });

            });

        })
        .catch(error => {
            console.error('Error al obtener los proveedores:', error);
        });


    // CERRAR MODAL
    cerrarBtn.addEventListener("click", function() {
        modal.style.display = "none";
    });

    // GUARDAR CAMBIOS
    guardarBtn.addEventListener("click", function() {

        const id = document.getElementById("edit_id").value;
        const nombre = document.getElementById("edit_nombre").value;
        const telefono = document.getElementById("edit_telefono").value;
        const direccion = document.getElementById("edit_direccion").value;

        fetch("http://localhost/mevak_stock/php/actualizar_proveedor.php", {
            method: "POST",
            headers: {
                "Content-Type": "application/x-www-form-urlencoded"
            },
            body: `id=${id}&nombre=${nombre}&telefono=${telefono}&direccion=${direccion}`
        })
        .then(response => response.json())
        .then(data => {
            if (data.success) {
                alert("Proveedor actualizado correctamente");
                modal.style.display = "none";
                location.reload();
            } else {
                alert("Error al actualizar");
            }
        });

    });

});
