<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$sql = "
SELECT
    d.id_detalle,
    d.id_producto,
    p.nombre_producto,
    p.material,
    p.activo,
    d.color,
    d.medida,
    d.imagen,
    d.stock_actual,
    d.precio_costo_actual,
    d.precio_venta,
    c.nombre_categoria

FROM productos_detalle d
JOIN productos p ON d.id_producto = p.id_producto
LEFT JOIN productos_categoria pc ON p.id_producto = pc.id_producto
LEFT JOIN categorias c ON pc.id_categoria = c.id_categoria
ORDER BY p.nombre_producto, d.color
";

$resultado = $conexion->query($sql);

if (!$resultado) {
    echo json_encode([
        'error' => true,
        'mensaje' => 'Error al consultar productos'
    ]);
    exit();
}

$productos = [];

while ($fila = $resultado->fetch_assoc()) {
    $productos[] = $fila;
}

echo json_encode($productos);
$conexion->close();
?>
