# Projeto Natureza Selvagem - Implementação Detalhada do Frontend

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

## Etapa 3: Implementação do Frontend (SPA)

### Arquivo `index.html` - Estrutura Principal

```html
<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Natureza Selvagem</title>
    <!-- Fontes do Google -->
    <link href="https://fonts.googleapis.com/css2?family=Concert+One&family=Roboto:wght@400;500&display=swap" rel="stylesheet">
    <!-- Bootstrap CSS -->
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.5/dist/css/bootstrap.min.css" rel="stylesheet">
    <!-- CSS Customizado -->
    <link href="./assets/css/style.css" rel="stylesheet" />
</head>
<body>
    <!-- Cabeçalho -->
    <header class="bg-white shadow-sm">
        <div class="container py-3 d-flex justify-content-between align-items-center">
            <h1 class="logo">NATUREZA SELVAGEM</h1>
            <button id="loginBtn" class="btn btn-login">Login</button>
        </div>
    </header>

    <!-- Conteúdo Principal -->
    <main class="container my-4">
        <div class="gallery row" id="app">
            <!-- Galeria será preenchida dinamicamente via JavaScript -->
        </div>
    </main>

    <!-- Rodapé -->
    <footer class="footer mt-5 py-3">
        <div class="container d-flex justify-content-between align-items-center">
            <span class="logo">NATUREZA SELVAGEM</span>
            <div class="d-flex gap-2">
                <img src="./assets/images/twitter.svg" alt="Twitter">
                <img src="./assets/images/instagram.svg" alt="Instagram">
                <img src="./assets/images/youtube.svg" alt="YouTube">
                <img src="./assets/images/tiktok.svg" alt="TikTok">
            </div>
            <span>&copy; 2024</span>
        </div>
    </footer>

    <!-- Scripts -->
    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.5/dist/js/bootstrap.bundle.min.js"></script>
    <script src="./assets/js/modal.js"></script>
    <script src="./assets/js/main.js"></script>
</body>
</html>
```

**Detalhes importantes:**
1. **Estrutura Semântica**: Uso correto de `<header>`, `<main>` e `<footer>`
2. **Responsividade**: Layout baseado no Bootstrap 5
3. **Fontes**: Roboto para textos e Concert One para a logo
4. **Carregamento de Scripts**: Ordem correta para evitar erros de dependência

### Arquivo `style.css` - Estilização Completa

```css
/* RESET E BASE */
* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

body {
  font-family: "Roboto", sans-serif;
  background-color: #f8f9fa;
  color: #212529;
  line-height: 1.6;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

/* HEADER */
header {
  background-color: #ffffff;
  padding: 1rem 0;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  position: sticky;
  top: 0;
  z-index: 1000;
}

.logo {
  font-family: "Concert One", cursive;
  font-size: 2rem;
  color: #161616;
  text-shadow: 1px 1px 2px rgba(0,0,0,0.1);
  margin: 0;
}

/* GALERIA */
.gallery {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
  padding: 1rem 0;
}

.gallery-item {
  position: relative;
  border-radius: 8px;
  overflow: hidden;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  transition: transform 0.3s ease, box-shadow 0.3s ease;
}

.gallery-item:hover {
  transform: translateY(-5px);
  box-shadow: 0 6px 12px rgba(0,0,0,0.15);
}

/* INTERAÇÕES */
.photo-actions {
  position: absolute;
  bottom: 1rem;
  left: 1rem;
  display: flex;
  gap: 1rem;
  background: rgba(22, 22, 22, 0.7);
  padding: 0.5rem 1rem;
  border-radius: 2rem;
  backdrop-filter: blur(5px);
}

.photo-actions button {
  background: transparent;
  border: none;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
}

.photo-actions button:hover {
  transform: scale(1.1);
}

.photo-actions img {
  width: 1.2rem;
  height: 1.2rem;
  transition: all 0.2s ease;
}

/* ESTADOS DE CURTIDA */
.btn-like.liked img {
  filter: invert(27%) sepia(60%) saturate(3103%) hue-rotate(336deg) brightness(89%) contrast(97%);
}

/* MODAIS */
.modal-content {
  border-radius: 12px;
  overflow: hidden;
  border: none;
}

.modal-header {
  background-color: #161616;
  color: white;
  border-bottom: 2px solid #C60E0E;
}

.modal-title {
  font-family: "Roboto", sans-serif;
  font-weight: 500;
}

/* FOOTER */
.footer {
  background-color: #161616;
  color: #ffffff;
  padding: 1.5rem 0;
  margin-top: auto;
}

.footer .logo {
  color: #ffffff;
}

.footer img {
  width: 1.5rem;
  height: 1.5rem;
  transition: transform 0.3s ease;
}

.footer img:hover {
  transform: scale(1.2);
}

/* RESPONSIVIDADE */
@media (max-width: 768px) {
  .logo {
    font-size: 1.5rem;
  }
  
  .gallery {
    grid-template-columns: 1fr;
  }
}
```

