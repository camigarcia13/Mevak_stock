document.addEventListener("DOMContentLoaded", function () {

    let productosGlobal = [];
    let ordenAscendente = true;

    fetch('http://localhost/mevak_stock/php/obtener_prod_total.php')
    .then(response => {
        if (!response.ok) {
            throw new Error('Error HTTP ' + response.status);
        }
        return response.json();
    })
    .then(data => {
        productosGlobal = data;
        cargarCategorias(productosGlobal);

        aplicarFiltrosYOrden();
    })
    .catch(error => {
        console.error('Error al cargar productos:', error);
    });


    // FILTRO POR NOMBRE
    document.getElementById("buscadorProducto").addEventListener("input", aplicarFiltrosYOrden);

    //  FILTRO BAJO STOCK
    document.getElementById("filtroBajoStock").addEventListener("change", aplicarFiltrosYOrden);

    //FILTRO CATEGORIAS
    document.getElementById("filtroCategoria").addEventListener("change", aplicarFiltrosYOrden);

    //FILTRO ESTADO
    document.getElementById("filtroEstado").addEventListener("change", aplicarFiltrosYOrden);


    //  ORDEN TOGGLE
    document.getElementById("ordenarStock").addEventListener("click", function () {

        ordenAscendente = !ordenAscendente;

        this.textContent = ordenAscendente
            ? "Ordenar por Stock ↑"
            : "Ordenar por Stock ↓";

        aplicarFiltrosYOrden();
    });

    function aplicarFiltrosYOrden() {

        let resultado = [...productosGlobal];

        const texto = document.getElementById("buscadorProducto").value.toLowerCase();
        const soloBajoStock = document.getElementById("filtroBajoStock").checked;
        const categoriaSeleccionada = document.getElementById("filtroCategoria").value;
        const estado = document.getElementById("filtroEstado").value;

        //  Filtrar por nombre
        if (texto) {
            resultado = resultado.filter(prod =>
                prod.nombre_producto.toLowerCase().includes(texto)
            );
        }

        // 📦 Filtrar por categoría
if (categoriaSeleccionada) {
    resultado = resultado.filter(prod =>
        prod.nombre_categoria === categoriaSeleccionada
    );
}


        //  Filtrar bajo stock (ej: 5 o menos)
        if (soloBajoStock) {
    resultado = resultado.filter(prod => {
        const stock = Number(prod.stock_actual);
        return !isNaN(stock) && stock <= 2;
    });
}

        //  Ordenar
        resultado.sort((a, b) => {
            return ordenAscendente
                ? a.stock_actual - b.stock_actual
                : b.stock_actual - a.stock_actual;
        });

        //activos y discontinuos
        if (estado === "activos") {
    resultado = resultado.filter(p => Number(p.activo) === 1);
}

if (estado === "descontinuados") {
    resultado = resultado.filter(p => Number(p.activo) === 0);
}

        renderizarTabla(resultado);
    }

});

//  FUNCION SELECT CATEGORIA
function cargarCategorias(productos) {

    const select = document.getElementById("filtroCategoria");

    const categoriasUnicas = [...new Set(
        productos
            .map(p => p.nombre_categoria)
            .filter(cat => cat && cat.trim() !== "")
    )];

    categoriasUnicas.sort();

    categoriasUnicas.forEach(cat => {
        const option = document.createElement("option");
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });

}

function reactivarProducto(idProducto) {

    fetch('/mevak_stock/php/reactivar_producto.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({
            id_producto: idProducto
        })
    })
    .then(r => r.json())
    .then(respuesta => {

        if (respuesta.ok) {

            alert("Producto reactivado correctamente.");
            location.reload();

        } else {

            alert("Error al reactivar el producto.");

        }

    });

}

//  FUNCIÓN RENDER
function renderizarTabla(data) {

    const tabla = document.querySelector('#tablaProductos tbody');
    tabla.innerHTML = '';

    if (data.length === 0) {
        tabla.innerHTML = `
            <tr>
                <td colspan="9">No hay productos encontrados.</td>
            </tr>
        `;
        return;
    }

    data.forEach(producto => {

          let botones;

    if (producto.activo == 1) {

        botones = `
            <button class="btn-editar">Editar precio</button>
            <button class="btn-imagen">Imagen</button>
            <button class="btn-eliminar">Descontinuar</button>
            <button class="btn-perdida">Pérdida / Rotura</button>
        `;

    } else {

        botones = `
            <button class="btn-reactivar">Reactivar</button>
        `;

    }

    const fila = document.createElement('tr');

        const stock = parseInt(producto.stock_actual);

        const claseStock = stock <= 2
            ? "stock-bajo"
            : "";

        const claseFila = stock <= 2
            ? "stock-critico"
            : "";

        const imagen = producto.imagen
            ? `<img src="/mevak_stock/uploads/${producto.imagen}" width="60">`
            : 'Sin imagen';

        fila.className = claseFila;

        fila.innerHTML = `
            <td>${producto.nombre_producto}</td>
            <td>${producto.nombre_categoria ?? '-'}</td>
            <td>${producto.material}</td>
            <td>${producto.color}</td>
            <td>${producto.medida ?? '-'}</td>
            <td>${imagen}</td>
            <td class="${claseStock}">${stock}</td>
            <td>$${producto.precio_costo_actual}</td>
            <td>$${producto.precio_venta}</td>
            
    <td>
    ${botones}
</td>
        `;

        tabla.appendChild(fila);

        // Reasignar eventos
      

        if (producto.activo == 1) {
  fila.querySelector('.btn-editar').addEventListener('click', () => {
            editarPrecio(producto.id_detalle, producto.precio_venta);
        });

        fila.querySelector('.btn-imagen').addEventListener('click', () => {
            cambiarImagen(producto.id_detalle);
        });
    fila.querySelector(".btn-eliminar").addEventListener("click", () => {
        eliminarProducto(producto.id_producto);
    });
     fila.querySelector('.btn-perdida').addEventListener('click', () => {
            abrirModalPerdida(producto.id_detalle, producto.nombre_producto);
        });

} else {

    fila.querySelector(".btn-reactivar").addEventListener("click", () => {
        reactivarProducto(producto.id_producto);
    });

}

       

    });

}
