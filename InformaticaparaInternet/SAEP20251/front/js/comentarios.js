/**
 * Arquivo comentarios.js - Gerencia toda a lógica de comentários do sistema
 * Dependências:
 * - STATE: Objeto global que armazena o estado da aplicação
 * - DOM: Objeto global com referências aos elementos da página
 * - Funções handleResponse, loadPublications (definidas em outros arquivos)
 */

// Função principal para lidar com clique em comentários
function handleCommentClick(event) {
  // Armazena o ID da publicação clicada no estado global
  STATE.currentPublicationId = event.target.getAttribute("data-publication-id");

  // Se usuário não está logado, mostra modal de login e interrompe
  if (!STATE.currentUser) {
    DOM.loginModal.show();
    return;
  }

  // Prepara o modal de comentários e carrega os detalhes
  resetCommentModal();
  loadPublicationDetails();
}

// Reseta o modal de comentários para estado inicial
function resetCommentModal() {
  DOM.publicationTitle.textContent = "Carregando..."; // Texto temporário
  DOM.publicationLocation.textContent = ""; // Limpa localização
  DOM.publicationImage.src = ""; // Limpa imagem
  DOM.publicationImage.alt = ""; // Limpa texto alternativo
  DOM.commentsContainer.innerHTML = ""; // Limpa comentários
  DOM.commentText.value = ""; // Limpa campo de texto
  DOM.submitComment.disabled = true; // Desabilita botão de enviar
}

// Carrega os detalhes de uma publicação específica
function loadPublicationDetails() {
  // Busca os dados da publicação no backend
  fetch(`../back/api/publicacoes.php?id=${STATE.currentPublicationId}`)
    .then(handleResponse) // Processa a resposta
    .then((publication) => {
      if (!publication) throw new Error("Dados da publicação inválidos");

      // Atualiza o título da publicação (usa fallbacks caso não exista)
      DOM.publicationTitle.textContent =
        publication.titulo || publication.titulo_prato || "Sem título";

      // Atualiza a localização (com fallbacks)
      DOM.publicationLocation.textContent = `${
        publication.localizacao || "Local desconhecido"
      } • ${publication.cidade || "Cidade desconhecida"}`;

      // Define a imagem (usa fallback se não existir)
      const imgPath = publication.imagem
        ? `./assets/img/${publication.imagem}`
        : "./assets/img/logo_sabor_de_minas.png";

      DOM.publicationImage.src = imgPath;
      DOM.publicationImage.alt = publication.titulo || "Imagem da publicação";

      // Fallback para caso a imagem não carregue
      DOM.publicationImage.onerror = () => {
        DOM.publicationImage.src = "./assets/img/logo_sabor_de_minas.png";
      };

      // Busca os comentários da publicação
      return fetch(
        `../back/api/comentarios.php?publicacao_id=${STATE.currentPublicationId}`
      );
    })
    .then(handleResponse)
    .then((comments) => {
      renderComments(comments); // Renderiza os comentários
      DOM.commentsModal.show(); // Mostra o modal
    })
    .catch((error) => {
      console.error("Erro:", error);
      // Mostra mensagem de erro no container de comentários
      DOM.commentsContainer.innerHTML = `
          <div class="alert alert-danger">${error.message}</div>
        `;
      DOM.commentsModal.show();
    });
}

// Renderiza a lista de comentários no modal
function renderComments(comments) {
  // Mensagem caso não haja comentários
  DOM.commentsContainer.innerHTML =
    comments.length === 0
      ? `<div class="alert alert-info">Nenhum comentário ainda. Seja o primeiro a comentar!</div>`
      : "";

  // Para cada comentário, cria um elemento HTML
  comments.forEach((comment) => {
    const commentElement = document.createElement("div");
    commentElement.className = "comment mb-3 p-3 border rounded";

    // Define a imagem do usuário (com fallback)
    const userImage = comment.usuario_foto
      ? `./assets/img/${comment.usuario_foto}`
      : "./assets/img/default-user.jpg";

    // HTML do comentário
    commentElement.innerHTML = `
        <div class="comment-header d-flex align-items-center mb-2">
          <img src="${userImage}" 
               alt="${comment.usuario_nome}" 
               class="comment-user-image rounded-circle me-2" 
               width="40" height="40"
               onerror="this.src='./assets/img/default-user.jpg'">
          <div>
            <strong class="comment-user-name d-block">${
              comment.usuario_nome
            }</strong>
            <small class="text-muted comment-time">${formatDate(
              comment.created_at
            )}</small>
          </div>
          ${
            // Mostra botões de edição/exclusão apenas para o dono do comentário
            STATE.currentUser && comment.usuario_id === STATE.currentUser.id
              ? `
            <div class="comment-actions ms-auto">
              <button class="btn btn-sm btn-outline-secondary edit-comment" 
                      data-comment-id="${comment.id}">
                <i class="bi bi-pencil"></i>
              </button>
              <button class="btn btn-sm btn-outline-danger delete-comment" 
                      data-comment-id="${comment.id}">
                <i class="bi bi-trash"></i>
              </button>
            </div>
          `
              : ""
          }
        </div>
        <div class="comment-text">${comment.texto}</div>
        `;

    // Adiciona o comentário ao container
    DOM.commentsContainer.appendChild(commentElement);
  });

  // Configura listeners para os botões de edição
  document.querySelectorAll(".edit-comment").forEach((btn) => {
    btn.addEventListener("click", handleEditComment);
  });

  // Configura listeners para os botões de exclusão
  document.querySelectorAll(".delete-comment").forEach((btn) => {
    btn.addEventListener("click", handleDeleteComment);
  });
}

