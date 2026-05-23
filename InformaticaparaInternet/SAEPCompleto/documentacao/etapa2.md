# Projeto Natureza Selvagem - Implementação Detalhada

## Estrutura de Diretórios Completa

```
natureza_selvagem/
├── backend/
│   ├── acesso/
│   │   ├── login.php
│   │   └── verificar_login.php
│   ├── comentarios/
│   │   ├── carregar_comentarios.php
│   │   └── enviar_comentario.php
│   ├── curtidas/
│   │   ├── carregar_curtidas.php
│   │   └── curtir_foto.php
│   ├── db/
│   │   ├── banco_de_dados.sql
│   │   └── conexao.php
│   ├── fotografias/
│   │   └── buscar_dados_foto.php
│   └── importar/
│       ├── fotos.csv
│       ├── importar_fotos.php
│       ├── importar_usuarios.php
│       └── usuarios.csv
├── frontend/
│   ├── assets/
│   │   ├── css/
│   │   │   └── style.css
│   │   ├── images/
│   │   │   ├── cachoeira.jpg
│   │   │   ├── chat.svg
│   │   │   ├── coracao.svg
│   │   │   ├── florestas.jpg
│   │   │   ├── instagram.svg
│   │   │   ├── jungla.jpg
│   │   │   ├── montanhaNevada.jpg
│   │   │   ├── montanhas.jpg
│   │   │   ├── picos.jpg
│   │   │   ├── selva.jpg
│   │   │   ├── send.svg
│   │   │   ├── tiktok.svg
│   │   │   ├── twitter.svg
│   │   │   ├── vulcao.jpg
│   │   │   └── youtube.svg
│   │   ├── img/
│   │   └── js/
│   │       ├── main.js
│   │       └── modal.js
│   ├── foto-modal.html
│   ├── index.html
│   └── login.html
└── README.md
```

## Etapa 2: Banco de Dados e Importação de Dados

### Passo 1: Configuração Inicial do Banco de Dados

1. **Crie o arquivo `banco_de_dados.sql`** com o seguinte conteúdo:

```sql
-- Criação do banco de dados
CREATE DATABASE IF NOT EXISTS natureza_selvagem;
USE natureza_selvagem;

-- Tabela de usuários
CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    telefone VARCHAR(20) NOT NULL UNIQUE,
    senha VARCHAR(255) NOT NULL,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de fotografias
CREATE TABLE IF NOT EXISTS fotografias (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome_arquivo VARCHAR(255) NOT NULL,
    titulo VARCHAR(255),
    data_upload DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de comentários
CREATE TABLE IF NOT EXISTS comentarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    id_fotografia INT,
    texto TEXT NOT NULL,
    data DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (id_fotografia) REFERENCES fotografias(id) ON DELETE CASCADE
);

-- Tabela de curtidas
CREATE TABLE IF NOT EXISTS curtidas (
    id INT AUTO_INCREMENT PRIMARY KEY,
    id_usuario INT,
    id_fotografia INT,
    data DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_usuario) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (id_fotografia) REFERENCES fotografias(id) ON DELETE CASCADE,
    UNIQUE KEY unique_like (id_usuario, id_fotografia)
);
```

2. **Configure a conexão** no arquivo `conexao.php`:

```php
<?php
$host = 'localhost';
$db   = 'natureza_selvagem';
$user = 'root';
$pass = '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    throw new \PDOException($e->getMessage(), (int)$e->getCode());
}
```

### Passo 2: Importação de Usuários

1. **Prepare o arquivo `usuarios.csv`**:

```
id,nome,telefone,senha,data_cadastro
1,João Silva,11987654321,senha123,2025-01-01
2,Maria Oliveira,21987654321,senha456,2025-01-02
3,Carlos Souza,31987654321,senha789,2025-01-03
```

2. **Crie o script `importar_usuarios.php`**:

```php
<?php
require '../db/conexao.php';

$csvFile = __DIR__ . '/usuarios.csv';

if (!file_exists($csvFile)) {
    die("Arquivo CSV não encontrado: $csvFile");
}

try {
    $pdo->beginTransaction();

    $stmt = $pdo->prepare("INSERT INTO usuarios (nome, telefone, senha) VALUES (?, ?, ?)");

    if (($handle = fopen($csvFile, "r")) !== FALSE) {
        fgetcsv($handle, 1000, ","); // Pular cabeçalho

        while (($data = fgetcsv($handle, 1000, ",")) !== FALSE) {
            if (count($data) >= 4) {
                $stmt->execute([
                    trim($data[1]), // nome
                    trim($data[2]), // telefone
                    password_hash(trim($data[3]), PASSWORD_DEFAULT) // senha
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
```

### Passo 3: Importação de Fotografias

1. **Prepare o arquivo `fotos.csv`**:

```
nome_arquivo,titulo
cachoeira.jpg,"Cachoeira Majestosa"
florestas.jpg,"Floresta Tropical"
jungla.jpg,"Selva Amazônica"
montanhaNevada.jpg,"Montanha Nevada"
montanhas.jpg,"Cordilheira dos Andes"
picos.jpg,"Picos Rochosos"
selva.jpg,"Selva Verdejante"
vulcao.jpg,"Vulcão em Erupção"
```

2. **Crie o script `importar_fotos.php`**:

```php
<?php
require '../db/conexao.php';

header('Content-Type: application/json');

$csvFile = 'fotos.csv';
if (!file_exists($csvFile)) {
    echo json_encode(['success' => false, 'message' => 'Arquivo CSV não encontrado']);
    exit;
}

try {
    $handle = fopen($csvFile, 'r');
    if ($handle === false) {
        throw new Exception("Não foi possível abrir o arquivo CSV");
    }

    fgetcsv($handle); // Pular cabeçalho

    $stmt = $pdo->prepare("INSERT INTO fotografias (nome_arquivo, titulo) VALUES (?, ?)");
    $imported = 0;

    while (($data = fgetcsv($handle)) !== false) {
        $stmt->execute([$data[0], $data[1]]);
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
```

### Passo 4: Execução e Verificação

1. **Execute os scripts na seguinte ordem**:
   - Primeiro `banco_de_dados.sql` para criar a estrutura
   - Depois `importar_usuarios.php` para popular os usuários
   - Por último `importar_fotos.php` para adicionar as fotografias

2. **Verifique os dados importados**:
   - Conecte-se ao MySQL: `mysql -u root -p`
   - Use o banco: `USE natureza_selvagem;`
   - Verifique tabelas: `SELECT * FROM usuarios;` e `SELECT * FROM fotografias;`

### Dicas Importantes

1. **Segurança**:
   - Sempre use prepared statements para evitar SQL injection
   - Armazene senhas com `password_hash()`
   - Valide todos os inputs antes de processar

2. **Tratamento de erros**:
   - Use try-catch para operações com banco de dados
   - Implemente transações para operações críticas
   - Forneça feedback claro ao usuário em caso de erros

3. **Otimização**:
   - Para grandes volumes de dados, considere usar LOAD DATA INFILE
   - Adicione índices em campos frequentemente consultados
   - Considere implementar paginação para listagens extensas