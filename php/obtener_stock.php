<?php
require_once 'conexion.php';

if (isset($_GET["id_detalle"])) {
    $id_detalle = intval($_GET["id_detalle"]);

    $stmt = $conexion->prepare("SELECT stock_actual FROM productos_detalle WHERE id_detalle = ?");
    $stmt->bind_param("i", $id_detalle);
    $stmt->execute();
    $resultado = $stmt->get_result();
    
    if ($fila = $resultado->fetch_assoc()) {
        echo json_encode($fila);
    } else {
        echo json_encode(["stock_actual" => 0]);
    }

    $stmt->close();
    $conexion->close();
}
?>
