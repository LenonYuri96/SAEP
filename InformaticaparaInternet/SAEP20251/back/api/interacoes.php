<?php

/**
 * Arquivo interacoes.php - API de Interações (Likes/Dislikes)
 * Responsável por: gerenciar likes/dislikes e fornecer estatísticas de interações do usuário
 * Endpoints:
 * - GET /interacoes.php (obter estatísticas do usuário)
 * - POST /interacoes.php (adicionar/atualizar/remover like/dislike)
 */

// Configura o cabeçalho para retornar JSON
header('Content-Type: application/json');

// Inclui o arquivo de configuração do banco de dados
require_once '../config/db.php';

// Inicia a sessão PHP para verificar autenticação
session_start();

/**
 * Middleware de autenticação
 * Bloqueia requisições se usuário não estiver logado
 */
if (!isset($_SESSION['usuario_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Usuário não autenticado']);
    exit;
}

// Obtém o ID do usuário da sessão
$usuario_id = $_SESSION['usuario_id'];

// Obtém o método HTTP da requisição
$method = $_SERVER['REQUEST_METHOD'];

/**
 * GET - Obter estatísticas de interações do usuário
 * Retorna: {likes: X, dislikes: Y}
 */
if ($method == 'GET') {
    try {
        // Query para contar likes do usuário
        $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE usuario_id = ? AND tipo = 'like'";
        $stmt = $pdo->prepare($sql_likes);
        $stmt->execute([$usuario_id]);
        $likes = $stmt->fetch()['likes'];

        // Query para contar dislikes do usuário
        $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE usuario_id = ? AND tipo = 'dislike'";
        $stmt = $pdo->prepare($sql_deslikes);
        $stmt->execute([$usuario_id]);
        $deslikes = $stmt->fetch()['deslikes'];

        // Retorna as estatísticas em formato JSON
        echo json_encode([
            'likes' => (int)$likes,
            'deslikes' => (int)$deslikes
        ]);

        // Verifica interação do usuário em uma publicação específica
        $sql_user_interaction = "SELECT tipo FROM interacoes WHERE publicacao_id = ? AND usuario_id = ?";
        $stmt_user = $pdo->prepare($sql_user_interaction);
        $stmt_user->execute([$pub['id'], $_SESSION['usuario_id']]);
        $user_interaction = $stmt_user->fetch();
        $pub['user_interaction'] = $user_interaction ? $user_interaction['tipo'] : null;
    } catch (PDOException $e) {
        http_response_code(500); // Internal Server Error
        echo json_encode(['error' => 'Erro no servidor']);
    }
}

/**
 * POST - Gerenciar interações (like/dislike)
 * Body: {publicacao_id: X, tipo: "like"/"dislike"}
 * Retorna: {action: "added"/"updated"/"removed"}
 */
elseif ($method == 'POST') {
    // Lê e decodifica o JSON do corpo da requisição
    $data = json_decode(file_get_contents('php://input'), true);

    // Valida campos obrigatórios
    if (empty($data['publicacao_id']) || empty($data['tipo'])) {
        http_response_code(400); // Bad Request
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        // Verifica se já existe uma interação para esta publicação e usuário
        $sql_check = "SELECT id, tipo FROM interacoes WHERE usuario_id = ? AND publicacao_id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$usuario_id, $data['publicacao_id']]);
        $interacao = $stmt->fetch();

        // Se já existe uma interação
        if ($interacao) {
            // Se for do mesmo tipo, remove a interação
            if ($interacao['tipo'] == $data['tipo']) {
                $sql_delete = "DELETE FROM interacoes WHERE id = ?";
                $stmt = $pdo->prepare($sql_delete);
                $stmt->execute([$interacao['id']]);
                echo json_encode(['action' => 'removed']);
            }
            // Se for de tipo diferente, atualiza a interação
            else {
                $sql_update = "UPDATE interacoes SET tipo = ? WHERE id = ?";
                $stmt = $pdo->prepare($sql_update);
                $stmt->execute([$data['tipo'], $interacao['id']]);
                echo json_encode(['action' => 'updated']);
            }
        }
        // Se não existe interação, cria uma nova
        else {
            $sql_insert = "INSERT INTO interacoes (usuario_id, publicacao_id, tipo) VALUES (?, ?, ?)";
            $stmt = $pdo->prepare($sql_insert);
            $stmt->execute([$usuario_id, $data['publicacao_id'], $data['tipo']]);
            echo json_encode(['action' => 'added']);
        }
    } catch (PDOException $e) {
        http_response_code(500); // Internal Server Error
        echo json_encode(['error' => 'Erro no servidor']);
    }
}

/**
 * Método não permitido
 * Retorna erro para métodos HTTP não suportados
 */
else {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['error' => 'Método não permitido']);
}

/**
 * Funcionamento Geral:
 * 
 * 1. GET:
 *    - Retorna estatísticas de likes/dislikes do usuário logado
 *    - Formato: {likes: X, dislikes: Y}
 * 
 * 2. POST:
 *    - Gerencia interações (like/dislike) em publicações
 *    - Comportamentos:
 *      - Se não existe interação: cria nova
 *      - Se existe interação do mesmo tipo: remove
 *      - Se existe interação de tipo diferente: atualiza
 *    - Retorna ação realizada: added/updated/removed
 * 
 * Segurança:
 * - Autenticação obrigatória para todos os endpoints
 * - Validação de entrada
 * - Prepared statements contra SQL injection
 * 
 * Fluxo Frontend:
 * 1. Obter estatísticas: GET /interacoes.php
 * 2. Registrar interação: POST /interacoes.php {publicacao_id, tipo}
 * 
 * Observações:
 * - O código contém uma seção não utilizada (linhas 42-47) que parece ter sido copiada
 *   de outro contexto para verificar interação em publicação específica
 */