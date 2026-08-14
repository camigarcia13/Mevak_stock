<?php
require_once 'conexion.php';
header('Content-Type: application/json');

if (!isset($_POST['id'])) {
    echo json_encode(['success' => false]);
    exit();
}

$idCompra = intval($_POST['id']);

/* ===========================
   1️⃣ VALIDAR PLAZO DE ELIMINACIÓN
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

    echo json_encode([
        "success" => false,
        "error" => "Compra no encontrada."
    ]);

    exit;
}

$fechaCompra = new DateTime($fila["fecha_compra"]);
$fechaActual = new DateTime();

$fechaLimite = clone $fechaCompra;
$fechaLimite->modify("+7 days");

if ($fechaActual > $fechaLimite) {

    echo json_encode([
        "success" => false,
        "error" => "El plazo para eliminar la compra ha vencido."
    ]);

    exit;
}

$stmtFecha->close();

// Iniciar transacción
$conexion->begin_transaction();

try {

// Obtener productos y cantidades de la compra

$stmtDetalles = $conexion->prepare("
    SELECT id_detalle, cantidad
    FROM compras_detalle
    WHERE id_compra = ?
");

$stmtDetalles->bind_param("i", $idCompra);
$stmtDetalles->execute();

$resultDetalles = $stmtDetalles->get_result();

$detalles = [];

while ($fila = $resultDetalles->fetch_assoc()) {

    $detalles[] = [
        "id_detalle" => $fila["id_detalle"],
        "cantidad" => $fila["cantidad"]
    ];

}
// BLOQUE 3: Restaurar stock

foreach ($detalles as $item) {

    $stmtStock = $conexion->prepare("
        UPDATE productos_detalle
        SET stock_actual = stock_actual - ?
        WHERE id_detalle = ?
    ");

    $stmtStock->bind_param(
        "ii",
        $item["cantidad"],
        $item["id_detalle"]
    );

    $stmtStock->execute();

    $stmtStock->close();

}
$stmtDetalles->close();

    // Eliminar detalles primero
    $stmt1 = $conexion->prepare("DELETE FROM compras_detalle WHERE id_compra = ?");
    $stmt1->bind_param("i", $idCompra);
  $stmt1->execute();


$stmt2 = $conexion->prepare("DELETE FROM compras WHERE id_compra = ?");
$stmt2->bind_param("i", $idCompra);
$stmt2->execute();


$conexion->commit();


echo json_encode([
    "success" => true
]);

} catch (Exception $e) {

    $conexion->rollback();
    echo json_encode(['success' => false]);
}

$conexion->close();
?>
