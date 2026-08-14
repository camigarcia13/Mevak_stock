<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$id = $_POST['id_detalle'];
$imagen = $_FILES['imagen'];

$nombre = time() . '_' . basename($imagen['name']);
$ruta = "../uploads/" . $nombre;

if (move_uploaded_file($imagen['tmp_name'], $ruta)) {
    $stmt = $conexion->prepare(
        "UPDATE productos_detalle SET imagen = ? WHERE id_detalle = ?"
    );
    $stmt->bind_param("si", $nombre, $id);
    $ok = $stmt->execute();
    $stmt->close();

    echo json_encode(['ok' => $ok]);
} else {
    echo json_encode(['ok' => false]);
}

$conexion->close();
?>