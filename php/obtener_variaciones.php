<?php
require_once 'conexion.php';

$id_producto = intval($_GET["id_producto"]);

$stmt = $conexion->prepare("
    SELECT
        pd.id_detalle,
        pd.color,
        pd.medida,
        pd.precio_venta,
        pd.stock_actual
    FROM productos_detalle pd
    INNER JOIN productos p
        ON pd.id_producto = p.id_producto
    WHERE pd.id_producto = ?
    AND p.activo = 1
");

$stmt->bind_param("i", $id_producto);
$stmt->execute();

$resultado = $stmt->get_result();

$variaciones = [];

while ($fila = $resultado->fetch_assoc()) {
    $variaciones[] = $fila;
}

echo json_encode($variaciones);

$stmt->close();
$conexion->close();
?>