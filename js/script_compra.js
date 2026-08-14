document.addEventListener("DOMContentLoaded", function () {
   
    
   //modal nuevo producto
    const modal = document.getElementById("modalProducto");
    const btnCerrar = document.getElementById("cerrarModal");

// Abrir modal
document.querySelector(".nuevoProducto").addEventListener("click", function(){

    document.getElementById("contenidoModal").innerHTML = `
        <h3>Nuevo Producto</h3>

           <form action="php/c_producto.php" id="formNuevoProducto" method="post" enctype="multipart/form-data">
        <label>Nombre Producto: <input type="text" name="nombre_producto" required></label><br>
        <label>Material: <input type="text" name="material"></label><br>
    
        <label>Categoría:
            <select name="id_categoria" id="id_categoria" required>
                <option value="">Cargando categorías...</option>
            </select>
        </label><br>
    
        <h3>Variaciones del Producto:</h3>
        <div id="variaciones">
            <!-- form de variaciones, en script_producto.js -->
        </div>
        <button type="button" id="agregarVariacion">Agregar Variación</button><br>
    
        <button type="button" id="guardarNuevoProducto">
    Guardar Producto
</button>
    </form>
    `;

    modal.style.display = "flex";
    inicializarFormularioProducto();
document.getElementById("guardarNuevoProducto")
.addEventListener("click", function () {

    const formulario = document.getElementById("formNuevoProducto");

    const datos = new FormData(formulario);

    fetch("php/c_producto.php", {
        method: "POST",
        body: datos
    })
    .then(respuesta => respuesta.json())
    .then(datosProducto => {

    if(datosProducto.success){
        
        datosProducto.variaciones.forEach(variacion => {

    crearLineaCompra({

        id_producto: datosProducto.id_producto,

        id_detalle: variacion.id_detalle,

        nombre_producto: datosProducto.nombre_producto,

        color: variacion.color,

        medida: variacion.medida,

        cantidad: variacion.cantidad,

        precio_costo: variacion.precio_costo

    });

});
        // Mostrar mensaje
        const mensaje = document.createElement("div");

        mensaje.textContent = "Producto creado correctamente";

        mensaje.style.background = "#d4edda";
        mensaje.style.color = "#155724";
        mensaje.style.padding = "10px";
        mensaje.style.marginTop = "10px";
        mensaje.style.borderRadius = "5px";
        mensaje.style.textAlign = "center";

        document
            .getElementById("contenidoModal")
            .appendChild(mensaje);

        // Cerrar automáticamente
        setTimeout(() => {

            modal.style.display = "none";

            mensaje.remove();

        }, 800);

    }else{

        alert("No se pudo guardar el producto.");

    }

})
    .catch(error => {

        console.error(error);

    });

});

});

//bloqueo fechas futuras almanaque
const hoy = new Date().toISOString().split("T")[0];

document.getElementById("fecha_compra").max = hoy;

// Cerrar con la X
btnCerrar.addEventListener("click", function(){
    modal.style.display = "none";
});

// Cerrar haciendo click fuera
window.addEventListener("click", function(e){
    if(e.target === modal){
        modal.style.display = "none";
    }

});

    // Cargar proveedores
    fetch("php/obtener_proveedores.php")
        .then(response => response.json())
        .then(data => {
            let select = document.querySelector("select[name='id_proveedor']");
            data.forEach(proveedor => {
                let option = document.createElement("option");
                option.value = proveedor.id_proveedor;
                option.textContent = proveedor.nombre_proveedor;
                select.appendChild(option);
            });
        })
        .catch(error => console.error("Error cargando proveedores:", error));
    

    // Evento para agregar productos
    document.getElementById("agregarProducto").addEventListener("click", function () {
        let div = document.createElement("div");
        div.classList.add("productoCompra");

        div.innerHTML = `
            <label>Categoria:
                <select class="categoria" required>
                    <option value="">Seleccione una categoría</option>
                </select>
            </label>
            <label>Producto:
                <select name="id_producto[]" required>
                    <option value="">Seleccione un producto</option>
                </select>
            </label>
            <label>Variacion:
                <select name="id_detalle[]" required>
                    <option value="">Seleccione una variación</option>
                </select>
            </label>
            <label>Cantidad: <input type="number" name="cantidad[]" min="1" required></label>
            <label>Precio Unitario: <input type="number" step="0.01" name="precio_unitario[]" required></label>
            <button type="button" class="eliminarProducto">Eliminar Producto</button>
            <br>
        `;

        // Agregar evento para eliminar productos
        div.querySelector(".eliminarProducto").addEventListener("click", function () {
            div.remove();
            actualizarResumenCompra();
        });

        document.getElementById("detallesCompra").appendChild(div);
        actualizarResumenCompra();

        div.querySelector("input[name='cantidad[]']")
    .addEventListener("input", actualizarResumenCompra);

div.querySelector("input[name='precio_unitario[]']")
    .addEventListener("input", actualizarResumenCompra);

        // Cargar categorías
        let selectCategoria = div.querySelector("select.categoria");
        fetch("php/obtener_categorias.php")
            .then(response => response.json())
            .then(data => {
                selectCategoria.innerHTML = '<option value="">Seleccione una categoría</option>';
                data.forEach(categoria => {
                    let option = document.createElement("option");
                    option.value = categoria.id_categoria;
                    option.textContent = categoria.nombre_categoria;
                    selectCategoria.appendChild(option);
                });
            })
            .catch(error => console.error("Error cargando categorías:", error));

        // Evento para cargar productos al seleccionar una categoría
        selectCategoria.addEventListener("change", function () {
            let idCategoria = this.value;
            let selectProducto = div.querySelector("select[name='id_producto[]']");
            selectProducto.innerHTML = '<option value="">Cargando productos...</option>';

            if (idCategoria) {
                fetch(`php/obtener_productos.php?id_categoria=${idCategoria}`)
                    .then(response => response.json())
                    .then(data => {
                        selectProducto.innerHTML = '<option value="">Seleccione un producto</option>';
                        data.forEach(producto => {
                            let option = document.createElement("option");
                            option.value = producto.id_producto;
                            option.textContent = producto.nombre_producto;
                            selectProducto.appendChild(option);
                        });
                    })
                    .catch(error => console.error("Error cargando productos:", error));
            }
        });

        // Evento para cargar variaciones al seleccionar un producto
        div.querySelector("select[name='id_producto[]']").addEventListener("change", function () {
            let idProducto = this.value;
            let selectVariacion = div.querySelector("select[name='id_detalle[]']");
            selectVariacion.innerHTML = '<option value="">Cargando variaciones...</option>';

            if (idProducto) {
                fetch(`php/obtener_variaciones.php?id_producto=${idProducto}`)
                    .then(response => response.json())
                    .then(data => {
                        selectVariacion.innerHTML = '<option value="">Seleccione una variación</option>';
                        data.forEach(variacion => {
                            let option = document.createElement("option");
                            option.value = variacion.id_detalle;
                            option.textContent = `${variacion.color} - ${variacion.medida}`;
                            selectVariacion.appendChild(option);
                        });
                    })
                    .catch(error => console.error("Error cargando variaciones:", error));
            }
        });
    });

    const formularioCompra = document.getElementById("formCompra");
    formularioCompra.addEventListener("submit", function (e) {

    e.preventDefault();

    const datos = new FormData(formularioCompra);

    fetch("php/c_compra.php", {
        method: "POST",
        body: datos
    })
    .then(respuesta => respuesta.json())
    .then(datos => {

        if(datos.success){

        const mensaje = document.createElement("div");

        mensaje.textContent = "✅ Compra registrada correctamente";

        mensaje.style.position = "fixed";
        mensaje.style.top = "20px";
        mensaje.style.right = "20px";
        mensaje.style.background = "#d4edda";
        mensaje.style.color = "#155724";
        mensaje.style.padding = "15px";
        mensaje.style.borderRadius = "8px";
        mensaje.style.boxShadow = "0 0 10px rgba(0,0,0,.2)";
        mensaje.style.zIndex = "99999";

        document.body.appendChild(mensaje);

        setTimeout(() => {

            window.location.href = "index.html";

        }, 1500);

    }else{

        alert("No se pudo registrar la compra.");

    }


    })
    .catch(error => {

        console.error(error);

    });

});
});
   function crearLineaCompra(datos = {}) {

    let div = document.createElement("div");
    div.classList.add("productoCompra");

    div.innerHTML = `

        <label>Producto:
            <input type="text" value="${datos.nombre_producto || ''}" readonly>
        </label>

        <label>Variación:
            <input type="text" 
            value="${datos.color || ''} - ${datos.medida || ''}" 
            readonly>
        </label>

        <label>Cantidad:
            <input 
            type="number" 
            name="cantidad[]" 
            value="${datos.cantidad || 1}" 
            min="1"
            required>
        </label>

        <label>Precio Unitario:
            <input 
            type="number" 
            step="0.01"
            name="precio_unitario[]"
            value="${datos.precio_costo || 0}"
            required>
        </label>

        <input
        type="hidden"
        name="id_producto[]"
        value="${datos.id_producto || ''}">

        <input type="hidden" 
        name="id_detalle[]" 
        value="${datos.id_detalle || ''}">

        <button type="button" class="eliminarProducto">
            Eliminar Producto
        </button>

        <br>
    `;

    div.querySelector(".eliminarProducto")
    .addEventListener("click", function(){

        div.remove();

    });

    document
    .getElementById("detallesCompra")
    .appendChild(div);
    actualizarResumenCompra();
}

function actualizarResumenCompra() {

    let cantidadProductos = 0;
    let total = 0;

    document.querySelectorAll(".productoCompra").forEach(producto => {

        cantidadProductos++;

        const cantidad = parseFloat(
            producto.querySelector("input[name='cantidad[]']").value
        ) || 0;

        const precio = parseFloat(
            producto.querySelector("input[name='precio_unitario[]']").value
        ) || 0;

        total += cantidad * precio;

    });

    document.getElementById("cantidadProductos").textContent =
        cantidadProductos;

    document.getElementById("totalCompra").textContent =
        "$ " + total.toFixed(2);

}