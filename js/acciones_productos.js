       function editarPrecio(idDetalle, precioActual) {
    const nuevoPrecio = prompt(
        'Ingrese el nuevo precio de venta:',
        precioActual
    );

    if (nuevoPrecio === null || nuevoPrecio === '') return;

    fetch('/mevak_stock/php/actualizar_precio.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
            id_detalle: idDetalle,
            precio_venta: nuevoPrecio
        })
    })
    .then(r => r.json())
    .then(respuesta => {
        if (respuesta.ok) {
            alert('Precio actualizado');
            location.reload();
        } else {
            alert('Error al actualizar precio');
        }
    });
}

function cambiarImagen(idDetalle) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';

    input.onchange = () => {
        const archivo = input.files[0];
        if (!archivo) return;

        const formData = new FormData();
        formData.append('id_detalle', idDetalle);
        formData.append('imagen', archivo);

        fetch('/mevak_stock/php/actualizar_imagen.php', {
            method: 'POST',
            body: formData
        })
        .then(r => r.json())
        .then(respuesta => {
            if (respuesta.ok) {
                alert('Imagen actualizada');
                location.reload();
            } else {
                alert('Error al subir imagen');
            }
        });
    };

    input.click();
}


function eliminarProducto(idProducto) {
    const confirmar = confirm(
        'Este producto sera discontinuado.\n¿Desea continuar?'
    );

    if (!confirmar) return;

    fetch('/mevak_stock/php/eliminar_producto.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id_producto: idProducto })
    })
    .then(r => r.json())
    .then(respuesta => {
        if (respuesta.ok) {
            alert('Producto discontinuado correctamente');
            location.reload();
        } else {
            alert('Error al discontinuar el producto');
        }
    });
}

document.addEventListener("DOMContentLoaded", function () {

    let idDetalleActual = null;

    window.abrirModalPerdida = function (idDetalle, nombreProducto) {
        idDetalleActual = idDetalle;
        document.getElementById('productoPerdida').innerText =
            `Producto: ${nombreProducto}`;

        document.getElementById('cantidadPerdida').value = '';
        document.getElementById('motivoPerdida').value = '';

        document.getElementById('modalPerdida').style.display = 'block';
    };

    document.getElementById('cancelarPerdida').addEventListener('click', () => {
        document.getElementById('modalPerdida').style.display = 'none';
    });

    document.getElementById('confirmarPerdida').addEventListener('click', () => {
        const cantidad = document.getElementById('cantidadPerdida').value;
        const motivo = document.getElementById('motivoPerdida').value;

        if (!cantidad || cantidad <= 0) {
            alert('Ingrese una cantidad válida');
            return;
        }

        fetch('/mevak_stock/php/registrar_perdida.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                id_detalle: idDetalleActual,
                cantidad: cantidad,
                motivo: motivo
            })
        })
        .then(r => r.json())
        .then(res => {
            if (res.ok) {
                alert('Pérdida registrada');
                location.reload();
            } else {
                alert(res.error || 'Error al registrar pérdida');
            }
        });
    });

});