<?php

/**
 * Arquivo import.php - Script para importação de dados CSV para o banco de dados
 * Localização: /back/import/import.php
 * Dependências:
 * - ../config/db.php - Arquivo de configuração do banco de dados
 */

// Inclui o arquivo de configuração do banco de dados
require_once '../config/db.php';

/**
 * Função para importar dados de um arquivo CSV para uma tabela do banco de dados
 * @param string $filePath Caminho do arquivo CSV
 * @param string $tableName Nome da tabela de destino
 * @param array $columnMapping Mapeamento das colunas (formato: ['coluna_tabela' => 'coluna_csv'])
 * @param PDO $pdo Objeto de conexão com o banco
 * @return int Número de registros importados com sucesso
 */
function importCSV($filePath, $tableName, $columnMapping, $pdo)
{
    // Verifica se o arquivo existe
    if (!file_exists($filePath)) {
        die("Arquivo $filePath não encontrado.");
    }

    // Abre o arquivo CSV para leitura
    $file = fopen($filePath, 'r');
    // Lê o cabeçalho do CSV (primeira linha)
    $header = fgetcsv($file);

    // Prepara os dados para a query SQL
    $targetColumns = array_keys($columnMapping); // Pega apenas as colunas de destino
    $placeholders = implode(', ', array_fill(0, count($targetColumns), '?')); // Cria placeholders para PDO
    $columnNames = implode(', ', $targetColumns); // Nomes das colunas para SQL

    // Prepara a query de inserção
    $stmt = $pdo->prepare("INSERT INTO $tableName ($columnNames) VALUES ($placeholders)");

    $count = 0; // Contador de registros importados

    // Processa cada linha do CSV
    while ($row = fgetcsv($file)) {
        // Mapeia os dados do CSV para as colunas da tabela
        $data = [];
        foreach ($columnMapping as $targetColumn => $sourceColumn) {
            // Encontra o índice da coluna no CSV
            $index = array_search($sourceColumn, $header);
            // Pega o valor ou null se não existir
            $value = $index !== false ? $row[$index] : null;

            // Tratamento especial para campos obrigatórios
            if ($targetColumn === 'titulo' && empty($value)) {
                $value = 'Sem título'; // Valor padrão para título
            }

            $data[] = $value;
        }

        try {
            // Executa a inserção no banco
            $stmt->execute($data);
            $count++;
        } catch (PDOException $e) {
            // Exibe erros sem interromper o processo
            echo "Erro ao inserir linha: " . implode(', ', $row) . "<br>";
            echo "Erro: " . $e->getMessage() . "<br>";
        }
    }

    // Fecha o arquivo
    fclose($file);
    return $count;
}

/**
 * Seção de importação dos dados
 */

// Importação de usuários
$usuariosCount = importCSV(
    'usuario.csv', // Arquivo CSV de origem
    'usuarios',    // Tabela de destino
    [              // Mapeamento de colunas:
        'nome' => 'nome',         // CSV.nome → DB.nome
        'email' => 'email',       // CSV.email → DB.email
        'senha' => 'senha',       // CSV.senha → DB.senha
        'foto_perfil' => 'foto'   // CSV.foto → DB.foto_perfil
    ],
    $pdo // Objeto PDO
);

// Importação de empresas
$empresasCount = importCSV(
    'empresa.csv',
    'empresas',
    [
        'nome' => 'nome', // CSV.nome → DB.nome
        'logo' => 'logo'  // CSV.logo → DB.logo
    ],
    $pdo
);

// Importação de publicações
$publicacoesCount = importCSV(
    'publicacao.csv',
    'publicacoes',
    [
        'empresa_id' => 'empresa_id',   // CSV.empresa_id → DB.empresa_id
        'titulo' => 'titulo_prato',     // CSV.titulo_prato → DB.titulo
        'imagem' => 'foto',             // CSV.foto → DB.imagem
        'localizacao' => 'local',       // CSV.local → DB.localizacao
        'cidade' => 'cidade'            // CSV.cidade → DB.cidade
    ],
    $pdo
);

// Exibe o relatório final
echo "Importação concluída:<br>";
echo "- Usuários importados: $usuariosCount<br>";
echo "- Empresas importadas: $empresasCount<br>";
echo "- Publicações importadas: $publicacoesCount<br>";

/**
 * Funcionamento geral:
 * 
 * 1. A função importCSV é responsável por:
 *    - Ler arquivos CSV
 *    - Mapear colunas do CSV para colunas do banco
 *    - Tratar dados faltantes
 *    - Inserir no banco de dados
 *    - Lidar com erros sem interromper o processo
 * 
 * 2. O script realiza três importações principais:
 *    - Usuários: dados de cadastro
 *    - Empresas: informações de estabelecimentos
 *    - Publicações: conteúdo principal do sistema
 * 
 * 3. Características importantes:
 *    - Tratamento de erros individual por linha
 *    - Flexibilidade no mapeamento de colunas
 *    - Valores padrão para campos obrigatórios
 *    - Relatório detalhado ao final
 * 
 * Observações:
 * - Os arquivos CSV devem estar no mesmo diretório
 * - O cabeçalho do CSV deve conter os nomes das colunas
 * - A ordem das colunas no CSV não precisa ser a mesma da tabela
 * - Campos não mapeados são ignorados
 */
