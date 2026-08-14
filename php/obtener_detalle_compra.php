<?php
require_once 'conexion.php';

header('Content-Type: application/json');

if (!isset($_GET['id'])) {
    echo json_encode(['error' => 'Compra no especificada']);
    exit();
}

$idCompra = intval($_GET['id']);

$query = "
    SELECT p.nombre_producto, cd.cantidad, cd.precio_costo, pd.color, pd.medida
    FROM compras_detalle cd
    INNER JOIN productos_detalle pd ON cd.id_detalle = pd.id_detalle
    INNER JOIN productos p ON pd.id_producto = p.id_producto
    WHERE cd.id_compra = ?
";

$stmt = $conexion->prepare($query);
$stmt->bind_param("i", $idCompra);
$stmt->execute();
$stmt->bind_result( $nombre_producto, $cantidad, $precio_costo, $color, $medida);


$detalles = [];

while ($stmt->fetch()) {
    $detalles[] = [
        "nombre_producto" => $nombre_producto,
        "cantidad" => $cantidad,
        "precio_costo" => $precio_costo,
        "color" => $color,
        "medida" => $medida
    ];
}

header('Content-Type: application/json');
echo json_encode($detalles);

$stmt->close();
$conexion->close();
?>
