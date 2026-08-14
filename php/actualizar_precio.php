<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

$id = $data['id_detalle'];
$precio = $data['precio_venta'];

$stmt = $conexion->prepare(
    "UPDATE productos_detalle SET precio_venta = ? WHERE id_detalle = ?"
);
$stmt->bind_param("di", $precio, $id);

$ok = $stmt->execute();

echo json_encode(['ok' => $ok]);

$stmt->close();
$conexion->close();
?>