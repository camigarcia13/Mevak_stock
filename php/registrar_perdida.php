<?php
header('Content-Type: application/json');
require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

$id_detalle = $data['id_detalle'];
$cantidad = $data['cantidad'];
$motivo = $data['motivo'] ?? null;

$conexion->begin_transaction();

try {
    // Registrar movimiento
    $stmt = $conexion->prepare("
        INSERT INTO stock_movimientos
        (id_detalle, tipo, cantidad, observacion)
        VALUES (?, 'rotura', ?, ?)
    ");
    $stmt->bind_param("iis", $id_detalle, $cantidad, $motivo);
    $stmt->execute();
    $stmt->close();

    // Descontar stock
    $stmt = $conexion->prepare("
        UPDATE productos_detalle
        SET stock_actual = stock_actual - ?
        WHERE id_detalle = ? AND stock_actual >= ?
    ");
    $stmt->bind_param("iii", $cantidad, $id_detalle, $cantidad);
    $stmt->execute();

    if ($stmt->affected_rows === 0) {
        throw new Exception("Stock insuficiente");
    }

    $stmt->close();
    $conexion->commit();

    echo json_encode(['ok' => true]);

} catch (Exception $e) {
    $conexion->rollback();
    echo json_encode(['ok' => false, 'error' => $e->getMessage()]);
}

$conexion->close();
?>