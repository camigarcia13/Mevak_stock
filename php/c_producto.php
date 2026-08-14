<?php
require_once 'conexion.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    // crear el producto base en la tabla "productos"
    $stmt = $conexion->prepare("INSERT INTO productos (nombre_producto, material) VALUES (?, ?)");
    if ($stmt === false) {
        die("Error en la consulta: " . $conexion->error);
    }

    $stmt->bind_param("ss", $_POST["nombre_producto"], $_POST["material"]);
    $stmt->execute();
    $id_producto = $stmt->insert_id; // obtener el id del producto cargado para usarlo en las inserciones siguientes
    $stmt->close();

    // crear la relacion entre el producto y la categoria en "productos_categoria"
    if (!empty($_POST["id_categoria"])) {
        $stmt = $conexion->prepare("INSERT INTO productos_categoria (id_producto, id_categoria) VALUES (?, ?)");
        $stmt->bind_param("ii", $id_producto, $_POST["id_categoria"]);
        $stmt->execute();
        $stmt->close();
    }

    // agregar las variaciones en "productos_detalle"
    if (!empty($_POST["color"])) {
        $variaciones = [];
        for ($i = 0; $i < count($_POST["color"]); $i++) {
            $color = $_POST["color"][$i];
$medida = $_POST["medida"][$i] ?? null;
$precio_costo = $_POST["precio_costo_actual"][$i];
$cantidad = $_POST["cantidad"][$i];
$precio_venta = $_POST["precio_venta"][$i];
$imagen = null;

            //verificacion de existencia de imagen y declaracion de ruta de almacenamiento
            if (isset($_FILES["imagen"]["name"][$i]) && $_FILES["imagen"]["error"][$i] == 0) {
                $nombre_imagen = time() . "_" . basename($_FILES["imagen"]["name"][$i]);
                $ruta_destino = "../uploads/" . $nombre_imagen;
                if (move_uploaded_file($_FILES["imagen"]["tmp_name"][$i], $ruta_destino)) {
                    $imagen = $nombre_imagen;
                }
            }

            $stmt = $conexion->prepare("INSERT INTO productos_detalle (id_producto, color, medida, precio_costo_actual, precio_venta, imagen) VALUES (?, ?, ?, ?, ?, ?)");
            $stmt->bind_param("issdds", $id_producto, $color, $medida, $precio_costo, $precio_venta, $imagen);
            $stmt->execute();
            $id_detalle = $stmt->insert_id;
            $variaciones[] = [
    "id_detalle" => $id_detalle,
    "color" => $color,
    "medida" => $medida,
    "precio_costo" => $precio_costo,
    "cantidad" => $cantidad
];
            $stmt->close();
        }
    }

    $conexion->close();
    
 header('Content-Type: application/json');

echo json_encode([
    "success" => true,
    "id_producto" => $id_producto,
    "id_categoria" => $_POST["id_categoria"],
    "nombre_producto" => $_POST["nombre_producto"],
    "variaciones" => $variaciones
]);

}
?>

