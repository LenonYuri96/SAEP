<?php

/**
 * Arquivo publicacoes.php - API de Publicações
 * Responsável por: listar publicações e detalhes de publicação específica
 * Endpoints:
 * - GET /publicacoes.php (listar todas)
 * - GET /publicacoes.php?id=X (obter detalhes de uma publicação)
 */

// Configura o cabeçalho para retornar JSON
header('Content-Type: application/json');

// Inclui o arquivo de configuração do banco de dados
require_once '../config/db.php';

// Inicia a sessão PHP para verificar usuário logado
session_start();

// Obtém o método HTTP da requisição
$method = $_SERVER['REQUEST_METHOD'];

/**
 * Validação do método HTTP
 * Aceita apenas requisições GET
 */
if ($method != 'GET') {
    http_response_code(405); // Method Not Allowed
    echo json_encode(['error' => 'Método não permitido']);
    exit;
}

try {
    /**
     * Caso 1: Obter detalhes de uma publicação específica (quando tem parâmetro id)
     */
    if (isset($_GET['id'])) {
        // Query para obter dados da publicação + dados da empresa
        $sql = "SELECT p.*, e.nome as empresa_nome, 
                COALESCE(e.logo, 'logo_sabor_de_minas.png') as empresa_logo,
                COALESCE(p.imagem, 'logo_sabor_de_minas.png') as imagem
                FROM publicacoes p
                JOIN empresas e ON p.empresa_id = e.id
                WHERE p.id = ?";

        // Prepara e executa a query com o ID da publicação
        $stmt = $pdo->prepare($sql);
        $stmt->execute([$_GET['id']]);
        $publicacao = $stmt->fetch();

        // Se publicação encontrada
        if ($publicacao) {
            /**
             * Contagem de interações (likes, dislikes, comentários)
             */

            // Conta likes da publicação
            $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE publicacao_id = ? AND tipo = 'like'";
            $stmt = $pdo->prepare($sql_likes);
            $stmt->execute([$_GET['id']]);
            $publicacao['likes'] = $stmt->fetch()['likes'];

            // Conta dislikes da publicação
            $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE publicacao_id = ? AND tipo = 'dislike'";
            $stmt = $pdo->prepare($sql_deslikes);
            $stmt->execute([$_GET['id']]);
            $publicacao['deslikes'] = $stmt->fetch()['deslikes'];

            // Conta comentários da publicação
            $sql_comentarios = "SELECT COUNT(*) as comentarios FROM comentarios WHERE publicacao_id = ?";
            $stmt = $pdo->prepare($sql_comentarios);
            $stmt->execute([$_GET['id']]);
            $publicacao['comentarios'] = $stmt->fetch()['comentarios'];

            /**
             * Verifica interação do usuário atual com esta publicação
             * (apenas se usuário estiver logado)
             */
            if (isset($_SESSION['usuario_id'])) {
                $sql_interacao = "SELECT tipo FROM interacoes WHERE publicacao_id = ? AND usuario_id = ?";
                $stmt_interacao = $pdo->prepare($sql_interacao);
                $stmt_interacao->execute([$_GET['id'], $_SESSION['usuario_id']]);
                $interacao = $stmt_interacao->fetch();
                $publicacao['user_interaction'] = $interacao ? $interacao['tipo'] : null;
            } else {
                $publicacao['user_interaction'] = null;
            }

            // Retorna os dados da publicação em JSON
            echo json_encode($publicacao);
        } else {
            // Publicação não encontrada
            http_response_code(404); // Not Found
            echo json_encode(['error' => 'Publicação não encontrada']);
        }
    }
    /**
     * Caso 2: Listar todas as publicações (quando não tem parâmetro id)
     */
    else {
        // Query para obter todas publicações + dados das empresas
        $sql = "SELECT p.*, e.nome as empresa_nome, 
                COALESCE(e.logo, 'logo_sabor_de_minas.png') as empresa_logo,
                COALESCE(p.imagem, 'logo_sabor_de_minas.png') as imagem
                FROM publicacoes p
                JOIN empresas e ON p.empresa_id = e.id
                ORDER BY p.created_at DESC";

        // Executa a query e obtém todas as publicações
        $publicacoes = $pdo->query($sql)->fetchAll();

        // Para cada publicação, adiciona informações de interações
        foreach ($publicacoes as &$pub) {
            // Conta likes da publicação
            $sql_likes = "SELECT COUNT(*) as likes FROM interacoes WHERE publicacao_id = ? AND tipo = 'like'";
            $stmt = $pdo->prepare($sql_likes);
            $stmt->execute([$pub['id']]);
            $pub['likes'] = $stmt->fetch()['likes'];

            // Conta dislikes da publicação
            $sql_deslikes = "SELECT COUNT(*) as deslikes FROM interacoes WHERE publicacao_id = ? AND tipo = 'dislike'";
            $stmt = $pdo->prepare($sql_deslikes);
            $stmt->execute([$pub['id']]);
            $pub['deslikes'] = $stmt->fetch()['deslikes'];

            // Conta comentários da publicação
            $sql_comentarios = "SELECT COUNT(*) as comentarios FROM comentarios WHERE publicacao_id = ?";
            $stmt = $pdo->prepare($sql_comentarios);
            $stmt->execute([$pub['id']]);
            $pub['comentarios'] = $stmt->fetch()['comentarios'];

            /**
             * Verifica interação do usuário atual com esta publicação
             * (apenas se usuário estiver logado)
             */
            if (isset($_SESSION['usuario_id'])) {
                $sql_interacao = "SELECT tipo FROM interacoes WHERE publicacao_id = ? AND usuario_id = ?";
                $stmt_interacao = $pdo->prepare($sql_interacao);
                $stmt_interacao->execute([$pub['id'], $_SESSION['usuario_id']]);
                $interacao = $stmt_interacao->fetch();
                $pub['user_interaction'] = $interacao ? $interacao['tipo'] : null;
            } else {
                $pub['user_interaction'] = null;
            }
        }

        // Retorna a lista de publicações em JSON
        echo json_encode($publicacoes);
    }
} catch (PDOException $e) {
    // Erro no banco de dados
    http_response_code(500); // Internal Server Error
    echo json_encode(['error' => 'Erro no servidor: ' . $e->getMessage()]);
}

/**
 * Funcionamento Geral:
 * 
 * 1. GET sem parâmetro id:
 *    - Lista todas as publicações ordenadas por data (mais novas primeiro)
 *    - Inclui dados da empresa (nome, logo)
 *    - Conta likes, dislikes e comentários para cada publicação
 *    - Verifica interação do usuário logado (se aplicável)
 * 
 * 2. GET com parâmetro id:
 *    - Retorna detalhes de uma publicação específica
 *    - Inclui dados da empresa (nome, logo)
 *    - Conta likes, dislikes e comentários
 *    - Verifica interação do usuário logado (se aplicável)
 * 
 * Segurança:
 * - Aceita apenas métodos GET
 * - Prepared statements contra SQL injection
 * - Validação de entrada
 * 
 * Fluxo Frontend:
 * 1. Listar publicações: GET /publicacoes.php
 * 2. Detalhes de publicação: GET /publicacoes.php?id=X
 * 
 * Observações:
 * - Usa COALESCE para definir imagens padrão quando não disponíveis
 * - Ordena publicações por created_at DESC (mais novas primeiro)
 * - Retorna user_interaction=null se usuário não estiver logado
 */