// Lida com o envio de um novo comentário
function handleCommentSubmit() {
  const text = DOM.commentText.value.trim();

  // Verifica se há texto e se há uma publicação selecionada
  if (text && STATE.currentPublicationId) {
    // Envia o comentário para o backend
    fetch("../back/api/comentarios.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        publicacao_id: STATE.currentPublicationId,
        texto: text,
      }),
      credentials: "include",
    })
      .then(handleResponse)
      .then((data) => {
        if (data.success) {
          // Limpa o campo e recarrega os comentários
          DOM.commentText.value = "";
          DOM.submitComment.disabled = true;
          loadComments();
          loadPublications(); // Atualiza a lista de publicações
        }
      })
      .catch((error) => console.error("Erro ao adicionar comentário:", error));
  }
}

// Carrega os comentários da publicação atual
function loadComments() {
  if (!STATE.currentPublicationId) return;

  fetch(
    `../back/api/comentarios.php?publicacao_id=${STATE.currentPublicationId}`
  )
    .then(handleResponse)
    .then((comments) => renderComments(comments))
    .catch((error) => console.error("Erro ao carregar comentários:", error));
}

// Lida com a edição de um comentário
function handleEditComment(event) {
  const commentId = event.target.getAttribute("data-comment-id");
  const commentElement = event.target.closest(".comment");
  const commentTextElement = commentElement.querySelector(".comment-text");
  const originalText = commentTextElement.textContent;

  // Cria formulário de edição
  const editForm = document.createElement("div");
  editForm.className = "edit-comment-form mt-2";
  editForm.innerHTML = `
      <textarea class="form-control mb-2">${originalText}</textarea>
      <div class="d-flex justify-content-end gap-2">
        <button class="btn btn-sm btn-outline-secondary cancel-edit">Cancelar</button>
        <button class="btn btn-sm btn-primary save-edit">Salvar</button>
      </div>
    `;

  // Substitui o texto pelo formulário
  commentTextElement.replaceWith(editForm);
  const textarea = editForm.querySelector("textarea");
  textarea.focus(); // Foca no campo de texto

  // Listener para cancelar edição
  editForm.querySelector(".cancel-edit").addEventListener("click", () => {
    editForm.replaceWith(commentTextElement);
  });

  // Listener para salvar edição
  editForm.querySelector(".save-edit").addEventListener("click", () => {
    const newText = textarea.value.trim();
    if (newText && newText !== originalText) {
      updateComment(commentId, newText)
        .then((data) => {
          if (data.success) {
            // Atualiza o texto e remove o formulário
            commentTextElement.textContent = newText;
            editForm.replaceWith(commentTextElement);
          }
        })
        .catch((error) => {
          console.error("Erro ao atualizar comentário:", error);
          alert(
            "Erro ao atualizar comentário: " +
              (error.message || "Dados incompletos")
          );
        });
    } else {
      editForm.replaceWith(commentTextElement);
    }
  });
}

// Atualiza um comentário no backend
function updateComment(commentId, text) {
  return fetch("../back/api/comentarios.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      id: commentId,
      texto: text,
      _method: "PUT", // Método override para PUT
    }),
    credentials: "include",
  }).then(handleResponse);
}

// Lida com a solicitação de exclusão de comentário
function handleDeleteComment(event) {
  STATE.commentToDelete = event.target.getAttribute("data-comment-id");
  DOM.confirmDeleteModal.show(); // Mostra modal de confirmação
}

// Confirma e executa a exclusão do comentário
function confirmCommentDelete() {
  if (!STATE.commentToDelete) return;

  fetch("../back/api/comentarios.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      id: STATE.commentToDelete,
      _method: "DELETE", // Método override para DELETE
    }),
    credentials: "include",
  })
    .then(handleResponse)
    .then((data) => {
      if (data.success) {
        DOM.confirmDeleteModal.hide();
        loadComments(); // Recarrega comentários
        loadPublications(); // Recarrega publicações
      }
    })
    .catch((error) => console.error("Erro ao excluir comentário:", error));
}

/**
 * Funcionamento geral:
 *
 * 1. handleCommentClick: Ponto de entrada para interação com comentários
 * 2. loadPublicationDetails: Carrega dados da publicação e comentários
 * 3. renderComments: Exibe os comentários na interface
 * 4. handleCommentSubmit: Envia novo comentário
 * 5. handleEditComment/handleDeleteComment: Gerencia edição/exclusão
 *
 * O sistema mantém o estado da publicação atual em STATE.currentPublicationId
 * e sincroniza com a interface através das funções de renderização.
 *
 * Observações:
 * - Usa fallbacks robustos para dados faltantes
 * - Implementa edição in-place de comentários
 * - Segurança: Só mostra ações para donos dos comentários
 * - Comunicação com backend via /back/api/comentarios.php
 */
