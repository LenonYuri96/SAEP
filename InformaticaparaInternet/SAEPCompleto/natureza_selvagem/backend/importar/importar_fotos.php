<?php
require '../db/conexao.php';

header('Content-Type: application/json');

// Verifica se o arquivo CSV existe
$csvFile = 'fotos.csv';
if (!file_exists($csvFile)) {
    echo json_encode(['success' => false, 'message' => 'Arquivo CSV não encontrado']);
    exit;
}

try {
    // Abre o arquivo CSV
    $handle = fopen($csvFile, 'r');
    if ($handle === false) {
        throw new Exception("Não foi possível abrir o arquivo CSV");
    }

    // Pula o cabeçalho
    fgetcsv($handle);

    // Prepara a query de inserção
    $stmt = $pdo->prepare("INSERT INTO fotografias (nome_arquivo, titulo) VALUES (?, ?)");

    // Contador de fotos importadas
    $imported = 0;

    // Lê cada linha do CSV
    while (($data = fgetcsv($handle)) !== false) {
        $nome_arquivo = $data[0];
        $titulo = $data[1];

        // Executa a inserção
        $stmt->execute([$nome_arquivo, $titulo]);
        $imported++;
    }

    fclose($handle);

    echo json_encode([
        'success' => true,
        'message' => "$imported fotos importadas com sucesso!",
        'total' => $imported
    ]);
} catch (Exception $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao importar fotos: ' . $e->getMessage()
    ]);
}
