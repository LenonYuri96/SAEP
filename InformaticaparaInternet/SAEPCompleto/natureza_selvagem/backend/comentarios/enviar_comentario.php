<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

$fotoId = filter_input(INPUT_POST, 'foto_id', FILTER_VALIDATE_INT);
$texto = filter_input(INPUT_POST, 'texto', FILTER_SANITIZE_STRING);

if (!$fotoId || !$texto || strlen($texto) < 3) {
    echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
    exit;
}

try {
    // Insere o comentário
    $stmt = $pdo->prepare("
        INSERT INTO comentarios (id_fotografia, id_usuario, texto)
        VALUES (?, ?, ?)
    ");
    $stmt->execute([$fotoId, $_SESSION['usuario']['id'], $texto]);

    // Conta o total de comentários
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM comentarios WHERE id_fotografia = ?");
    $stmt->execute([$fotoId]);
    $totalComments = $stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'total_comments' => $totalComments
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao adicionar comentário: ' . $e->getMessage()
    ]);
}
