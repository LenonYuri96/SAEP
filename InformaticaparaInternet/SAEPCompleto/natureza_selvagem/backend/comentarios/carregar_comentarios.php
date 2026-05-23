<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

// Verifica se é para retornar a contagem geral ou os comentários de uma foto específica
$fotoId = filter_input(INPUT_GET, 'foto_id', FILTER_VALIDATE_INT);
$contagemGeral = filter_input(INPUT_GET, 'contagem_geral', FILTER_VALIDATE_BOOLEAN);

try {
    if ($contagemGeral) {
        // Retorna a contagem de comentários para todas as fotos
        $stmt = $pdo->query("
            SELECT id_fotografia, COUNT(*) as total_comentarios 
            FROM comentarios 
            GROUP BY id_fotografia
        ");
        $contagens = $stmt->fetchAll(PDO::FETCH_KEY_PAIR);

        echo json_encode([
            'success' => true,
            'data' => $contagens
        ]);
    } else {
        // Retorna os comentários completos para uma foto específica
        if (!$fotoId) {
            echo json_encode(['success' => false, 'message' => 'ID da foto inválido']);
            exit;
        }

        $stmt = $pdo->prepare("
            SELECT c.*, u.nome as nome_usuario 
            FROM comentarios c
            JOIN usuarios u ON c.id_usuario = u.id
            WHERE c.id_fotografia = ?
            ORDER BY c.data DESC
        ");
        $stmt->execute([$fotoId]);
        $comentarios = $stmt->fetchAll(PDO::FETCH_ASSOC);

        echo json_encode([
            'success' => true,
            'comentarios' => $comentarios
        ]);
    }
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao processar comentários: ' . $e->getMessage()
    ]);
}
