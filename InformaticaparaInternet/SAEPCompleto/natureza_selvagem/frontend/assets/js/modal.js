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

// Cria a instância global
const interactionManager = new InteractionManager();

// Listener para mudanças no storage
window.addEventListener("storage", (event) => {
  if (event.key.startsWith("photo_")) {
    const photoId = event.key.split("_")[1];
    const data = JSON.parse(event.newValue);
    interactionManager.notifyAll({
      type: "storage_update",
      data: { photoId, ...data },
    });
  }
});

// Exporta para uso global
window.interactionManager = interactionManager;

// Função global para abrir o modal
window.abrirModalComentarios = async function (photoId) {
  // Verificação adicional no backend
  const loginCheck = await fetch("../backend/acesso/verificar_login.php")
    .then((res) => res.json())
    .catch(() => ({ logado: false }));

  if (!loginCheck.logado) {
    alert("Você precisa estar logado para ver os detalhes.");
    return;
  }

  fetch(`../backend/fotografias/buscar_dados_foto.php?id=${photoId}`)
    .then((response) => response.json())
    .then((data) => {
      if (!data.success) {
        alert(data.message);
        return;
      }

      fetch("./foto-modal.html")
        .then((response) => response.text())
        .then((html) => {
          document.body.insertAdjacentHTML("beforeend", html);
          setupModal(photoId, data);
        });
    })
    .catch((error) => {
      console.error("Erro:", error);
      alert("Erro ao carregar dados da foto");
    });
};

function setupModal(photoId, data) {
  // Preencher dados
  document.getElementById("fotoTitulo").textContent =
    data.foto.titulo || "Sem título";
  document.getElementById(
    "fotoImagem"
  ).src = `./assets/images/${data.foto.nome_arquivo}`;

  // Configurar likes
  const likeBtn = document.getElementById("modalLikeBtn");
  likeBtn.setAttribute("data-photo", photoId);
  likeBtn.querySelector(".like-count").textContent = data.curtidas || 0;
  likeBtn.classList.toggle("liked", data.usuario_curtiu);

  // Atualiza a imagem do coração diretamente
  const heartImg = likeBtn.querySelector("img");
  if (heartImg) {
    heartImg.classList.toggle("liked", data.usuario_curtiu);
  }

  // Configurar comentários
  const commentBtn = document.getElementById("modalCommentBtn");
  commentBtn.querySelector(".comment-count").textContent =
    data.comentarios || 0;

  // Carregar comentários
  carregarComentarios(photoId);

  // Eventos
  likeBtn.addEventListener("click", function () {
    window.toggleLike(photoId);
  });

  document
    .querySelector(".comment-form")
    .addEventListener("submit", function (e) {
      e.preventDefault();
      const textarea = this.querySelector("textarea");
      if (textarea.value.trim()) {
        enviarComentario(photoId, textarea.value);
        textarea.value = "";
      }
    });

  // Mostrar modal
  const modal = new bootstrap.Modal(document.getElementById("fotoModal"));
  modal.show();

  // Limpeza ao fechar
  document
    .getElementById("fotoModal")
    .addEventListener("hidden.bs.modal", function () {
      this.remove();
    });
}

function carregarComentarios(photoId) {
  fetch(`../backend/comentarios/carregar_comentarios.php?foto_id=${photoId}`)
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        const commentsList = document.querySelector(".comments-list");
        commentsList.innerHTML = data.comentarios
          .map(
            (comment) => `
          <div class="comment mb-3">
            <div class="d-flex align-items-center mb-1">
              <strong class="me-2">${comment.nome_usuario}</strong>
              <small class="text-muted">${new Date(
                comment.data
              ).toLocaleString()}</small>
            </div>
            <p>${comment.texto}</p>
          </div>
        `
          )
          .join("");
      }
    })
    .catch((error) => console.error("Erro ao carregar comentários:", error));
}

function enviarComentario(photoId, texto) {
  const formData = new FormData();
  formData.append("foto_id", photoId);
  formData.append("texto", texto);

  fetch("../backend/comentarios/enviar_comentario.php", {
    method: "POST",
    body: formData,
  })
    .then((response) => response.json())
    .then((data) => {
      if (data.success) {
        if (window.interactionManager) {
          window.interactionManager.handleInteraction(
            "comment_update",
            photoId,
            {
              total_comments: data.total_comments,
            }
          );
        }
        carregarComentarios(photoId);
        document.querySelector(".comment-count").textContent =
          data.total_comments;
      } else {
        alert(data.message || "Erro ao enviar comentário");
      }
    })
    .catch((error) => console.error("Erro:", error));
}

// Estilos CSS dinâmicos para o modal
const style = document.createElement("style");
style.textContent = `
  .clickable-image {
    cursor: pointer;
    transition: transform 0.3s ease;
    height: 200px;
    object-fit: cover;
  }
  .clickable-image:hover {
    transform: scale(1.02);
  }
  .gallery-item {
    overflow: hidden;
    border-radius: 8px;
    box-shadow: 0 4px 8px rgba(0,0,0,0.1);
  }
  .modal-img-container {
    max-height: 70vh;
  }
`;
document.head.appendChild(style);
