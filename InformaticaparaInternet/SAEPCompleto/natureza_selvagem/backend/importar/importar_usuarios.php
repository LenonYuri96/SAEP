<?php
require '../db/conexao.php';

// Caminho relativo mais confiável
$csvFile = __DIR__ . '/usuarios.csv';

if (!file_exists($csvFile)) {
    die("Arquivo CSV não encontrado: $csvFile");
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("INSERT INTO usuarios (nome, telefone, senha) VALUES (?, ?, ?)");

    if (($handle = fopen($csvFile, "r")) !== FALSE) {
        // Pular cabeçalho se existir
        fgetcsv($handle, 1000, ",");

        while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
            // Verificar se a linha tem dados suficientes
            if (count($data) >= 4) {
                $stmt->execute([
                    trim($data[1]), // nome
                    trim($data[2]), // telefone
                    password_hash(trim($data[3]), PASSWORD_DEFAULT) // senha
                    // data_cadastro é preenchida automaticamente
                ]);
            }
        }
        fclose($handle);
        $pdo->commit();
        echo "Usuários importados com sucesso!";
    } else {
        throw new Exception("Erro ao abrir o arquivo CSV.");
    }
} catch (Exception $e) {
    $pdo->rollBack();
    echo "Erro durante a importação: " . $e->getMessage();
}
