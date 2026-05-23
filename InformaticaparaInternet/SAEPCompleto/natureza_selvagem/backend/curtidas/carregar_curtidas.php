<?php
// backend/curtidas/carregar_curtidas.php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

// Verifica se o usuário está logado
$usuarioLogado = isset($_SESSION['usuario']);
$usuarioId = $usuarioLogado ? $_SESSION['usuario']['id'] : null;

try {
    // Busca todas as fotos
    $stmtFotos = $pdo->query("SELECT id FROM fotografias");
    $fotos = $stmtFotos->fetchAll(PDO::FETCH_COLUMN);

    $resultados = [];

    foreach ($fotos as $fotoId) {
        // Conta o total de likes para cada foto
        $stmtLikes = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ?");
        $stmtLikes->execute([$fotoId]);
        $totalLikes = $stmtLikes->fetchColumn();

        // Verifica se o usuário logado curtiu a foto
        $usuarioCurtiu = false;
        if ($usuarioLogado) {
            $stmtUserLike = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
            $stmtUserLike->execute([$fotoId, $usuarioId]);
            $usuarioCurtiu = $stmtUserLike->fetchColumn() > 0;
        }

        $resultados[$fotoId] = [
            'total_likes' => $totalLikes,
            'usuario_curtiu' => $usuarioCurtiu
        ];
    }

    echo json_encode([
        'success' => true,
        'data' => $resultados
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao carregar curtidas: ' . $e->getMessage()
    ]);
}
