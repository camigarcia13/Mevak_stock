<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

$idProducto = intval($data["id_producto"]);

$stmt = $conexion->prepare("
    UPDATE productos
    SET activo = 1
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