**Principais características:**
1. **Sistema de Design**: Cores (#161616, #FFFFFF, #C60E0E) conforme especificado
2. **Efeitos Visuais**: Transições suaves e hover states
3. **Modais**: Estilização consistente com o tema
4. **Responsividade**: Adaptação para mobile

### Arquivo `main.js` - Lógica Principal

```javascript
// Configuração inicial
document.addEventListener('DOMContentLoaded', () => {
    // Carrega a galeria após 100ms para garantir que todos os recursos estejam prontos
    setTimeout(loadGallery, 100);
    
    // Configura o botão de login
    const loginBtn = document.getElementById('loginBtn');
    loginBtn.addEventListener('click', () => {
        // Remove o modal existente se houver
        const existingModal = document.getElementById('loginModal');
        if (existingModal) existingModal.remove();

        // Carrega o modal de login dinamicamente
        fetch('./login.html')
            .then(response => response.text())
            .then(html => {
                document.body.insertAdjacentHTML('beforeend', html);
                const modal = new bootstrap.Modal(document.getElementById('loginModal'));
                
                // Configura o evento de login
                document.getElementById('btnEntrar')?.addEventListener('click', fazerLogin);
                modal.show();
            });
    });
});

function fazerLogin() {
  const form = document.getElementById("loginForm");
  const formData = new FormData(form);

  fetch("../backend/acesso/login.php", {
    method: "POST",
    body: formData,
    headers: {
      Accept: "application/json",
    },
  })
    .then((response) => {
      if (!response.ok) {
        throw new Error("Erro na requisição");
      }
      return response.json();
    })
    .then((data) => {
      if (data.success) {
        // Fechar o modal após login bem-sucedido
        const modal = bootstrap.Modal.getInstance(
          document.getElementById("loginModal")
        );
        modal.hide();
        location.reload();
      } else {
        alert(data.message);
        // Destacar campos inválidos
        document.getElementById("telefone").classList.add("is-invalid");
        document.getElementById("senha").classList.add("is-invalid");
      }
    })
    .catch((error) => {
      console.error("Erro:", error);
      alert("Ocorreu um erro durante o login. Por favor, tente novamente.");
    });
}

// Função principal para carregar a galeria
async function loadGallery() {
    try {
        // 1. Verifica o status de login
        const loginCheck = await fetch('../backend/acesso/verificar_login.php')
            .then(res => res.json());
        
        window.loggedIn = loginCheck.logado;
        if (loggedIn) console.log('Usuário logado:', loginCheck.nome);

        // 2. Busca os dados das fotos do backend
        const photosResponse = await fetch('../backend/fotografias/buscar_dados_foto.php?operation=list');
        if (!photosResponse.ok) throw new Error('Erro ao buscar fotos');
        
        const photosData = await photosResponse.json();
        if (!photosData.success) throw new Error(photosData.message);

        // 3. Mapeia nomes de arquivo para IDs
        const photoMap = {};
        photosData.fotos.forEach(foto => {
            photoMap[foto.nome_arquivo] = foto.id;
        });

        // 4. Gera o HTML da galeria
        const app = document.getElementById('app');
        app.innerHTML = generateGalleryLayout(photoMap);

        // 5. Configura os eventos de interação
        setupGalleryInteractions();

        // 6. Carrega as interações (likes e comentários)
        await loadInteractions();
    } catch (error) {
        console.error('Erro ao carregar galeria:', error);
        alert('Erro ao carregar as fotos. Por favor, recarregue a página.');
    }
}

// Gera o layout da galeria baseado no grid
function generateGalleryLayout(photoMap) {
    const photos = [
        'selva.jpg', 'montanhas.jpg', 'cachoeira.jpg', 'florestas.jpg',
        'montanhaNevada.jpg', 'vulcao.jpg', 'picos.jpg', 'jungla.jpg'
    ];

    return `
        <div class="row g-3">
            <!-- Primeira linha - Destaque -->
            <div class="col-md-8">
                <div class="gallery-item h-100">
                    <img src="./assets/images/${photos[0]}" 
                         class="img-fluid w-100 h-100" 
                         data-photo="${photoMap[photos[0]]}">
                    ${generatePhotoActions(photoMap[photos[0]])}
                </div>
            </div>
            
            <!-- Segunda linha -->
            <div class="col-md-4">
                <div class="row g-3 h-100">
                    <div class="col-12">
                        <div class="gallery-item">
                            <img src="./assets/images/${photos[1]}" 
                                 class="img-fluid w-100" 
                                 data-photo="${photoMap[photos[1]]}">
                            ${generatePhotoActions(photoMap[photos[1]])}
                        </div>
                    </div>
                    <div class="col-12">
                        <div class="gallery-item">
                            <img src="./assets/images/${photos[2]}" 
                                 class="img-fluid w-100" 
                                 data-photo="${photoMap[photos[2]]}">
                            ${generatePhotoActions(photoMap[photos[2]])}
                        </div>
                    </div>
                </div>
            </div>
            
            <!-- Terceira linha -->
            <div class="col-md-4">
                <div class="gallery-item h-100">
                    <img src="./assets/images/${photos[3]}" 
                         class="img-fluid w-100 h-100" 
                         data-photo="${photoMap[photos[3]]}">
                    ${generatePhotoActions(photoMap[photos[3]])}
                </div>
            </div>
            
            <!-- Continuação do layout... -->
        </div>
    `;
}

// Gera os botões de ação para cada foto
function generatePhotoActions(photoId) {
    return `
        <div class="photo-actions">
            <button class="btn-like" data-photo="${photoId}">
                <img src="./assets/images/coracao.svg" alt="Curtir">
                <span class="like-count">0</span>
            </button>
            <button class="btn-comment" data-photo="${photoId}">
                <img src="./assets/images/chat.svg" alt="Comentar">
                <span class="comment-count">0</span>
            </button>
        </div>
    `;
}

// Configura os eventos de interação
function setupGalleryInteractions() {
    // Curtir foto
    document.querySelectorAll('.btn-like').forEach(btn => {
        btn.addEventListener('click', function() {
            const photoId = this.getAttribute('data-photo');
            verifyLogin(() => toggleLike(photoId));
        });
    });

    // Comentar/abrir modal
    document.querySelectorAll('.btn-comment, .gallery-item img').forEach(el => {
        el.addEventListener('click', function() {
            const photoId = this.getAttribute('data-photo');
            verifyLogin(() => window.abrirModalComentarios(photoId));
        });
    });
}

// Função para alternar like
async function toggleLike(photoId) {
    try {
        const response = await fetch('../backend/curtidas/curtir_foto.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ foto_id: photoId })
        });

        const data = await response.json();
        
        if (data.success) {
            updateLikeUI(photoId, data.usuario_curtiu, data.total_likes);
            
            // Notifica o sistema de interações
            if (window.interactionManager) {
                window.interactionManager.handleInteraction('like_update', photoId, {
                    total_likes: data.total_likes,
                    usuario_curtiu: data.usuario_curtiu
                });
            }
        } else {
            alert(data.message || 'Erro ao processar like');
        }
    } catch (error) {
        console.error('Erro:', error);
        alert('Erro ao conectar com o servidor');
    }
}

// Atualiza a UI após like
function updateLikeUI(photoId, userLiked, totalLikes) {
    // Atualiza contadores
    document.querySelectorAll(`[data-photo="${photoId}"] .like-count`)
        .forEach(el => el.textContent = totalLikes);
    
    // Atualiza estado visual
    document.querySelectorAll(`[data-photo="${photoId}"] .btn-like`)
        .forEach(btn => {
            btn.classList.toggle('liked', userLiked);
            const img = btn.querySelector('img');
            if (img) img.style.filter = userLiked ? 
                'invert(27%) sepia(60%) saturate(3103%) hue-rotate(336deg) brightness(89%) contrast(97%)' : 
                'none';
        });
}

// Carrega interações (likes e comentários)
async function loadInteractions() {
    try {
        const [likesResponse, commentsResponse] = await Promise.all([
            fetch('../backend/curtidas/carregar_curtidas.php'),
            fetch('../backend/comentarios/carregar_comentarios.php?contagem_geral=true')
        ]);

        const likesData = await likesResponse.json();
        const commentsData = await commentsResponse.json();

        // Processa likes
        if (likesData.success) {
            Object.entries(likesData.data).forEach(([photoId, info]) => {
                updateLikeUI(photoId, info.usuario_curtiu, info.total_likes);
            });
        }

        // Processa comentários
        if (commentsData.success) {
            Object.entries(commentsData.data).forEach(([photoId, total]) => {
                document.querySelectorAll(`[data-photo="${photoId}"] .comment-count`)
                    .forEach(el => el.textContent = total);
            });
        }
    } catch (error) {
        console.error('Erro ao carregar interações:', error);
    }
}

// Verifica login antes de ações
function verifyLogin(callback) {
    fetch('../backend/acesso/verificar_login.php')
        .then(response => response.json())
        .then(data => {
            if (data.logado) {
                callback();
            } else {
                // Mostra modal de login se não estiver logado
                const loginModal = document.getElementById('loginModal') || 
                                  bootstrap.Modal.getOrCreateInstance(document.getElementById('loginModal'));
                loginModal.show();
            }
        });
}

// Função de login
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
            window.location.reload();
        } else {
            alert(data.message || 'Erro ao fazer login');
        }
    });
}
```

**Principais funcionalidades:**
1. **Carregamento Dinâmico**: Galeria carregada via AJAX
2. **Interações**: Likes e comentários com atualização em tempo real
3. **Gerenciamento de Estado**: Controle de login e sessão
4. **Padrões Modernos**: Uso de async/await e fetch API

### Arquivos Complementares

#### `login.html` - Modal de Login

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
                    </div>
                    <div class="mb-3">
                        <label for="senha" class="form-label">Senha</label>
                        <input type="password" class="form-control" id="senha" name="senha" required>
                    </div>
                </form>
            </div>
            <div class="modal-footer">
                <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Cancelar</button>
                <button type="button" id="btnEntrar" class="btn btn-primary">Entrar</button>
            </div>
        </div>
    </div>
</div>
```

#### `foto-modal.html` - Modal de Detalhes

```html
<div class="modal fade" id="fotoModal" tabindex="-1" aria-hidden="true">
    <div class="modal-dialog modal-lg modal-dialog-centered">
        <div class="modal-content">
            <div class="modal-header">
                <h5 class="modal-title" id="fotoTitulo">Título da Foto</h5>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Fechar"></button>
            </div>
            <div class="modal-body">
                <div class="row">
                    <div class="col-md-8">
                        <img id="fotoImagem" src="" class="img-fluid w-100" alt="">
                    </div>
                    <div class="col-md-4">
                        <div class="interactions d-flex justify-content-between mb-3">
                            <button id="modalLikeBtn" class="btn-like d-flex align-items-center gap-2">
                                <img src="./assets/images/coracao.svg" alt="Curtir">
                                <span class="like-count">0</span> curtidas
                            </button>
                            <div class="d-flex align-items-center gap-2">
                                <img src="./assets/images/chat.svg" alt="Comentários">
                                <span class="comment-count">0</span> comentários
                            </div>
                        </div>
                        
                        <div class="comments-container">
                            <div class="comments-list mb-3"></div>
                            <form class="comment-form d-flex gap-2">
                                <input type="text" class="form-control" placeholder="Adicione um comentário..." required>
                                <button type="submit" class="btn btn-primary">
                                    <img src="./assets/images/send.svg" alt="Enviar">
                                </button>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
```

#### `modal.js` - Gerenciamento de Modais

```javascript
class InteractionManager {
    constructor() {
        this.subscribers = [];
    }

    subscribe(callback) {
        this.subscribers.push(callback);
    }

    notifyAll(data) {
        this.subscribers.forEach(cb => cb(data));
    }

    handleInteraction(type, photoId, data) {
        this.notifyAll({ type, data: { photoId, ...data } });
    }
}

// Instância global
window.interactionManager = new InteractionManager();

// Função para abrir modal de comentários
window.abrirModalComentarios = async function(photoId) {
    try {
        // Verifica login
        const loginCheck = await fetch('../backend/acesso/verificar_login.php')
            .then(res => res.json());
        
        if (!loginCheck.logado) {
            alert('Você precisa estar logado para ver os detalhes.');
            return;
        }

        // Busca dados da foto
        const response = await fetch(`../backend/fotografias/buscar_dados_foto.php?id=${photoId}`);
        const data = await response.json();
        
        if (!data.success) throw new Error(data.message);

        // Carrega o template do modal
        const modalHtml = await fetch('./foto-modal.html').then(res => res.text());
        document.body.insertAdjacentHTML('beforeend', modalHtml);
        
        // Configura o modal
        const modal = new bootstrap.Modal(document.getElementById('fotoModal'));
        const modalElement = document.getElementById('fotoModal');
        
        // Preenche os dados
        document.getElementById('fotoTitulo').textContent = data.foto.titulo || 'Sem título';
        document.getElementById('fotoImagem').src = `./assets/images/${data.foto.nome_arquivo}`;
        
        // Configura likes
        const likeBtn = document.getElementById('modalLikeBtn');
        likeBtn.setAttribute('data-photo', photoId);
        likeBtn.querySelector('.like-count').textContent = data.curtidas || 0;
        likeBtn.classList.toggle('liked', data.usuario_curtiu);
        
        // Configura comentários
        document.querySelector('.comment-count').textContent = data.comentarios || 0;
        
        // Carrega comentários
        loadComments(photoId);
        
        // Eventos
        likeBtn.addEventListener('click', () => window.toggleLike(photoId));
        
        document.querySelector('.comment-form').addEventListener('submit', (e) => {
            e.preventDefault();
            const input = e.target.querySelector('input');
            if (input.value.trim()) {
                sendComment(photoId, input.value.trim());
                input.value = '';
            }
        });
        
        // Mostra o modal
        modal.show();
        
        // Limpeza ao fechar
        modalElement.addEventListener('hidden.bs.modal', () => {
            modalElement.remove();
        });
    } catch (error) {
        console.error('Erro ao abrir modal:', error);
        alert('Erro ao carregar detalhes da foto');
    }
};

// Funções auxiliares
async function loadComments(photoId) {
    try {
        const response = await fetch(`../backend/comentarios/carregar_comentarios.php?foto_id=${photoId}`);
        const data = await response.json();
        
        if (data.success) {
            const commentsList = document.querySelector('.comments-list');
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

async function sendComment(photoId, text) {
    try {
        const response = await fetch('../backend/comentarios/enviar_comentario.php', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ foto_id: photoId, texto: text })
        });
        
        const data = await response.json();
        
        if (data.success) {
            loadComments(photoId);
            document.querySelector('.comment-count').textContent = data.total_comments;
            
            // Notifica o sistema
            window.interactionManager?.handleInteraction('comment_update', photoId, {
                total_comments: data.total_comments
            });
        } else {
            alert(data.message || 'Erro ao enviar comentário');
        }
    } catch (error) {
        console.error('Erro ao enviar comentário:', error);
    }
}
```
