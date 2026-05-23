function handleCommentClick(event) {
  STATE.currentPublicationId = event.target.getAttribute("data-publication-id");

  if (!STATE.currentUser) {
    DOM.loginModal.show();
    return;
  }

  resetCommentModal();
  loadPublicationDetails();
}

function resetCommentModal() {
  DOM.publicationTitle.textContent = "Carregando...";
  DOM.publicationLocation.textContent = "";
  DOM.publicationImage.src = "";
  DOM.publicationImage.alt = "";
  DOM.commentsContainer.innerHTML = "";
  DOM.commentText.value = "";
  DOM.submitComment.disabled = true;
}

function loadPublicationDetails() {
  fetch(`../back/api/publicacoes.php?id=${STATE.currentPublicationId}`)
    .then(handleResponse)
    .then((publication) => {
      if (!publication) throw new Error("Dados da publicação inválidos");

      DOM.publicationTitle.textContent = publication.titulo || "Sem título";
      DOM.publicationLocation.textContent = `${
        publication.localizacao || "Local desconhecido"
      } • ${publication.cidade || "Cidade desconhecida"}`;

      const imgPath = publication.imagem
        ? `../front/assets/img/${publication.imagem}`
        : "../front/assets/img/logo_paisagens_do_brasil.png";

      DOM.publicationImage.src = imgPath;
      DOM.publicationImage.alt = publication.titulo || "Imagem da publicação";

      DOM.publicationImage.onerror = () => {
        DOM.publicationImage.src =
          "../front/assets/img/logo_paisagens_do_brasil.png";
      };

      return fetch(
        `../back/api/comentarios.php?publicacao_id=${STATE.currentPublicationId}`
      );
    })
    .then(handleResponse)
    .then((comments) => {
      renderComments(comments);
      DOM.commentsModal.show();
    })
    .catch((error) => {
      console.error("Erro:", error);
      DOM.commentsContainer.innerHTML = `<div class="alert alert-danger">${error.message}</div>`;
      DOM.commentsModal.show();
    });
}

function renderComments(comments) {
  DOM.commentsContainer.innerHTML =
    comments.length === 0
      ? `<div class="alert alert-info">Nenhum comentário ainda. Seja o primeiro a comentar!</div>`
      : "";

  comments.forEach((comment) => {
    const commentElement = document.createElement("div");
    commentElement.className = "comment mb-3 p-3 border rounded";

    const userImage = comment.usuario_foto
      ? `../front/assets/img/${comment.usuario_foto}`
      : "../front/assets/img/default-user.jpg";

    commentElement.innerHTML = `
      <div class="comment-header d-flex align-items-center mb-2">
        <img src="${userImage}" 
             alt="${comment.usuario_nome}" 
             class="comment-user-image rounded-circle me-2" 
             width="40" height="40"
             onerror="this.src='../front/assets/img/default-user.jpg'">
        <div>
          <strong class="comment-user-name d-block">${
            comment.usuario_nome
          }</strong>
          <small class="text-muted comment-time">${formatDate(
            comment.created_at
          )}</small>
        </div>
        ${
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
      <div class="comment-text">${comment.texto}</div>`;

    DOM.commentsContainer.appendChild(commentElement);
  });

  document.querySelectorAll(".edit-comment").forEach((btn) => {
    btn.addEventListener("click", handleEditComment);
  });

  document.querySelectorAll(".delete-comment").forEach((btn) => {
    btn.addEventListener("click", handleDeleteComment);
  });
}

function handleCommentSubmit() {
  const text = DOM.commentText.value.trim();

  if (text && STATE.currentPublicationId) {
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
          DOM.commentText.value = "";
          DOM.submitComment.disabled = true;
          loadComments();
          loadPublications();
        }
      })
      .catch((error) => console.error("Erro ao adicionar comentário:", error));
  }
}

function loadComments() {
  if (!STATE.currentPublicationId) return;

  fetch(
    `../back/api/comentarios.php?publicacao_id=${STATE.currentPublicationId}`
  )
    .then(handleResponse)
    .then((comments) => renderComments(comments))
    .catch((error) => console.error("Erro ao carregar comentários:", error));
}

function handleEditComment(event) {
  const commentId = event.target.getAttribute("data-comment-id");
  const commentElement = event.target.closest(".comment");
  const commentTextElement = commentElement.querySelector(".comment-text");
  const originalText = commentTextElement.textContent;

  const editForm = document.createElement("div");
  editForm.className = "edit-comment-form mt-2";
  editForm.innerHTML = `
    <textarea class="form-control mb-2">${originalText}</textarea>
    <div class="d-flex justify-content-end gap-2">
      <button class="btn btn-sm btn-outline-secondary cancel-edit">Cancelar</button>
      <button class="btn btn-sm btn-primary save-edit">Salvar</button>
    </div>`;

  commentTextElement.replaceWith(editForm);
  const textarea = editForm.querySelector("textarea");
  textarea.focus();

  editForm.querySelector(".cancel-edit").addEventListener("click", () => {
    editForm.replaceWith(commentTextElement);
  });

  editForm.querySelector(".save-edit").addEventListener("click", () => {
    const newText = textarea.value.trim();
    if (newText && newText !== originalText) {
      updateComment(commentId, newText)
        .then((data) => {
          if (data.success) {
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

function updateComment(commentId, text) {
  return fetch("../back/api/comentarios.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ id: commentId, texto: text, _method: "PUT" }),
    credentials: "include",
  }).then(handleResponse);
}

function handleDeleteComment(event) {
  STATE.commentToDelete = event.target.getAttribute("data-comment-id");
  DOM.confirmDeleteModal.show();
}

function confirmCommentDelete() {
  if (!STATE.commentToDelete) return;

  fetch("../back/api/comentarios.php", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ id: STATE.commentToDelete, _method: "DELETE" }),
    credentials: "include",
  })
    .then(handleResponse)
    .then((data) => {
      if (data.success) {
        DOM.confirmDeleteModal.hide();
        loadComments();
        loadPublications();
      }
    })
    .catch((error) => console.error("Erro ao excluir comentário:", error));
}
