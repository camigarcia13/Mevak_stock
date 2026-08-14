<?php
require_once 'conexion.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {

$total = 0;

for ($i = 0; $i < count($_POST["cantidad"]); $i++) {

    $total +=
        $_POST["cantidad"][$i] *
        $_POST["precio_unitario"][$i];

}

    // crear la compra en la tabla "compras"
    $stmt = $conexion->prepare(
    "INSERT INTO compras (id_proveedor, fecha_compra, total)
     VALUES (?, ?, ?)"
);

$stmt->bind_param(
    "isd",
    $_POST["id_proveedor"],
    $_POST["fecha_compra"],
    $total
);
    $stmt->execute();
    $id_compra = $stmt->insert_id; // Obtener el ID de la compra insertada
    $stmt->close();

    // crear los detalles de la compra en la tabla "compras_detalle"
    if (!empty($_POST["id_producto"]) && !empty($_POST["id_detalle"]) && !empty($_POST["cantidad"]) && !empty($_POST["precio_unitario"])) {
        $stmt = $conexion->prepare("INSERT INTO compras_detalle (id_compra, id_detalle, cantidad, precio_costo) VALUES (?, ?, ?, ?)");

        for ($i = 0; $i < count($_POST["id_producto"]); $i++) {
            $id_producto = $_POST["id_producto"][$i];
            $id_detalle = $_POST["id_detalle"][$i];
            $cantidad = $_POST["cantidad"][$i];
            $precio_unitario = $_POST["precio_unitario"][$i];

            $stmt->bind_param("iiii", $id_compra, $id_detalle, $cantidad, $precio_unitario);
            $stmt->execute();

            // actualizar el stock del producto
            $stmtStock = $conexion->prepare("UPDATE productos_detalle SET stock_actual = stock_actual + ? WHERE id_detalle = ?");
            $stmtStock->bind_param("ii", $cantidad, $id_detalle);
            $stmtStock->execute();
            $stmtStock->close();

            //actualizar el precio de costo
            $stmt_precio = $conexion->prepare("UPDATE productos_detalle SET precio_costo_actual = ? WHERE id_detalle = ?");
            $stmt_precio->bind_param("ii", $precio_unitario, $id_detalle);
            $stmt_precio->execute();
            $stmt_precio->close();
        }
        $stmt->close();
    }
        echo json_encode([
    "success" => true,
]);
    $conexion->close();
} 
?>
