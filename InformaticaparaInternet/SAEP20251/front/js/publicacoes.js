/**
 * Arquivo publicacoes.js - Gerencia o carregamento, exibição e interações com publicações
 * Dependências:
 * - STATE: Objeto global com estado da aplicação
 * - DOM: Objeto global com referências aos elementos HTML
 * - Funções handleResponse, formatDate (definidas em globals.js)
 */

/**
 * Carrega publicações da API e exibe na página
 */
function loadPublications() {
  // Faz requisição para API de publicações
  fetch("../back/api/publicacoes.php")
    .then(handleResponse) // Processa a resposta
    .then(function (publications) {
      DOM.publicationsContainer.innerHTML = ""; // Limpa container
      publications.forEach(renderPublication); // Renderiza cada publicação
      setupPublicationEventListeners(); // Configura interações
    })
    .catch(function (error) {
      console.error("Erro ao carregar publicações:", error);
      // Exibe mensagem de erro
      DOM.publicationsContainer.innerHTML = `
        <div class="alert alert-danger">
            Erro ao carregar publicações: ${error.message}
        </div>
      `;
    });
}

/**
 * Renderiza uma única publicação no container
 * @param {Object} pub - Dados da publicação
 */
function renderPublication(pub) {
  // Define ícones de like/dislike baseado na interação do usuário
  const userInteraction = pub.user_interaction;
  const likeIcon =
    userInteraction === "like"
      ? "./assets/icons/flecha_cima_cheia.svg" // Ícone preenchido se já curtiu
      : "./assets/icons/flecha_cima_vazia.svg"; // Ícone vazio se não curtiu
  const dislikeIcon =
    userInteraction === "dislike"
      ? "./assets/icons/flecha_baixo_cheia.svg" // Ícone preenchido se já descurtiu
      : "./assets/icons/flecha_baixo_vazia.svg"; // Ícone vazio se não descurtiu

  // Cria elemento HTML da publicação
  const publicationElement = document.createElement("div");
  publicationElement.className = "publication";
  publicationElement.innerHTML = `
    <!-- Imagem da publicação -->
    <img src="./assets/img/${pub.imagem}" alt="${pub.titulo}" class="publication-image">
    
    <!-- Título da publicação -->
    <h3 class="publication-title">${pub.titulo}</h3>
    
    <!-- Localização -->
    <div class="publication-location">${pub.localizacao} • ${pub.cidade}</div>
    
    <!-- Área de interações -->
    <div class="interaction-icons">
      <!-- Like -->
      <div class="interaction-count">
        <img src="${likeIcon}" alt="Like" class="interaction-icon like-icon" data-publication-id="${pub.id}">
        <span class="like-count">${pub.likes}</span>
      </div>
      
      <!-- Dislike -->
      <div class="interaction-count">
        <img src="${dislikeIcon}" alt="Dislike" class="interaction-icon dislike-icon" data-publication-id="${pub.id}">
        <span class="dislike-count">${pub.deslikes}</span>
      </div>
      
      <!-- Comentários -->
      <div class="interaction-count comment-icon">
        <img src="./assets/icons/chat.svg" alt="Comentários" class="interaction-icon" data-publication-id="${pub.id}">
        <span class="comment-count">${pub.comentarios}</span>
      </div>
    </div>
  `;

  // Adiciona publicação ao container
  DOM.publicationsContainer.appendChild(publicationElement);
}

/**
 * Configura event listeners para interações com publicações
 */
function setupPublicationEventListeners() {
  // Listeners para likes
  document.querySelectorAll(".like-icon").forEach((icon) => {
    icon.addEventListener("click", handleLike);
  });

  // Listeners para deslikes
  document.querySelectorAll(".dislike-icon").forEach((icon) => {
    icon.addEventListener("click", handleDislike);
  });

  // Listeners para comentários
  document
    .querySelectorAll(".interaction-icon[data-publication-id]")
    .forEach((icon) => {
      if (icon.alt === "Comentários") {
        icon.addEventListener("click", handleCommentClick);
        icon.style.cursor = "pointer"; // Altera cursor para indicar ação
      }
    });
}

/**
 * Manipula ação de like em uma publicação
 * @param {Event} event - Evento de clique
 */
