<?php

header('Content-Type: application/json');

require_once 'conexion.php';


/*
==========================================
OBTENER ID DE VENTA
==========================================
*/

$idVenta = isset($_GET['id_venta'])
    ? intval($_GET['id_venta'])
    : 0;


if ($idVenta <= 0) {

    echo json_encode([
        "success" => false,
        "error" => "ID de venta inválido."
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

        vd.id_detalle,
        vd.cantidad,
        vd.precio_venta,

        p.id_producto,
        p.nombre_producto,
        p.material,

        d.color,
        d.medida,
        d.imagen

    FROM ventas v

    INNER JOIN ventas_detalle vd
        ON v.id_venta = vd.id_venta

    INNER JOIN productos p
        ON vd.id_producto = p.id_producto

    INNER JOIN productos_detalle d
        ON vd.id_detalle = d.id_detalle

    WHERE v.id_venta = ?

    ORDER BY
        p.nombre_producto,
        d.color,
        d.medida
";


$stmt = $conexion->prepare($sql);


if (!$stmt) {

    echo json_encode([
        "success" => false,
        "error" => "No se pudo preparar la consulta."
    ]);

    exit();
}


$stmt->bind_param("i", $idVenta);


if (!$stmt->execute()) {

    echo json_encode([
        "success" => false,
        "error" => "No se pudo obtener el detalle de la venta."
    ]);

    $stmt->close();
    $conexion->close();

    exit();
}


$resultado = $stmt->get_result();


/*
==========================================
VERIFICAR SI EXISTE LA VENTA
==========================================
*/

if ($resultado->num_rows === 0) {

    echo json_encode([
        "success" => false,
        "error" => "No se encontró la venta solicitada."
    ]);

    $stmt->close();
    $conexion->close();

    exit();
}


/*
==========================================
ARMAR RESPUESTA
==========================================
*/

$detalles = [];

$venta = null;


while ($fila = $resultado->fetch_assoc()) {

    /*
    --------------------------------------
    INFORMACIÓN GENERAL DE LA VENTA
    --------------------------------------
    */

    if ($venta === null) {

        $venta = [

            "id_venta" =>
                (int)$fila["id_venta"],

            "fecha_venta" =>
                $fila["fecha_venta"],

            "total" =>
                (float)$fila["total"]

        ];

    }


    /*
    --------------------------------------
    CALCULAR SUBTOTAL
    --------------------------------------
    */

    $cantidad =
        (int)$fila["cantidad"];

    $precioVenta =
        (float)$fila["precio_venta"];

    $subtotal =
        $cantidad * $precioVenta;


    /*
    --------------------------------------
    AGREGAR PRODUCTO
    --------------------------------------
    */

    $detalles[] = [

        "id_detalle" =>
            (int)$fila["id_detalle"],

        "id_producto" =>
            (int)$fila["id_producto"],

        "nombre_producto" =>
            $fila["nombre_producto"],

        "material" =>
            $fila["material"],

        "color" =>
            $fila["color"],

        "medida" =>
            $fila["medida"],

        "imagen" =>
            $fila["imagen"],

        "cantidad" =>
            $cantidad,

        "precio_venta" =>
            $precioVenta,

        "subtotal" =>
            $subtotal

    ];

}


/*
==========================================
RESPUESTA
==========================================
*/

echo json_encode([

    "success" => true,

    "venta" => $venta,

    "detalles" => $detalles

]);


$stmt->close();

$conexion->close();

?>