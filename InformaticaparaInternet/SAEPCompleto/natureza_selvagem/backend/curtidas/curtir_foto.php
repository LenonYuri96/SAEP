<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

$data = json_decode(file_get_contents('php://input'), true);
$fotoId = filter_var($data['foto_id'] ?? null, FILTER_VALIDATE_INT);
$usuarioId = $_SESSION['usuario']['id'];

if (!$fotoId) {
    echo json_encode(['success' => false, 'message' => 'ID da foto inválido']);
    exit;
}

try {
    // Verifica se a foto existe
    $stmt = $pdo->prepare("SELECT id FROM fotografias WHERE id = ?");
    $stmt->execute([$fotoId]);
    if (!$stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Foto não encontrada']);
        exit;
    }

    // Verifica se já curtiu
    $stmt = $pdo->prepare("SELECT id FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
    $stmt->execute([$fotoId, $usuarioId]);
    $jaCurtiu = $stmt->fetch();

    if ($jaCurtiu) {
        // Remove like
        $stmt = $pdo->prepare("DELETE FROM curtidas WHERE id = ?");
        $stmt->execute([$jaCurtiu['id']]);
        $acao = 'removido';
    } else {
        // Adiciona like
        $stmt = $pdo->prepare("INSERT INTO curtidas (id_fotografia, id_usuario) VALUES (?, ?)");
        $stmt->execute([$fotoId, $usuarioId]);
        $acao = 'adicionado';
    }

    // Conta total de likes
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ?");
    $stmt->execute([$fotoId]);
    $totalLikes = $stmt->fetchColumn();

    // Verifica estado atual do like do usuário
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
    $stmt->execute([$fotoId, $usuarioId]);
    $usuarioCurtiu = $stmt->fetchColumn() > 0;

    echo json_encode([
        'success' => true,
        'acao' => $acao,
        'total_likes' => $totalLikes,
        'usuario_curtiu' => $usuarioCurtiu,
        'foto_id' => $fotoId
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro no servidor: ' . $e->getMessage()
    ]);
}
