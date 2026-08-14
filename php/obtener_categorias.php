<?php
require_once 'conexion.php';

// Verifica si se envió un id_categoria por GET
$id_categoria = isset($_GET['id_categoria']) ? intval($_GET['id_categoria']) : null;

if ($id_categoria) {
    // Filtrar por id_categoria
    $stmt = $conexion->prepare("SELECT id_categoria, nombre_categoria FROM categorias WHERE id_categoria = ?");
    $stmt->bind_param("i", $id_categoria);
} else {
    // Si no hay filtro, traer todas las categorías
    $stmt = $conexion->prepare("SELECT id_categoria, nombre_categoria FROM categorias");
}

$stmt->execute();
$resultado = $stmt->get_result();
$categorias = [];

while ($fila = $resultado->fetch_assoc()) {
    $categorias[] = $fila;
}

echo json_encode($categorias);

$stmt->close();
$conexion->close();
?>
