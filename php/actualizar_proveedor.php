<?php
header('Content-Type: application/json');
require_once 'conexion.php';

if (!isset($_POST['id'])) {
    echo json_encode(['success' => false]);
    exit();
}

$id = intval($_POST['id']);
$nombre = $_POST['nombre'];
$telefono = $_POST['telefono'];
$direccion = $_POST['direccion'];

$stmt = $conexion->prepare("UPDATE proveedores SET nombre_proveedor = ?, telefono = ?, direccion = ? WHERE id_proveedor = ?");
$stmt->bind_param("sssi", $nombre, $telefono, $direccion, $id);

if ($stmt->execute()) {
    echo json_encode(['success' => true]);
} else {
    echo json_encode(['success' => false]);
}

$stmt->close();
$conexion->close();
?>
