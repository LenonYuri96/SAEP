<?php
header('Content-Type: application/json');
require_once '../config/db.php';
session_start();

$method = $_SERVER['REQUEST_METHOD'];

if ($method != 'GET') {
    http_response_code(405);
    echo json_encode(['error' => 'Método não permitido']);
    exit;
}

try {
    if (isset($_GET['id'])) {
        $sql = "SELECT p.*, e.nome as empresa_nome, e.logo as empresa_logo
                FROM publicacoes p
                JOIN empresas e ON p.empresa_id = e.id
                WHERE p.id = ?";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_GET['id']]);
        $publicacao = $stmt->fetch();

        if ($publicacao) {
            $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE publicacao_id = ? AND tipo = 'like'";
            $stmt = $pdo->prepare($sql_likes);
            $stmt->execute([$_GET['id']]);
            $publicacao['likes'] = $stmt->fetch()['likes'];

            $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE publicacao_id = ? AND tipo = 'dislike'";
            $stmt = $pdo->prepare($sql_deslikes);
            $stmt->execute([$_GET['id']]);
            $publicacao['deslikes'] = $stmt->fetch()['deslikes'];

            $sql_comentarios = "SELECT COUNT(*) as comentarios FROM comentarios WHERE publicacao_id = ?";
            $stmt = $pdo->prepare($sql_comentarios);
            $stmt->execute([$_GET['id']]);
            $publicacao['comentarios'] = $stmt->fetch()['comentarios'];

            if (isset($_SESSION['usuario_id'])) {
                $sql_interacao = "SELECT tipo FROM interacoes WHERE publicacao_id = ? AND usuario_id = ?";
                $stmt = $pdo->prepare($sql_interacao);
                $stmt->execute([$_GET['id'], $_SESSION['usuario_id']]);
                $interacao = $stmt->fetch();
                $publicacao['user_interaction'] = $interacao ? $interacao['tipo'] : null;
            }

            echo json_encode($publicacao);
        } else {
            http_response_code(404);
            echo json_encode(['error' => 'Publicação não encontrada']);
        }
    } else {
        $sql = "SELECT p.*, e.nome as empresa_nome, e.logo as empresa_logo
                FROM publicacoes p
                JOIN empresas e ON p.empresa_id = e.id
                ORDER BY p.created_at DESC";
        $publicacoes = $pdo->query($sql)->fetchAll();

        foreach ($publicacoes as &$pub) {
            $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE publicacao_id = ? AND tipo = 'like'";
            $stmt = $pdo->prepare($sql_likes);
            $stmt->execute([$pub['id']]);
            $pub['likes'] = $stmt->fetch()['likes'];

            $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE publicacao_id = ? AND tipo = 'dislike'";
            $stmt = $pdo->prepare($sql_deslikes);
            $stmt->execute([$pub['id']]);
            $pub['deslikes'] = $stmt->fetch()['deslikes'];

            $sql_comentarios = "SELECT COUNT(*) as comentarios FROM comentarios WHERE publicacao_id = ?";
            $stmt = $pdo->prepare($sql_comentarios);
            $stmt->execute([$pub['id']]);
            $pub['comentarios'] = $stmt->fetch()['comentarios'];

            if (isset($_SESSION['usuario_id'])) {
                $sql_interacao = "SELECT tipo FROM interacoes WHERE publicacao_id = ? AND usuario_id = ?";
                $stmt = $pdo->prepare($sql_interacao);
                $stmt->execute([$pub['id'], $_SESSION['usuario_id']]);
                $interacao = $stmt->fetch();
                $pub['user_interaction'] = $interacao ? $interacao['tipo'] : null;
            }
        }

        echo json_encode($publicacoes);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['error' => 'Erro no servidor']);
}
