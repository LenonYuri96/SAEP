<?php
header('Content-Type: application/json');
require_once '../config/db.php';
session_start();

if ($_SERVER['REQUEST_METHOD'] != 'GET' && !isset($_SESSION['usuario_id'])) {
    http_response_code(401);
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'POST') {
    $input = file_get_contents('php://input');
    if (strpos($input, '_method') !== false) {
        parse_str($input, $_REQUEST);
        if (isset($_REQUEST['_method'])) {
            $method = strtoupper($_REQUEST['_method']);
        }
    }
}

if ($method == 'GET') {
    if (empty($_GET['publicacao_id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID da publicação não fornecido']);
        exit;
    }

    try {
        $sql = "SELECT c.*, u.nome as usuario_nome, u.foto_perfil as usuario_foto 
                FROM comentarios c
                JOIN usuarios u ON c.usuario_id = u.id
                WHERE c.publicacao_id = ?
                ORDER BY c.created_at DESC";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_GET['publicacao_id']]);
        echo json_encode($stmt->fetchAll());
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} elseif ($method == 'POST' && empty($_REQUEST['_method'])) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (empty($data['publicacao_id']) || empty($data['texto'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        $sql = "INSERT INTO comentarios (usuario_id, publicacao_id, texto) VALUES (?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_SESSION['usuario_id'], $data['publicacao_id'], $data['texto']]);
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} elseif ($method == 'PUT' || ($method == 'POST' && isset($_REQUEST['_method']) && $_REQUEST['_method'] == 'PUT')) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($_REQUEST['_method'])) {
        $data = $_REQUEST;
    }

    if (empty($data['id']) || empty($data['texto'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        $sql_check = "SELECT usuario_id FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$data['id']]);
        $comentario = $stmt->fetch();

        if (!$comentario || $comentario['usuario_id'] != $_SESSION['usuario_id']) {
            http_response_code(403);
            echo json_encode(['error' => 'Permissão negada']);
            exit;
        }

        $sql_update = "UPDATE comentarios SET texto = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql_update);
        $stmt->execute([$data['texto'], $data['id']]);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} elseif ($method == 'DELETE' || ($method == 'POST' && isset($_REQUEST['_method']) && $_REQUEST['_method'] == 'DELETE')) {
    $data = json_decode(file_get_contents('php://input'), true);

    if (isset($_REQUEST['_method'])) {
        $data = $_REQUEST;
    }

    if (empty($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID do comentário não fornecido']);
        exit;
    }

    try {
        $sql_check = "SELECT usuario_id FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$data['id']]);
        $comentario = $stmt->fetch();

        if (!$comentario || $comentario['usuario_id'] != $_SESSION['usuario_id']) {
            http_response_code(403);
            echo json_encode(['error' => 'Permissão negada']);
            exit;
        }

        $sql_delete = "DELETE FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_delete);
        $stmt->execute([$data['id']]);
        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor']);
    }
} else {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
}
