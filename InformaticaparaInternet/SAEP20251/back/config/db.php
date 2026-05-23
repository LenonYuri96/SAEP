<?php

/**
 * Arquivo db.php - Configuração da conexão com o banco de dados
 * Localização: /back/config/db.php
 * Propósito: Estabelecer conexão com o banco de dados MySQL usando PDO
 */

// Configurações de acesso ao banco de dados
$host = 'localhost';      // Endereço do servidor MySQL (normalmente localhost)
$dbname = 'sabor_de_minas'; // Nome do banco de dados a ser conectado
$username = 'root';       // Nome de usuário do banco de dados
$password = '';           // Senha do banco de dados (vazia por padrão em desenvolvimento local)

/**
 * Bloco try-catch para tentativa de conexão com tratamento de erros
 */
try {
    // Cria uma nova instância de conexão PDO
    $pdo = new PDO(
        "mysql:host=$host;dbname=$dbname;charset=utf8", // DSN (Data Source Name)
        $username,                                     // Usuário do banco
        $password,                                     // Senha do banco
        [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION, // Configura para lançar exceções em erros
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC // Configura fetch padrão como array associativo
        ]
    );

    // Configura atributos adicionais da conexão
    $pdo->setAttribute(PDO::ATTR_EMULATE_PREPARES, false); // Desativa prepared statements emulados
    $pdo->setAttribute(PDO::ATTR_STRINGIFY_FETCHES, false); // Mantém tipos originais dos dados

} catch (PDOException $e) {
    /**
     * Em caso de falha na conexão, exibe mensagem de erro e interrompe execução
     * Não expõe detalhes sensíveis em produção!
     */
    $errorMessage = "Erro na conexão com o banco de dados: ";

    // Em ambiente de desenvolvimento, mostra detalhes do erro
    if (getenv('ENVIRONMENT') === 'development') {
        $errorMessage .= $e->getMessage();
    } else {
        // Em produção, mensagem genérica
        $errorMessage .= "Por favor, tente novamente mais tarde.";
    }

    // Registra o erro completo no log do servidor
    error_log($e->getMessage());

    // Exibe mensagem e encerra execução
    die($errorMessage);
}

/**
 * Funcionamento geral:
 * 
 * 1. Define parâmetros de conexão (servidor, banco, usuário, senha)
 * 2. Tenta estabelecer conexão usando PDO (PHP Data Objects)
 * 3. Configura opções importantes para:
 *    - Tratamento de erros (exceções)
 *    - Formato de retorno dos dados (array associativo)
 *    - Segurança (prepared statements reais)
 * 4. Em caso de erro:
 *    - Registra detalhes no log
 *    - Exibe mensagem apropriada conforme ambiente (dev/prod)
 *    - Encerra a execução
 * 
 * Observações importantes:
 * - Nunca deixe credenciais em claro em produção! Use variáveis de ambiente.
 * - Em produção, substitua 'root' por um usuário com privilégios restritos
 * - O charset utf8 garante suporte a caracteres especiais
 * - PDO é mais seguro que mysql_* ou mysqli_* functions
 * 
 * Uso em outros arquivos:
 * - Basta incluir este arquivo: require_once __DIR__.'/config/db.php';
 * - A variável $pdo estará disponível para queries
 */

// Exemplo de constante que poderia ser definida para ambiente (desenvolvimento/produção)
// define('ENVIRONMENT', 'development'); // Deve ser definida antes de incluir este arquivo
