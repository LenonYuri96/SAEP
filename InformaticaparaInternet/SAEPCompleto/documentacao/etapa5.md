# Projeto Natureza Selvagem - Implementação das Interações com Fotos

## Estrutura de Diretórios Relevante

```
natureza_selvagem/
├── backend/
│   ├── curtidas/
│   │   ├── carregar_curtidas.php    # Carrega likes de todas as fotos
│   │   └── curtir_foto.php          # Processa ações de like
│   ├── comentarios/
│   │   ├── carregar_comentarios.php # Busca comentários
│   │   └── enviar_comentario.php    # Processa novos comentários
│   └── fotografias/
│       └── buscar_dados_foto.php    # Obtém detalhes de uma foto
├── frontend/
│   ├── assets/
│   │   └── js/
│   │       ├── main.js              # Lógica principal
│   │       └── modal.js             # Gerenciamento de modais
│   ├── foto-modal.html              # Template do modal de foto
│   └── login.html                   # Template do modal de login
```

## Etapa 5: Implementação das Interações com Fotos

### 1. Sistema de Curtidas

#### Arquivo `curtir_foto.php` - Backend

```php
<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

// Verifica autenticação
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

// Valida método HTTP
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    echo json_encode(['success' => false, 'message' => 'Método não permitido']);
    exit;
}

// Processa dados JSON
$data = json_decode(file_get_contents('php://input'), true);
$fotoId = filter_var($data['foto_id'] ?? null, FILTER_VALIDATE_INT);
$usuarioId = $_SESSION['usuario']['id'];

// Valida ID da foto
if (!$fotoId) {
    echo json_encode(['success' => false, 'message' => 'ID da foto inválido']);
    exit;
}

try {
    // Verifica existência da foto
    $stmt = $pdo->prepare("SELECT id FROM fotografias WHERE id = ?");
    $stmt->execute([$fotoId]);
    if (!$stmt->fetch()) {
        echo json_encode(['success' => false, 'message' => 'Foto não encontrada']);
        exit;
    }

    // Verifica like existente
    $stmt = $pdo->prepare("SELECT id FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
    $stmt->execute([$fotoId, $usuarioId]);
    $jaCurtiu = $stmt->fetch();

    if ($jaCurtiu) {
        // Remove like existente
        $stmt = $pdo->prepare("DELETE FROM curtidas WHERE id = ?");
        $stmt->execute([$jaCurtiu['id']]);
        $acao = 'removido';
    } else {
        // Adiciona novo like
        $stmt = $pdo->prepare("INSERT INTO curtidas (id_fotografia, id_usuario) VALUES (?, ?)");
        $stmt->execute([$fotoId, $usuarioId]);
        $acao = 'adicionado';
    }

    // Obtém contagem atualizada
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ?");
    $stmt->execute([$fotoId]);
    $totalLikes = $stmt->fetchColumn();

    // Verifica estado atual do usuário
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
    $stmt->execute([$fotoId, $usuarioId]);
    $usuarioCurtiu = $stmt->fetchColumn() > 0;

    // Retorna resposta
    echo json_encode([
        'success' => true,
        'acao' => $acao,
        'total_likes' => $totalLikes,
        'usuario_curtiu' => $usuarioCurtiu,
        'foto_id' => $fotoId
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro no servidor: ' . $e->getMessage()
    ]);
}
```

**Funcionalidades:**
- Verificação de autenticação
- Validação de entrada
- Toggle de likes (adiciona/remove)
- Retorno de estado atualizado

#### Arquivo `carregar_curtidas.php` - Backend

```php
<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

$usuarioLogado = isset($_SESSION['usuario']);
$usuarioId = $usuarioLogado ? $_SESSION['usuario']['id'] : null;

try {
    // Busca todas as fotos
    $stmtFotos = $pdo->query("SELECT id FROM fotografias");
    $fotos = $stmtFotos->fetchAll(PDO::FETCH_COLUMN);

    $resultados = [];

    foreach ($fotos as $fotoId) {
        // Contagem total de likes
        $stmtLikes = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ?");
        $stmtLikes->execute([$fotoId]);
        $totalLikes = $stmtLikes->fetchColumn();

        // Verifica like do usuário atual
        $usuarioCurtiu = false;
        if ($usuarioLogado) {
            $stmtUserLike = $pdo->prepare("SELECT COUNT(*) FROM curtidas WHERE id_fotografia = ? AND id_usuario = ?");
            $stmtUserLike->execute([$fotoId, $usuarioId]);
            $usuarioCurtiu = $stmtUserLike->fetchColumn() > 0;
        }

        $resultados[$fotoId] = [
            'total_likes' => $totalLikes,
            'usuario_curtiu' => $usuarioCurtiu
        ];
    }

    echo json_encode([
        'success' => true,
        'data' => $resultados
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao carregar curtidas: ' . $e->getMessage()
    ]);
}
```

**Características:**
- Carrega likes para todas as fotos de uma vez
- Verifica likes do usuário atual
- Eficiente para inicialização da página

### 2. Sistema de Comentários

#### Arquivo `enviar_comentario.php` - Backend

