<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

try {
    // Verifica se é uma requisição para listar todas as fotos
    if (isset($_GET['operation']) && $_GET['operation'] === 'list') {
        $stmt = $pdo->query("SELECT id, nome_arquivo FROM fotografias ORDER BY id");
        $fotos = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'fotos' => $fotos
        ]);
        exit;
    }

    // Se não for listagem, busca dados de uma foto específica
    $photoId = filter_input(INPUT_GET, 'id', FILTER_VALIDATE_INT);
    $userId = $_SESSION['usuario']['id'] ?? null;

    if (!$photoId) {
        echo json_encode(['success' => false, 'message' => 'ID da foto inválido']);
        exit;
    }

    // Busca dados da foto
    $stmt = $pdo->prepare("SELECT * FROM fotografias WHERE id = ?");
    $stmt->execute([$photoId]);
    $foto = $stmt->fetch();

    if (!$foto) {
        echo json_encode(['success' => false, 'message' => 'Foto não encontrada']);
        exit;
    }

    // Conta total de likes
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ?");
    $stmt->execute([$photoId]);
    $totalLikes = $stmt->fetchColumn();

    // Verifica se o usuário atual curtiu
    $userLiked = false;
    if ($userId) {
        $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
        $stmt->execute([$photoId, $userId]);
        $userLiked = $stmt->fetchColumn() > 0;
    }

    // Conta total de comentários
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM comentarios WHERE id_fotografia = ?");
    $stmt->execute([$photoId]);
    $totalComments = $stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'foto' => $foto,
        'curtidas' => $totalLikes,
        'usuario_curtiu' => $userLiked,
        'comentarios' => $totalComments
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro no servidor: ' . $e->getMessage()
    ]);
}
