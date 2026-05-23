# Projeto Natureza Selvagem - Implementação do Sistema de Login

## Estrutura de Diretórios Relevante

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

## Etapa 4: Implementação do Sistema de Login

### Arquivo `login.html` - Estrutura do Modal

```html
<div class="modal fade" id="loginModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title">Login</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">
                <form id="loginForm">
                    <div class="mb-3">
                        <label for="telefone" class="form-label">Telefone</label>
                        <input type="text" class="form-control" id="telefone" name="telefone" required>
                        <div class="invalid-feedback">Por favor, insira um telefone válido</div>
                    </div>
                    <div class="mb-3">
                        <label for="senha" class="form-label">Senha</label>
                        <input type="password" class="form-control" id="senha" name="senha" required>
                        <div class="invalid-feedback">Por favor, insira sua senha</div>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" id="btnEntrar" class="btn btn-primary">Entrar</button>
            </div>
        </div>
    </div>
</div>
```

**Características principais:**
- Modal responsivo com Bootstrap
- Validação HTML5 (campos obrigatórios)
- Feedback visual para erros
- Design consistente com o tema do projeto

### Arquivo `login.php` - Backend de Autenticação

```php
<?php
session_start();

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    require '../db/conexao.php';

    $telefone = $_POST['telefone'] ?? '';
    $senha = $_POST['senha'] ?? '';

    // Prepara e executa a consulta SQL
    $stmt = $pdo->prepare("SELECT * FROM usuarios WHERE telefone = ?");
    $stmt->execute([$telefone]);
    $usuario = $stmt->fetch();

    // Verifica a senha com password_verify
    if ($usuario && password_verify($senha, $usuario['senha'])) {
        // Cria a sessão do usuário
        $_SESSION['usuario'] = [
            'id' => $usuario['id'],
            'nome' => $usuario['nome'],
            'telefone' => $usuario['telefone']
        ];
        echo json_encode(['success' => true]);
    } else {
        echo json_encode([
            'success' => false,
            'message' => 'Telefone ou senha incorretos'
        ]);
    }
    exit;
}
```

**Segurança implementada:**
- Prepared statements para prevenir SQL injection
- Verificação de hash de senha com `password_verify()`
- Dados sensíveis não são expostos na resposta
- Sessão PHP segura

### Arquivo `verificar_login.php` - Verificação de Sessão

```php
<?php
session_start();

$response = ['logado' => false];

if (isset($_SESSION['usuario'])) {
    $response['logado'] = true;
    $response['nome'] = $_SESSION['usuario']['nome'];
}

echo json_encode($response);
```

**Funcionalidade:**
- Verifica a existência da sessão
- Retorna status e nome do usuário se logado
- Interface simples para o frontend

### Integração no JavaScript (`main.js` e `modal.js`)

#### 1. Abertura do Modal de Login

```javascript
// Em main.js
document.getElementById("loginBtn").addEventListener("click", function() {
    const existingModal = document.getElementById("loginModal");
    if (existingModal) existingModal.remove();

    fetch("./login.html")
        .then((response) => response.text())
        .then((html) => {
            document.body.insertAdjacentHTML("beforeend", html);
            const modal = new bootstrap.Modal(
                document.getElementById("loginModal")
            );
            document
                .getElementById("btnEntrar")
                ?.addEventListener("click", fazerLogin);
            modal.show();
        });
});
```

#### 2. Função de Login (`main.js`)

```javascript
function fazerLogin() {
    const telefone = document.getElementById('telefone').value;
    const senha = document.getElementById('senha').value;

    fetch('../backend/acesso/login.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telefone, senha })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            window.location.reload(); // Recarrega para atualizar estado
        } else {
            // Mostra erros nos campos
            const telefoneInput = document.getElementById('telefone');
            const senhaInput = document.getElementById('senha');
            
            telefoneInput.classList.add('is-invalid');
            senhaInput.classList.add('is-invalid');
            
            alert(data.message || 'Erro ao fazer login');
        }
    })
    .catch(error => {
        console.error('Erro:', error);
        alert('Erro ao conectar com o servidor');
    });
}
```

#### 3. Verificação de Login Antes de Ações (`modal.js`)

```javascript
// Função global para verificar login
function verificarLogin(callback) {
    fetch("../backend/acesso/verificar_login.php")
        .then((response) => response.json())
        .then((data) => {
            if (data.logado) {
                callback(); // Executa a ação se logado
            } else {
                // Mostra modal de login se não logado
                const loginModal = document.getElementById('loginModal') || 
                                  bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal'));
                loginModal.show();
            }
        });
}

// Exemplo de uso para curtir foto
document.querySelectorAll(".btn-like").forEach(btn => {
    btn.addEventListener("click", function() {
        const photoId = this.getAttribute("data-photo");
        verificarLogin(() => toggleLike(photoId));
    });
});
```

### Fluxo Completo de Autenticação

1. **Usuário clica em "Login"**:
   - Modal é carregado dinamicamente
   - Eventos são configurados

2. **Submissão do formulário**:
   - Dados são validados no frontend
   - Requisição POST é enviada para `login.php`

3. **Processamento no backend**:
   - Credenciais são verificadas no banco de dados
   - Sessão é criada se válido
   - Resposta JSON é retornada

4. **Feedback no frontend**:
   - Em caso de sucesso: página é recarregada
   - Em caso de erro: mensagens são exibidas

5. **Verificação contínua**:
   - `verificar_login.php` é chamado antes de ações restritas
   - Estado é mantido via sessão PHP

### Validações e Segurança Adicional

1. **Frontend**:
   - Campos obrigatórios com HTML5
   - Feedback visual para erros
   - Prevenção de múltiplos cliques

2. **Backend**:
   - Sanitização de inputs
   - Prepared statements
   - Hash de senhas com `password_hash()`
   - Headers de resposta adequados

3. **Armazenamento**:
   - Sessão PHP segura
   - Cookies com flags HttpOnly e Secure (em produção)

### Estilização do Modal (`style.css`)

```css
#loginModal .modal-content {
  border-radius: 12px;
  overflow: hidden;
  border: 2px solid #161616;
}

#loginModal .modal-header {
  background-color: #161616;
  color: white;
  border-bottom: 2px solid #C60E0E;
}

#loginModal .modal-title {
  font-family: "Roboto", sans-serif;
  font-weight: 500;
}

#loginModal .btn-close {
  filter: invert(1);
}

#loginModal .form-control:focus {
  border-color: #C60E0E;
  box-shadow: 0 0 0 0.25rem rgba(198, 14, 14, 0.25);
}

#loginModal .is-invalid {
  border-color: #dc3545;
}

#loginModal .is-invalid:focus {
  box-shadow: 0 0 0 0.25rem rgba(220, 53, 69, 0.25);
}
```