```php
<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

// Verifica autenticação
if (!isset($_SESSION['usuario'])) {
    echo json_encode(['success' => false, 'message' => 'Não autorizado']);
    exit;
}

// Valida dados
$fotoId = filter_input(INPUT_POST, 'foto_id', FILTER_VALIDATE_INT);
$texto = filter_input(INPUT_POST, 'texto', FILTER_SANITIZE_STRING);

if (!$fotoId || !$texto || strlen($texto) < 3) {
    echo json_encode(['success' => false, 'message' => 'Dados inválidos']);
    exit;
}

try {
    // Insere comentário
    $stmt = $pdo->prepare("
        INSERT INTO comentarios (id_fotografia, id_usuario, texto)
        VALUES (?, ?, ?)
    ");
    $stmt->execute([$fotoId, $_SESSION['usuario']['id'], $texto]);

    // Conta comentários totais
    $stmt = $pdo->prepare("SELECT COUNT(*) FROM comentarios WHERE id_fotografia = ?");
    $stmt->execute([$fotoId]);
    $totalComments = $stmt->fetchColumn();

    echo json_encode([
        'success' => true,
        'total_comments' => $totalComments
    ]);
} catch (PDOException $e) {
    echo json_encode([
        'success' => false,
        'message' => 'Erro ao adicionar comentário: ' . $e->getMessage()
    ]);
}
```

**Segurança:**
- Filtragem de inputs
- Validação de comprimento mínimo
- Prepared statements

#### Arquivo `carregar_comentarios.php` - Backend

```php
<?php
session_start();
require '../db/conexao.php';

header('Content-Type: application/json');

// Configura tipo de retorno
$fotoId = filter_input(INPUT_GET, 'foto_id', FILTER_VALIDATE_INT);
$contagemGeral = filter_input(INPUT_GET, 'contagem_geral', FILTER_VALIDATE_BOOLEAN);

try {
    if ($contagemGeral) {
        // Retorna contagem para todas as fotos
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
        // Retorna comentários completos para uma foto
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
```

**Flexibilidade:**
- Dois modos de operação:
  - Contagem geral para todas as fotos
  - Lista completa para uma foto específica
- Join com tabela de usuários para obter nomes

### 3. Integração Frontend

#### Arquivo `modal.js` - Gerenciamento de Interações

```javascript
class InteractionManager {
  constructor() {
    this.observers = [];
  }

  subscribe(callback) {
    this.observers.push(callback);
  }

  notifyAll(data) {
    this.observers.forEach((callback) => callback(data));
  }

  handleInteraction(type, photoId, data) {
    this.notifyAll({ type, data: { photoId, ...data } });
    localStorage.setItem(`photo_${photoId}`, JSON.stringify(data));
  }
}

// Função para abrir modal de foto
window.abrirModalComentarios = async function(photoId) {
  // Verifica login
  const loginCheck = await fetch("../backend/acesso/verificar_login.php")
    .then(res => res.json());
  
  if (!loginCheck.logado) {
    alert("Você precisa estar logado para ver os detalhes.");
    return;
  }

  // Carrega dados da foto
  const response = await fetch(`../backend/fotografias/buscar_dados_foto.php?id=${photoId}`);
  const data = await response.json();
  
  if (!data.success) {
    alert(data.message);
    return;
  }

  // Carrega template do modal
  const modalHtml = await fetch("./foto-modal.html").then(res => res.text());
  document.body.insertAdjacentHTML("beforeend", modalHtml);
  
  // Configura modal
  const modal = new bootstrap.Modal(document.getElementById("fotoModal"));
  const modalElement = document.getElementById("fotoModal");
  
  // Preenche dados
  document.getElementById("fotoTitulo").textContent = data.foto.titulo || "Sem título";
  document.getElementById("fotoImagem").src = `./assets/images/${data.foto.nome_arquivo}`;
  
  // Configura likes
  const likeBtn = document.getElementById("modalLikeBtn");
  likeBtn.setAttribute("data-photo", photoId);
  likeBtn.querySelector(".like-count").textContent = data.curtidas || 0;
  likeBtn.classList.toggle("liked", data.usuario_curtiu);
  
  // Configura comentários
  document.querySelector(".comment-count").textContent = data.comentarios || 0;
  
  // Carrega comentários
  carregarComentarios(photoId);
  
  // Eventos
  likeBtn.addEventListener("click", () => window.toggleLike(photoId));
  
  document.querySelector(".comment-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = e.target.querySelector("textarea");
    if (input.value.trim()) {
      enviarComentario(photoId, input.value.trim());
      input.value = "";
    }
  });
  
  // Mostra modal
  modal.show();
  
  // Limpeza ao fechar
  modalElement.addEventListener("hidden.bs.modal", () => {
    modalElement.remove();
  });
};

// Funções auxiliares
async function carregarComentarios(photoId) {
  try {
    const response = await fetch(`../backend/comentarios/carregar_comentarios.php?foto_id=${photoId}`);
    const data = await response.json();
    
    if (data.success) {
      const commentsList = document.querySelector(".comments-list");
      commentsList.innerHTML = data.comentarios.map(comment => `
        <div class="comment mb-3">
          <div class="d-flex justify-content-between">
            <strong>${comment.nome_usuario}</strong>
            <small>${new Date(comment.data).toLocaleString()}</small>
          </div>
          <p>${comment.texto}</p>
        </div>
      `).join('');
    }
  } catch (error) {
    console.error('Erro ao carregar comentários:', error);
  }
}

async function enviarComentario(photoId, text) {
  try {
    const formData = new FormData();
    formData.append("foto_id", photoId);
    formData.append("texto", text);

    const response = await fetch("../backend/comentarios/enviar_comentario.php", {
      method: "POST",
      body: formData,
    });
    
    const data = await response.json();
    
    if (data.success) {
      // Atualiza UI
      carregarComentarios(photoId);
      document.querySelector(".comment-count").textContent = data.total_comments;
      
      // Notifica sistema
      window.interactionManager?.handleInteraction("comment_update", photoId, {
        total_comments: data.total_comments
      });
    } else {
      alert(data.message || "Erro ao enviar comentário");
    }
  } catch (error) {
    console.error('Erro ao enviar comentário:', error);
  }
}
```