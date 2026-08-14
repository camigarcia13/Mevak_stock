// ======================================
// Inicializar formulario
// ======================================

function inicializarFormularioProducto() {

    cargarCategorias();

    document
        .getElementById("agregarVariacion")
        .addEventListener("click", agregarVariacion);

}


// ======================================
// Cargar categorías
// ======================================

function cargarCategorias() {

    fetch("php/obtener_categorias.php")
        .then(response => response.json())
        .then(data => {

            const select = document.getElementById("id_categoria");

            select.innerHTML =
                '<option value="">Seleccione una categoría</option>';

            data.forEach(categoria => {

                const option = document.createElement("option");

                option.value = categoria.id_categoria;
                option.textContent = categoria.nombre_categoria;

                select.appendChild(option);

            });

        })
        .catch(error =>
            console.error("Error cargando categorías:", error)
        );

}


// ======================================
// Agregar variación
// ======================================

function agregarVariacion() {

    const div = document.createElement("div");

    div.classList.add("variacion");

    div.innerHTML = `
        <label>Color:
            <input type="text" name="color[]" required>
        </label>

        <label>Medida:
            <input type="text" name="medida[]">
        </label>

        <label>Precio Costo:
            <input type="number"
                   step="0.01"
                   name="precio_costo_actual[]"
                   required>
        </label>

        <label>Cantidad:
    <input type="number"
           min="1"
           step="1"
           name="cantidad[]"
           required>
</label>

        <label>Precio Venta:
            <input type="number"
                   step="0.01"
                   name="precio_venta[]"
                   required>
        </label>

        <label>Imagen:
            <input type="file"
                   name="imagen[]"
                   accept="image/*">
        </label>

        <button
            type="button"
            class="eliminarVariacion">
            Eliminar
        </button>

        <br>
    `;

    document.getElementById("variaciones").appendChild(div);

    div.querySelector(".eliminarVariacion")
        .addEventListener("click", () => div.remove());

}