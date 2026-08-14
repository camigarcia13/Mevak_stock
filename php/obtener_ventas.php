<?php

header('Content-Type: application/json');

require_once 'conexion.php';


/*
==========================================
OBTENER FECHA
==========================================
*/

$fecha = $_GET['fecha'] ?? date('Y-m-d');


/*
==========================================
VALIDAR FECHA
==========================================
*/

$fechaValida = DateTime::createFromFormat('Y-m-d', $fecha);

if (!$fechaValida || $fechaValida->format('Y-m-d') !== $fecha) {

    echo json_encode([
        "success" => false,
        "error" => "Fecha inválida."
    ]);

    exit();
}


/*
==========================================
CONSULTA
==========================================
*/

$sql = "
    SELECT
        v.id_venta,
        v.fecha_venta,
        v.total,

        COUNT(DISTINCT vd.id_detalle) AS productos_diferentes,

        COALESCE(
            SUM(vd.cantidad),
            0
        ) AS unidades_vendidas

    FROM ventas v

    LEFT JOIN ventas_detalle vd
        ON v.id_venta = vd.id_venta

    WHERE DATE(v.fecha_venta) = ?

    GROUP BY
        v.id_venta,
        v.fecha_venta,
        v.total

    ORDER BY
        v.fecha_venta DESC
";


$stmt = $conexion->prepare($sql);


if (!$stmt) {

    echo json_encode([
        "success" => false,
        "error" => "No se pudo preparar la consulta."
    ]);

    exit();
}


$stmt->bind_param("s", $fecha);


if (!$stmt->execute()) {

    echo json_encode([
        "success" => false,
        "error" => "No se pudieron obtener las ventas."
    ]);

    $stmt->close();
    $conexion->close();

    exit();
}


$resultado = $stmt->get_result();


/*
==========================================
ARMAR RESPUESTA
==========================================
*/

$ventas = [];

$facturacionTotal = 0;


while ($fila = $resultado->fetch_assoc()) {

    $ventas[] = [

        "id_venta" => (int)$fila["id_venta"],

        "fecha_venta" => $fila["fecha_venta"],

        "total" => (float)$fila["total"],

        "productos_diferentes" =>
            (int)$fila["productos_diferentes"],

        "unidades_vendidas" =>
            (int)$fila["unidades_vendidas"]

    ];


    $facturacionTotal +=
        (float)$fila["total"];
}


/*
==========================================
RESPUESTA
==========================================
*/

echo json_encode([

    "success" => true,

    "fecha" => $fecha,

    "ventas" => $ventas,

    "cantidad_ventas" => count($ventas),

    "facturacion_total" => $facturacionTotal

]);


$stmt->close();

$conexion->close();

?>