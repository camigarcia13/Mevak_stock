<?php
require_once 'conexion.php';
header('Content-Type: application/json');


$data = json_decode(file_get_contents("php://input"), true);

$idCompra = intval($data['id_compra']);
$fecha = $data['fecha'];
$detalles = $data['detalles'];

/* ===========================
   CALCULAR NUEVO TOTAL
=========================== */

$total = 0;

foreach ($detalles as $item) {

    $total +=
        $item["cantidad"] *
        $item["precio_costo"];

}

/* ===========================
   1️⃣ VALIDAR PLAZO DE EDICIÓN
=========================== */

$stmtFecha = $conexion->prepare("
    SELECT fecha_compra 
    FROM compras 
    WHERE id_compra = ?
");
$stmtFecha->bind_param("i", $idCompra);
$stmtFecha->execute();
$result = $stmtFecha->get_result();
$fila = $result->fetch_assoc();

if (!$fila) {
    echo json_encode(["success" => false, "error" => "Compra no encontrada"]);
    exit;
}

$fechaCompra = new DateTime($fila['fecha_compra']);
$fechaActual = new DateTime();

$fechaLimite = clone $fechaCompra;
$fechaLimite->modify('+7 days');


if ($fechaActual > $fechaLimite) {
    echo json_encode([
        "success" => false,
        "error" => "Plazo de edición vencido."
    ]);
    exit;
}

/* ===========================
   2️⃣ SI PASA VALIDACIÓN, EDITAR
=========================== */

$conexion->begin_transaction();

$stmtCantidadAnterior = $conexion->prepare("
    SELECT cantidad
    FROM compras_detalle
    WHERE id_compra = ?
      AND id_detalle = ?
");

$stmtDetalle = $conexion->prepare("
    UPDATE compras_detalle
    SET cantidad = ?, precio_costo = ?
    WHERE id_compra = ? AND id_detalle = ?
");

$stmtStock = $conexion->prepare("
    UPDATE productos_detalle
    SET stock_actual = stock_actual + ?
    WHERE id_detalle = ?
");

$stmtPrecio = $conexion->prepare("
    UPDATE productos_detalle
    SET precio_costo_actual = ?
    WHERE id_detalle = ?
");

$stmtCompra = $conexion->prepare("
    UPDATE compras
    SET fecha_compra = ?, total = ?
    WHERE id_compra = ?
");

try {

    $stmtCompra->bind_param(
    "sdi",
    $fecha,
    $total,
    $idCompra
);

$stmtCompra->execute();

    // Acá deberías agregar la lógica de ajuste de stock con diferencia 👈
    foreach ($detalles as $item) {
        $idDetalle = $item["id_detalle"];
    $cantidad = $item["cantidad"];
    $precioCosto = $item["precio_costo"];

    $stmtCantidadAnterior->bind_param(
        "ii",
        $idCompra,
        $idDetalle
    );

    $stmtCantidadAnterior->execute();

    $resultado = $stmtCantidadAnterior->get_result();

    $filaAnterior = $resultado->fetch_assoc();

    $cantidadAnterior = $filaAnterior["cantidad"];

    $diferencia = $cantidad - $cantidadAnterior;

$stmtDetalle->bind_param(
    "idii",
    $cantidad,
    $precioCosto,
    $idCompra,
    $idDetalle
);

$stmtDetalle->execute();

$stmtStock->bind_param(
    "ii",
    $diferencia,
    $idDetalle
);

$stmtStock->execute();

$stmtPrecio->bind_param(
    "di",
    $precioCosto,
    $idDetalle
);

$stmtPrecio->execute();
    }

    $conexion->commit();

echo json_encode(["success" => true]);

} catch (Exception $e) {

    $conexion->commit();

echo json_encode([
    "success" => true
]);
}


$conexion->close();
?>
