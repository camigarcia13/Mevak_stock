<?php
require_once 'conexion.php';

if (!isset($_GET['id'])) {
    echo json_encode(['error' => 'Proveedor no especificado']);
    exit();
}

$idProveedor = intval($_GET['id']);

// Traer compras y calcular monto total
$query = "
    SELECT c.id_compra, c.fecha_compra, 
           IFNULL(SUM(cd.cantidad * cd.precio_costo), 0) AS monto_total
    FROM compras c
    LEFT JOIN compras_detalle cd ON c.id_compra = cd.id_compra
    WHERE c.id_proveedor = ?
    GROUP BY c.id_compra
    ORDER BY c.fecha_compra DESC
";

$stmt = $conexion->prepare($query);
$stmt->bind_param("i", $idProveedor);
$stmt->execute();
$resultado = $stmt->get_result();

$compras = [];

while ($fila = $resultado->fetch_assoc()) {
    $compras[] = $fila;
}

header('Content-Type: application/json');
echo json_encode($compras);

$stmt->close();
$conexion->close();
?>