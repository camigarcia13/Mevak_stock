<?php

header('Content-Type: application/json');

require_once 'conexion.php';

$data = json_decode(file_get_contents("php://input"), true);

if (!$data || !isset($data['carrito']) || !is_array($data['carrito'])) {

    echo json_encode([
        "success" => false,
        "error" => "Datos de venta inválidos."
    ]);

    exit();
}

$carrito = $data['carrito'];

if (count($carrito) === 0) {

    echo json_encode([
        "success" => false,
        "error" => "El carrito está vacío."
    ]);

    exit();
}


$conexion->begin_transaction();

try {

    /*
    ==========================================
    1. CALCULAR TOTAL
    ==========================================
    */

    $total = 0;

    foreach ($carrito as $producto) {

        if (
            !isset($producto['id_detalle']) ||
            !isset($producto['cantidad']) ||
            !isset($producto['precio_venta'])
        ) {
            throw new Exception("Datos de producto incompletos.");
        }

        $cantidad = intval($producto['cantidad']);
        $precioVenta = floatval($producto['precio_venta']);

        if ($cantidad <= 0) {
            throw new Exception("Cantidad inválida.");
        }

        if ($precioVenta < 0) {
            throw new Exception("Precio inválido.");
        }

        $total += $cantidad * $precioVenta;
    }


    /*
    ==========================================
    2. CREAR LA VENTA
    ==========================================
    */

    $stmtVenta = $conexion->prepare("
        INSERT INTO ventas (fecha_venta, total)
        VALUES (NOW(), ?)
    ");

    if (!$stmtVenta) {
        throw new Exception("No se pudo preparar la venta.");
    }

    $stmtVenta->bind_param("d", $total);

    if (!$stmtVenta->execute()) {
        throw new Exception("No se pudo registrar la venta.");
    }

    $idVenta = $conexion->insert_id;

    $stmtVenta->close();


    /*
    ==========================================
    3. PREPARAR DETALLE DE VENTA
    ==========================================
    */

    $stmtDetalle = $conexion->prepare("
    INSERT INTO ventas_detalle
    (id_venta, id_producto, id_detalle, cantidad, precio_venta)
    VALUES (?, ?, ?, ?, ?)
");

    if (!$stmtDetalle) {
        throw new Exception("No se pudo preparar el detalle de venta.");
    }


    /*
    ==========================================
    4. PREPARAR ACTUALIZACIÓN DE STOCK
    ==========================================
    */

    $stmtStock = $conexion->prepare("
        UPDATE productos_detalle
        SET stock_actual = stock_actual - ?
        WHERE id_detalle = ?
        AND stock_actual >= ?
    ");

    if (!$stmtStock) {
        throw new Exception("No se pudo preparar la actualización de stock.");
    }


    /*
    ==========================================
    5. PROCESAR PRODUCTOS
    ==========================================
    */

    foreach ($carrito as $producto) {

        $idDetalle = intval($producto['id_detalle']);
        $cantidad = intval($producto['cantidad']);
        $precioVenta = floatval($producto['precio_venta']);
        $idProducto = intval($producto['id_producto']);

        /*
        Primero verificamos y descontamos stock
        */

        $stmtStock->bind_param(
            "iii",
            $cantidad,
            $idDetalle,
            $cantidad
        );

        if (!$stmtStock->execute()) {
            throw new Exception("Error al actualizar el stock.");
        }

        /*
        Si no se modificó ninguna fila,
        significa que no había stock suficiente.
        */

        if ($stmtStock->affected_rows === 0) {

            throw new Exception(
                "Stock insuficiente para uno de los productos."
            );
        }


        /*
        Registrar detalle de venta
        */

        $stmtDetalle->bind_param(
    "iiiid",
    $idVenta,
    $idProducto,
    $idDetalle,
    $cantidad,
    $precioVenta
);

        if (!$stmtDetalle->execute()) {
            throw new Exception(
                "No se pudo registrar el detalle de venta."
            );
        }
    }


    /*
    ==========================================
    6. CERRAR STATEMENTS
    ==========================================
    */

    $stmtDetalle->close();
    $stmtStock->close();


    /*
    ==========================================
    7. CONFIRMAR TRANSACCIÓN
    ==========================================
    */

    $conexion->commit();


    echo json_encode([
        "success" => true,
        "id_venta" => $idVenta,
        "total" => $total
    ]);


} catch (Exception $e) {

    /*
    ==========================================
    SI ALGO FALLA → DESHACER TODO
    ==========================================
    */

    $conexion->rollback();

    echo json_encode([
        "success" => false,
        "error" => $e->getMessage()
    ]);
}


$conexion->close();

?>