<?php
require_once 'conexion.php';
header('Content-Type: application/json');

$idCompra = intval($_GET['id']);

$query = "
SELECT 
    c.fecha_compra,
    cd.id_detalle,
    cd.cantidad,
    cd.precio_costo,
    p.nombre_producto,
    pd.color,
    pd.medida
FROM compras c
JOIN compras_detalle cd ON c.id_compra = cd.id_compra
JOIN productos_detalle pd ON cd.id_detalle = pd.id_detalle
JOIN productos p ON pd.id_producto = p.id_producto
WHERE c.id_compra = ?
";

$stmt = $conexion->prepare($query);
$stmt->bind_param("i", $idCompra);
$stmt->execute();
$resultado = $stmt->get_result();

$datos = [];

while ($fila = $resultado->fetch_assoc()) {
    $datos[] = $fila;
}

echo json_encode($datos);

$stmt->close();
$conexion->close();
?>
