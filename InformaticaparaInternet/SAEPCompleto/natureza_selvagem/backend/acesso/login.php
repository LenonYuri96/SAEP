<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require '../db/conexao.php';

    $telefone = $_POST['telefone'] ?? '';
    $senha = $_POST['senha'] ?? '';

    $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE telefone = ?");
    $stmt->execute([$telefone]);
    $usuario = $stmt->fetch();

    if ($usuario && password_verify($senha, $usuario['senha'])) {
        $_SESSION['usuario'] = [
            'id' => $usuario['id'],
            'nome' => $usuario['nome'],
            'telefone' => $usuario['telefone']
        ];
        echo json_encode(['success' => true]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Telefone ou senha incorretos'
        ]);
    }
    exit;
}
