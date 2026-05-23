<?php
session_start();

$response = ['logado' => false];

if (isset($_SESSION['usuario'])) {
    $response['logado'] = true;
    $response['nome'] = $_SESSION['usuario']['nome'];
}

echo json_encode($response);
