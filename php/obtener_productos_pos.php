<?php

require_once 'conexion.php';

header('Content-Type: application/json');

$query = "
    SELECT
        p.id_producto,
        p.nombre_producto,
        p.material,
        p.activo,

        d.id_detalle,
        d.color,
        d.medida,
        d.imagen,
        d.stock_actual,
        d.precio_venta,

        pc.id_categoria,
        c.nombre_categoria

    FROM productos p

    INNER JOIN productos_categoria pc
        ON p.id_producto = pc.id_producto

    INNER JOIN categorias c
        ON pc.id_categoria = c.id_categoria

    INNER JOIN productos_detalle d
        ON p.id_producto = d.id_producto

    WHERE p.activo = 1

    ORDER BY p.nombre_producto, d.color, d.medida
";

$resultado = $conexion->query($query);

if (!$resultado) {
    echo json_encode([
        "success" => false,
        "error" => "Error al obtener productos: " . $conexion->error
    ]);
    exit();
}

$productos = [];

while ($fila = $resultado->fetch_assoc()) {

    $idProducto = $fila["id_producto"];

    if (!isset($productos[$idProducto])) {

    $productos[$idProducto] = [
        "id_producto" => $idProducto,
        "nombre_producto" => $fila["nombre_producto"],
        "material" => $fila["material"],
        "imagen" => $fila["imagen"],
        "id_categoria" => $fila["id_categoria"],
        "nombre_categoria" => $fila["nombre_categoria"],
        "variaciones" => []
    ];
}

    $productos[$idProducto]["variaciones"][] = [
        "id_detalle" => $fila["id_detalle"],
        "color" => $fila["color"],
        "medida" => $fila["medida"],
        "stock_actual" => $fila["stock_actual"],
        "precio_venta" => $fila["precio_venta"],
        "imagen" => $fila["imagen"]
    ];
}

echo json_encode([
    "success" => true,
    "productos" => array_values($productos)
]);

$conexion->close();

?>