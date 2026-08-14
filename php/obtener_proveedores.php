<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$query = "SELECT id_proveedor, nombre_proveedor, telefono, direccion FROM proveedores";
$resultado = $conexion->query($query);

if (!$resultado) {
    echo json_encode([
        'error' => true,
        'mensaje' => 'Error al consultar la base de datos'
    ]);
    exit();
}

$proveedores = [];

while ($fila = $resultado->fetch_assoc()) {
    $proveedores[] = $fila;
}

echo json_encode($proveedores);
$conexion->close();

?>
