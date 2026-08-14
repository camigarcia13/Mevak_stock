<?php
require_once 'conexion.php';

if (isset($_GET['id_categoria']) && is_numeric($_GET['id_categoria'])) {
    $id_categoria = intval($_GET['id_categoria']); // Convertir a número entero seguro

    $stmt = $conexion->prepare("SELECT p.id_producto, p.nombre_producto
FROM productos AS p
JOIN productos_categoria AS pc
    ON p.id_producto = pc.id_producto
WHERE pc.id_categoria = ?
AND p.activo = 1;");
    $stmt->bind_param("i", $id_categoria);
    $stmt->execute();
    $result = $stmt->get_result();

    $productos = [];
    while ($row = $result->fetch_assoc()) {
        $productos[] = $row;
    }

    echo json_encode($productos);
} else {
    echo json_encode([]); // Si no se recibe una categoría válida, devolver un array vacío
}

$conexion->close();
?>