function handleLike(event) {
  // Redireciona para login se usuário não autenticado
  if (!STATE.currentUser) {
    DOM.loginModal.show();
    return;
  }

  const publicationId = event.target.getAttribute("data-publication-id");
  const likeIcon = event.target;
  const likeCountElement = likeIcon.nextElementSibling;
  const dislikeIcon = likeIcon
    .closest(".interaction-icons")
    .querySelector(".dislike-icon");
  const dislikeCountElement = dislikeIcon.nextElementSibling;

  // Verifica estado atual dos ícones
  const isCurrentlyLiked = likeIcon.src.includes("flecha_cima_cheia");
  const isCurrentlyDisliked = dislikeIcon.src.includes("flecha_baixo_cheia");

  // Envia interação para o servidor
  sendInteraction(publicationId, "like")
    .then((data) => {
      // Atualiza UI conforme resposta do servidor
      if (data.action === "added") {
        // Novo like
        likeIcon.src = "./assets/icons/flecha_cima_cheia.svg";
        likeCountElement.textContent =
          parseInt(likeCountElement.textContent) + 1;

        // Remove dislike se existia
        if (isCurrentlyDisliked) {
          dislikeIcon.src = "./assets/icons/flecha_baixo_vazia.svg";
          dislikeCountElement.textContent = Math.max(
            0,
            parseInt(dislikeCountElement.textContent) - 1
          );
        }
      } else if (data.action === "removed") {
        // Remove like
        likeIcon.src = "./assets/icons/flecha_cima_vazia.svg";
        likeCountElement.textContent = Math.max(
          0,
          parseInt(likeCountElement.textContent) - 1
        );
      } else if (data.action === "updated") {
        // Troca dislike por like
        likeIcon.src = "./assets/icons/flecha_cima_cheia.svg";
        likeCountElement.textContent =
          parseInt(likeCountElement.textContent) + 1;
        dislikeIcon.src = "./assets/icons/flecha_baixo_vazia.svg";
        dislikeCountElement.textContent = Math.max(
          0,
          parseInt(dislikeCountElement.textContent) - 1
        );
      }

      // Atualiza perfil do usuário
      loadProfile();
    })
    .catch((error) => {
      console.error("Erro ao registrar like:", error);
      // Reverte alterações em caso de erro
      likeIcon.src = isCurrentlyLiked
        ? "./assets/icons/flecha_cima_vazia.svg"
        : "./assets/icons/flecha_cima_cheia.svg";
      likeCountElement.textContent = isCurrentlyLiked
        ? parseInt(likeCountElement.textContent) - 1
        : parseInt(likeCountElement.textContent) + 1;
    });
}

/**
 * Manipula ação de dislike em uma publicação
 * @param {Event} event - Evento de clique
 */
function handleDislike(event) {
  // Redireciona para login se usuário não autenticado
  if (!STATE.currentUser) {
    DOM.loginModal.show();
    return;
  }

  const publicationId = event.target.getAttribute("data-publication-id");
  const dislikeIcon = event.target;
  const dislikeCountElement = dislikeIcon.nextElementSibling;
  const likeIcon = dislikeIcon
    .closest(".interaction-icons")
    .querySelector(".like-icon");
  const likeCountElement = likeIcon.nextElementSibling;

  // Verifica estado atual dos ícones
  const isCurrentlyDisliked = dislikeIcon.src.includes("flecha_baixo_cheia");
  const isCurrentlyLiked = likeIcon.src.includes("flecha_cima_cheia");

  // Envia interação para o servidor
  sendInteraction(publicationId, "dislike")
    .then((data) => {
      // Atualiza UI conforme resposta do servidor
      if (data.action === "added") {
        // Novo dislike
        dislikeIcon.src = "./assets/icons/flecha_baixo_cheia.svg";
        dislikeCountElement.textContent =
          parseInt(dislikeCountElement.textContent) + 1;

        // Remove like se existia
        if (isCurrentlyLiked) {
          likeIcon.src = "./assets/icons/flecha_cima_vazia.svg";
          likeCountElement.textContent = Math.max(
            0,
            parseInt(likeCountElement.textContent) - 1
          );
        }
      } else if (data.action === "removed") {
        // Remove dislike
        dislikeIcon.src = "./assets/icons/flecha_baixo_vazia.svg";
        dislikeCountElement.textContent = Math.max(
          0,
          parseInt(dislikeCountElement.textContent) - 1
        );
      } else if (data.action === "updated") {
        // Troca like por dislike
        dislikeIcon.src = "./assets/icons/flecha_baixo_cheia.svg";
        dislikeCountElement.textContent =
          parseInt(dislikeCountElement.textContent) + 1;
        likeIcon.src = "./assets/icons/flecha_cima_vazia.svg";
        likeCountElement.textContent = Math.max(
          0,
          parseInt(likeCountElement.textContent) - 1
        );
      }

      // Atualiza perfil do usuário
      loadProfile();
    })
    .catch((error) => {
      console.error("Erro ao registrar dislike:", error);
      // Reverte alterações em caso de erro
      dislikeIcon.src = isCurrentlyDisliked
        ? "./assets/icons/flecha_baixo_vazia.svg"
        : "./assets/icons/flecha_baixo_cheia.svg";
      dislikeCountElement.textContent = isCurrentlyDisliked
        ? parseInt(dislikeCountElement.textContent) - 1
        : parseInt(dislikeCountElement.textContent) + 1;
    });
}

/**
 * Envia interação (like/dislike) para o servidor
 * @param {number} publicationId - ID da publicação
 * @param {string} type - Tipo de interação ('like' ou 'dislike')
 * @returns {Promise} Promise com resposta do servidor
 */
function sendInteraction(publicationId, type) {
  return fetch("../back/api/interacoes.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      publicacao_id: publicationId,
      tipo: type,
    }),
    credentials: "include", // Inclui cookies de autenticação
  }).then((response) => {
    if (!response.ok) {
      return response.json().then((err) => {
        throw new Error(err.error || "Erro na requisição");
      });
    }
    return response.json();
  });
}

/**
 * Funcionamento geral:
 *
 * 1. loadPublications(): Ponto de entrada - carrega e exibe publicações
 * 2. renderPublication(): Cria HTML para cada publicação
 * 3. setupPublicationEventListeners(): Configura interações
 * 4. handleLike/handleDislike: Gerem interações do usuário
 * 5. sendInteraction: Comunicação com backend
 *
 * Observações:
 * - Atualiza UI instantaneamente (otimista) e reverte em caso de erro
 * - Gerencia estados conflitantes (like/dislike)
 * - Sincroniza com perfil do usuário após interações
 * - Trata erros de forma robusta
 */
