<?php
require_once 'conexion.php';

if ($_SERVER["REQUEST_METHOD"] == "POST") {
    $nombre_categoria = $_POST["nombre_c"];

    // verificar si la categoria ya existe
    $verificar = $conexion->prepare("SELECT id_categoria FROM categorias WHERE nombre_categoria = ?");
    $verificar->bind_param("s", $nombre_categoria);
    $verificar->execute();
    $verificar->store_result();

    if ($verificar->num_rows > 0) {
        // si la categoria existe emitir alerta y detener la ejecucion
        $verificar->close();
        $conexion->close();
        echo "<script>alert('La categoría ya existe.'); window.history.back();</script>";
        exit();
    }

    // si no existe, insertar en la base
    $verificar->close();

    $stmt = $conexion->prepare("INSERT INTO categorias(nombre_categoria) VALUES (?)");
    if ($stmt === false) {
        die($conexion->error);
    }
    $stmt->bind_param("s", $nombre_categoria);
    $stmt->execute();
    $stmt->close();

    $conexion->close();

    header("Location: ../index.html");
    exit();
}
?>