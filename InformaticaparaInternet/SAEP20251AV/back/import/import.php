<?php
require_once '../config/db.php';

function importCSV($filePath, $tableName, $columnMapping, $pdo)
{
    if (!file_exists($filePath)) {
        die("Arquivo $filePath não encontrado.");
    }

    $file = fopen($filePath, 'r');
    $header = fgetcsv($file);

    $targetColumns = array_keys($columnMapping);
    $placeholders = implode(', ', array_fill(0, count($targetColumns), '?'));
    $columnNames = implode(', ', $targetColumns);

    $stmt = $pdo->prepare("INSERT IGNORE INTO $tableName ($columnNames) VALUES ($placeholders)");
    $count = 0;

    while ($row = fgetcsv($file)) {
        $data = [];
        foreach ($columnMapping as $targetColumn => $sourceColumn) {
            $index = array_search($sourceColumn, $header);
            $value = ($index !== false && isset($row[$index])) ? $row[$index] : null;
            $data[] = $value;
        }

        try {
            $stmt->execute($data);
            $count++;
        } catch (PDOException $e) {
            echo "Erro ao inserir linha: " . $e->getMessage();
        }
    }

    fclose($file);
    return $count;
}

$usuariosCount = importCSV(
    'users.csv',
    'usuarios',
    [
        'nome' => 'nome',
        'email' => 'email',
        'senha' => 'senha',
        'foto_perfil' => 'foto',
        'nickname' => 'nickname',
        'created_at' => 'createdAt',
        'updated_at' => 'updatedAt'
    ],
    $pdo
);

$empresasCount = importCSV(
    'enterprise.csv',
    'empresas',
    [
        'nome' => 'nome',
        'logo' => 'logo',
        'created_at' => 'createdAt',
        'updated_at' => 'updatedAt'
    ],
    $pdo
);

$publicacoesCount = importCSV(
    'publication.csv',
    'publicacoes',
    [
        'empresa_id' => 'empresa_id',
        'titulo' => 'titulo_prato',
        'imagem' => 'foto',
        'localizacao' => 'local',
        'cidade' => 'cidade',
        'created_at' => 'createdAt',
        'updated_at' => 'updatedAt'
    ],
    $pdo
);

echo json_encode([
    'usuarios' => $usuariosCount,
    'empresas' => $empresasCount,
    'publicacoes' => $publicacoesCount
]);
