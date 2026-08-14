<?php
require_once 'conexion.php';
header('Content-Type: application/json');

$query = "
    SELECT 
        c.id_compra,
        c.id_proveedor,
        c.fecha_compra,
        p.nombre_proveedor,
        IFNULL(SUM(cd.cantidad * cd.precio_costo), 0) AS monto_total
    FROM compras c
    INNER JOIN proveedores p ON c.id_proveedor = p.id_proveedor
    LEFT JOIN compras_detalle cd ON c.id_compra = cd.id_compra
    GROUP BY c.id_compra
    ORDER BY c.fecha_compra DESC
";

$resultado = $conexion->query($query);

$compras = [];

while ($fila = $resultado->fetch_assoc()) {
    $compras[] = $fila;
}

echo json_encode($compras);
$conexion->close();
?>
