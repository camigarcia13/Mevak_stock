<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

$idProducto = intval($data["id_producto"]);

/*verificacion de stock*/ 
$stmtStock = $conexion->prepare("
    SELECT IFNULL(SUM(stock_actual), 0) AS stock_total
    FROM productos_detalle
    WHERE id_producto = ?
");

$stmtStock->bind_param("i", $idProducto);
$stmtStock->execute();

$resultado = $stmtStock->get_result();
$fila = $resultado->fetch_assoc();

$stockTotal = intval($fila["stock_total"]);

$stmtStock->close();

if ($stockTotal > 0) {

    echo json_encode([
        "ok" => false,
        "mensaje" => "No es posible descontinuar un producto con stock disponible."
    ]);

    exit;
}


/*eliminacion*/

$stmt = $conexion->prepare("
    UPDATE productos
    SET activo = 0
    WHERE id_producto = ?
");

$stmt->bind_param("i", $idProducto);

if ($stmt->execute()) {

    echo json_encode([
        "ok" => true
    ]);

} else {

    echo json_encode([
        "ok" => false
    ]);

}

$stmt->close();
$conexion->close();
?>