<?php
header('Content-Type: application/json');
require_once '../config/db.php';
session_start();

$method = $_SERVER['REQUEST_METHOD'];

if ($method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['email']) || empty($data['senha'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Email e senha são obrigatórios']);
        exit;
    }

    try {
        $sql = "SELECT id, nome, foto_perfil, senha FROM usuarios WHERE email = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$data['email']]);
        $usuario = $stmt->fetch();

        if ($usuario && $usuario['senha'] == $data['senha']) {
            $_SESSION['usuario_id'] = $usuario['id'];
            $_SESSION['usuario_nome'] = $usuario['nome'];
            $_SESSION['usuario_foto'] = $usuario['foto_perfil'];

            echo json_encode([
                'success' => true,
                'usuario' => [
                    'id' => $usuario['id'],
                    'nome' => $usuario['nome'],
                    'foto_perfil' => $usuario['foto_perfil']
                ]
            ]);
        } else {
            http_response_code(401);
            echo json_encode(['error' => 'Credenciais inválidas']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} elseif ($method == 'DELETE') {
    session_unset();
    session_destroy();
    echo json_encode(['success' => true]);
} elseif ($method == 'GET') {
    if (isset($_SESSION['usuario_id'])) {
        echo json_encode([
            'authenticated' => true,
            'usuario' => [
                'id' => $_SESSION['usuario_id'],
                'nome' => $_SESSION['usuario_nome'],
                'foto_perfil' => $_SESSION['usuario_foto']
            ]
        ]);
    } else {
        echo json_encode(['authenticated' => false]);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
