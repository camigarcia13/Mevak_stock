<?php
require_once 'conexion.php';

if($_SERVER["REQUEST_METHOD"] == "POST") {

        $stmt = $conexion->prepare("INSERT INTO proveedores (nombre_proveedor, telefono, direccion) VALUES (?, ?, ?)");
        if($stmt === false) {
            die($conexion->error);
        }
        $stmt->bind_param("sss", $nombre_proveedor, $telefono, $direccion);

        $nombre_proveedor = $_POST["nombre_p"];
        $telefono = $_POST["telefono"];
        $direccion = $_POST["direccion"];

        $stmt->execute();
        $stmt->close();
        header("Location:../index.html");
    }

$conexion->close();

?>