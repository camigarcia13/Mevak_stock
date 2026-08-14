<?php

require_once 'conexion.php';

header('Content-Type: application/json');

$producto = $_GET['producto'] ?? '';

$producto = trim($producto);

if ($producto === '') {

    echo json_encode([
        "success" => false,
        "error" => "Producto no especificado"
    ]);

    exit();
}


$productoBusqueda = "%" . $producto . "%";


$query = "
    SELECT
        v.id_venta,
        v.fecha_venta,
        v.total,

        COUNT(DISTINCT vd.id_detalle) AS productos_diferentes,

        SUM(vd.cantidad) AS unidades_vendidas

    FROM ventas v

    INNER JOIN ventas_detalle vd
        ON v.id_venta = vd.id_venta

    INNER JOIN productos p
        ON vd.id_producto = p.id_producto

    WHERE p.nombre_producto LIKE ?

    GROUP BY
        v.id_venta,
        v.fecha_venta,
        v.total

    ORDER BY
        v.fecha_venta DESC
";


$stmt = $conexion->prepare($query);

if (!$stmt) {

    echo json_encode([
        "success" => false,
        "error" => "Error al preparar la consulta"
    ]);

    exit();
}


$stmt->bind_param(
    "s",
    $productoBusqueda
);


$stmt->execute();


$resultado = $stmt->get_result();


$ventas = [];


while ($fila = $resultado->fetch_assoc()) {

    $ventas[] = [

        "id_venta" =>
            $fila["id_venta"],

        "fecha_venta" =>
            $fila["fecha_venta"],

        "total" =>
            $fila["total"],

        "productos_diferentes" =>
            (int) $fila["productos_diferentes"],

        "unidades_vendidas" =>
            (int) $fila["unidades_vendidas"]

    ];

}


echo json_encode([

    "success" => true,

    "producto" => $producto,

    "ventas" => $ventas,

    "cantidad_ventas" =>
        count($ventas)

]);


$stmt->close();

$conexion->close();

?>