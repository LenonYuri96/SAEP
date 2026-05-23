<?php
header('Content-Type: application/json');
require_once '../config/db.php';
session_start();

if (!isset($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];
$usuario_id = $_SESSION['usuario_id'];

if ($method == 'GET') {
    try {
        $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE usuario_id = ? AND tipo = 'like'";
        $stmt = $pdo->prepare($sql_likes);
        $stmt->execute([$usuario_id]);
        $likes = $stmt->fetch()['likes'];

        $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE usuario_id = ? AND tipo = 'dislike'";
        $stmt = $pdo->prepare($sql_deslikes);
        $stmt->execute([$usuario_id]);
        $deslikes = $stmt->fetch()['deslikes'];

        echo json_encode(['likes' => $likes, 'deslikes' => $deslikes]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} elseif ($method == 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['publicacao_id']) || empty($data['tipo'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        $sql_check = "SELECT id, tipo FROM interacoes WHERE usuario_id = ? AND publicacao_id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$usuario_id, $data['publicacao_id']]);
        $interacao = $stmt->fetch();

        if ($interacao) {
            if ($interacao['tipo'] == $data['tipo']) {
                $sql_delete = "DELETE FROM interacoes WHERE id = ?";
                $stmt = $pdo->prepare($sql_delete);
                $stmt->execute([$interacao['id']]);
                echo json_encode(['action' => 'removed']);
            } else {
                $sql_update = "UPDATE interacoes SET tipo = ? WHERE id = ?";
                $stmt = $pdo->prepare($sql_update);
                $stmt->execute([$data['tipo'], $interacao['id']]);
                echo json_encode(['action' => 'updated']);
            }
        } else {
            $sql_insert = "INSERT INTO interacoes (usuario_id, publicacao_id, tipo) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql_insert);
            $stmt->execute([$usuario_id, $data['publicacao_id'], $data['tipo']]);
            echo json_encode(['action' => 'added']);
        }
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
