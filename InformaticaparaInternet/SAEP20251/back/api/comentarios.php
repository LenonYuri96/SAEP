<?php

/**
 * Arquivo comentarios.php - API de Comentários
 * Responsável por: listar, criar, editar e excluir comentários
 * Endpoints:
 * - GET /comentarios.php?publicacao_id=X (listar)
 * - POST /comentarios.php (criar)
 * - PUT /comentarios.php (atualizar)
 * - DELETE /comentarios.php (remover)
 */

// Configura o cabeçalho para retornar JSON
header('Content-Type: application/json');

// Inclui o arquivo de configuração do banco de dados
require_once '../config/db.php';

// Inicia a sessão PHP para verificar autenticação
session_start();

/**
 * Middleware de autenticação
 * Bloqueia requisições não-GET se usuário não estiver logado
 */
if ($_SERVER['REQUEST_METHOD'] != 'GET' && !isset($_SESSION['usuario_id'])) {
    http_response_code(401); // Unauthorized
    echo json_encode(['error' => 'Não autorizado']);
    exit;
}

/**
 * Determina o método HTTP real
 * (Suporta override via _method para PUT/DELETE)
 */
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

/**
 * GET - Listar comentários de uma publicação
 * Query Params: publicacao_id
 */
if ($method == 'GET') {
    // Valida presença do ID da publicação
    if (empty($_GET['publicacao_id'])) {
        http_response_code(400); // Bad Request
        echo json_encode(['error' => 'ID da publicação não fornecido']);
        exit;
    }

    try {
        // Query que junta comentários com dados do autor
        $sql = "SELECT c.*, u.nome as usuario_nome, u.foto_perfil as usuario_foto 
                FROM comentarios c
                JOIN usuarios u ON c.usuario_id = u.id
                WHERE c.publicacao_id = ?
                ORDER BY c.created_at DESC";

        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_GET['publicacao_id']]);
        $comentarios = $stmt->fetchAll();

        // Retorna lista de comentários
        echo json_encode($comentarios);
    } catch (PDOException $e) {
        http_response_code(500); // Internal Server Error
        echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
    }
}

/**
 * POST - Criar novo comentário
 * Body: {publicacao_id: X, texto: "..."}
 */
elseif ($method == 'POST' && empty($_REQUEST['_method'])) {
    // Lê e decodifica o JSON do corpo da requisição
    $data = json_decode(file_get_contents('php://input'), true);

    // Valida campos obrigatórios
    if (empty($data['publicacao_id']) || empty($data['texto'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        // Insere novo comentário no banco
        $sql = "INSERT INTO comentarios (usuario_id, publicacao_id, texto) VALUES (?, ?, ?)";
        $stmt = $pdo->prepare($sql);
        $stmt->execute([
            $_SESSION['usuario_id'], // ID do usuário da sessão
            $data['publicacao_id'],
            $data['texto']
        ]);

        // Retorna sucesso com ID do novo comentário
        echo json_encode(['success' => true, 'id' => $pdo->lastInsertId()]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
    }
}

/**
 * PUT - Atualizar comentário existente
 * Body: {id: X, texto: "..."}
 */
elseif ($method == 'PUT' || ($method == 'POST' && isset($_REQUEST['_method']) && $_REQUEST['_method'] == 'PUT')) {
    // Processa dados da requisição
    $data = json_decode(file_get_contents('php://input'), true);

    // Suporte para _method (PUT via POST)
    if (isset($_REQUEST['_method'])) {
        $data = $_REQUEST;
    }

    // Valida campos obrigatórios
    if (empty($data['id']) || empty($data['texto'])) {
        http_response_code(400);
        echo json_encode(['error' => 'Dados incompletos']);
        exit;
    }

    try {
        // Verifica se comentário existe e pertence ao usuário
        $sql_check = "SELECT usuario_id FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$data['id']]);
        $comentario = $stmt->fetch();

        if (!$comentario || $comentario['usuario_id'] != $_SESSION['usuario_id']) {
            http_response_code(403); // Forbidden
            echo json_encode(['error' => 'Permissão negada']);
            exit;
        }

        // Atualiza o texto do comentário
        $sql_update = "UPDATE comentarios SET texto = ? WHERE id = ?";
        $stmt = $pdo->prepare($sql_update);
        $stmt->execute([$data['texto'], $data['id']]);

        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
    }
}

/**
 * DELETE - Remover comentário
 * Body: {id: X}
 */
elseif ($method == 'DELETE' || ($method == 'POST' && isset($_REQUEST['_method']) && $_REQUEST['_method'] == 'DELETE')) {
    // Processa dados da requisição
    $data = json_decode(file_get_contents('php://input'), true);

    // Suporte para _method (DELETE via POST)
    if (isset($_REQUEST['_method']) && $_REQUEST['_method'] == 'DELETE') {
        $data = $_REQUEST;
    }

    // Valida ID do comentário
    if (empty($data['id'])) {
        http_response_code(400);
        echo json_encode(['error' => 'ID do comentário não fornecido']);
        exit;
    }

    try {
        // Verifica se comentário existe e pertence ao usuário
        $sql_check = "SELECT usuario_id FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_check);
        $stmt->execute([$data['id']]);
        $comentario = $stmt->fetch();

        if (!$comentario || $comentario['usuario_id'] != $_SESSION['usuario_id']) {
            http_response_code(403); // Forbidden
            echo json_encode(['error' => 'Permissão negada']);
            exit;
        }

        // Remove o comentário do banco
        $sql_delete = "DELETE FROM comentarios WHERE id = ?";
        $stmt = $pdo->prepare($sql_delete);
        $stmt->execute([$data['id']]);

        echo json_encode(['success' => true]);
    } catch (PDOException $e) {
        http_response_code(500);
        echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
    }
}

/**
 * Método não implementado
 */
else {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['error' => 'Método não permitido']);
}

/**
 * Funcionamento Geral:
 * 
 * 1. GET:
 *    - Lista todos comentários de uma publicação
 *    - Inclui dados do autor (nome, foto)
 *    - Ordena por data (mais novos primeiro)
 * 
 * 2. POST:
 *    - Cria novo comentário
 *    - Associa automaticamente ao usuário logado
 *    - Valida conteúdo mínimo
 * 
 * 3. PUT:
 *    - Atualiza texto do comentário
 *    - Verifica propriedade antes de editar
 * 
 * 4. DELETE:
 *    - Remove comentário
 *    - Verifica propriedade antes de excluir
 * 
 * Segurança:
 * - Autenticação requerida para alterações
 * - Verificação de propriedade para edição/exclusão
 * - Validação de entrada
 * - Prepared statements contra SQL injection
 * 
 * Fluxo Frontend:
 * 1. Listar: GET /comentarios.php?publicacao_id=X
 * 2. Criar: POST /comentarios.php {publicacao_id, texto}
 * 3. Editar: PUT /comentarios.php {id, texto}
 * 4. Excluir: DELETE /comentarios.php {id}
 */
