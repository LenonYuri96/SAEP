function loadPublications() {
  fetch("../back/api/publicacoes.php")
    .then(handleResponse)
    .then(function (publications) {
      DOM.publicationsContainer.innerHTML = "";
      publications.forEach(renderPublication);
      setupPublicationEventListeners();
    })
    .catch(function (error) {
      console.error("Erro ao carregar publicações:", error);
      DOM.publicationsContainer.innerHTML = `
        <div class="alert alert-danger">
            Erro ao carregar publicações: ${error.message}
        </div>
      `;
    });
}

function renderPublication(pub) {
  const userInteraction = pub.user_interaction;
  const likeIcon =
    userInteraction === "like"
      ? "../front/assets/icons/flecha_cima_cheia.svg"
      : "../front/assets/icons/flecha_cima_vazia.svg";
  const dislikeIcon =
    userInteraction === "dislike"
      ? "../front/assets/icons/flecha_baixo_cheia.svg"
      : "../front/assets/icons/flecha_baixo_vazia.svg";

  const publicationElement = document.createElement("div");
  publicationElement.className = "publication";
  publicationElement.innerHTML = `
    <img src="../front/assets/img/${pub.imagem}" alt="${pub.titulo}" class="publication-image">
    <h3 class="publication-title">${pub.titulo}</h3>
    <div class="publication-location">${pub.localizacao} • ${pub.cidade}</div>
    <div class="interaction-icons">
      <div class="interaction-count">
        <img src="${likeIcon}" alt="Like" class="interaction-icon like-icon" data-publication-id="${pub.id}">
        <span class="like-count">${pub.likes}</span>
      </div>
      <div class="interaction-count">
        <img src="${dislikeIcon}" alt="Dislike" class="interaction-icon dislike-icon" data-publication-id="${pub.id}">
        <span class="dislike-count">${pub.deslikes}</span>
      </div>
      <div class="interaction-count comment-icon">
        <img src="../front/assets/icons/chat.svg" alt="Comentários" class="interaction-icon" data-publication-id="${pub.id}">
        <span class="comment-count">${pub.comentarios}</span>
      </div>
    </div>
  `;

  DOM.publicationsContainer.appendChild(publicationElement);
}

function setupPublicationEventListeners() {
  document.querySelectorAll(".like-icon").forEach((icon) => {
    icon.addEventListener("click", handleLike);
  });

  document.querySelectorAll(".dislike-icon").forEach((icon) => {
    icon.addEventListener("click", handleDislike);
  });

  document
    .querySelectorAll(".interaction-icon[data-publication-id]")
    .forEach((icon) => {
      if (icon.alt === "Comentários") {
        icon.addEventListener("click", handleCommentClick);
        icon.style.cursor = "pointer";
      }
    });
}

function handleLike(event) {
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

  const isCurrentlyLiked = likeIcon.src.includes("flecha_cima_cheia");
  const isCurrentlyDisliked = dislikeIcon.src.includes("flecha_baixo_cheia");

  sendInteraction(publicationId, "like")
    .then((data) => {
      if (data.action === "added") {
        likeIcon.src = "../front/assets/icons/flecha_cima_cheia.svg";
        likeCountElement.textContent =
          parseInt(likeCountElement.textContent) + 1;

        if (isCurrentlyDisliked) {
          dislikeIcon.src = "../front/assets/icons/flecha_baixo_vazia.svg";
          dislikeCountElement.textContent = Math.max(
            0,
            parseInt(dislikeCountElement.textContent) - 1
          );
        }
      } else if (data.action === "removed") {
        likeIcon.src = "../front/assets/icons/flecha_cima_vazia.svg";
        likeCountElement.textContent = Math.max(
          0,
          parseInt(likeCountElement.textContent) - 1
        );
      } else if (data.action === "updated") {
        likeIcon.src = "../front/assets/icons/flecha_cima_cheia.svg";
        likeCountElement.textContent =
          parseInt(likeCountElement.textContent) + 1;
        dislikeIcon.src = "../front/assets/icons/flecha_baixo_vazia.svg";
        dislikeCountElement.textContent = Math.max(
          0,
          parseInt(dislikeCountElement.textContent) - 1
        );
      }

      loadProfile();
    })
    .catch((error) => {
      console.error("Erro ao registrar like:", error);
      likeIcon.src = isCurrentlyLiked
        ? "../front/assets/icons/flecha_cima_vazia.svg"
        : "../front/assets/icons/flecha_cima_cheia.svg";
      likeCountElement.textContent = isCurrentlyLiked
        ? parseInt(likeCountElement.textContent) - 1
        : parseInt(likeCountElement.textContent) + 1;
    });
}

function handleDislike(event) {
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

  const isCurrentlyDisliked = dislikeIcon.src.includes("flecha_baixo_cheia");
  const isCurrentlyLiked = likeIcon.src.includes("flecha_cima_cheia");

  sendInteraction(publicationId, "dislike")
    .then((data) => {
      if (data.action === "added") {
        dislikeIcon.src = "../front/assets/icons/flecha_baixo_cheia.svg";
        dislikeCountElement.textContent =
          parseInt(dislikeCountElement.textContent) + 1;

        if (isCurrentlyLiked) {
          likeIcon.src = "../front/assets/icons/flecha_cima_vazia.svg";
          likeCountElement.textContent = Math.max(
            0,
            parseInt(likeCountElement.textContent) - 1
          );
        }
      } else if (data.action === "removed") {
        dislikeIcon.src = "../front/assets/icons/flecha_baixo_vazia.svg";
        dislikeCountElement.textContent = Math.max(
          0,
          parseInt(dislikeCountElement.textContent) - 1
        );
      } else if (data.action === "updated") {
        dislikeIcon.src = "../front/assets/icons/flecha_baixo_cheia.svg";
        dislikeCountElement.textContent =
          parseInt(dislikeCountElement.textContent) + 1;
        likeIcon.src = "../front/assets/icons/flecha_cima_vazia.svg";
        likeCountElement.textContent = Math.max(
          0,
          parseInt(likeCountElement.textContent) - 1
        );
      }

      loadProfile();
    })
    .catch((error) => {
      console.error("Erro ao registrar dislike:", error);
      dislikeIcon.src = isCurrentlyDisliked
        ? "../front/assets/icons/flecha_baixo_vazia.svg"
        : "../front/assets/icons/flecha_baixo_cheia.svg";
      dislikeCountElement.textContent = isCurrentlyDisliked
        ? parseInt(dislikeCountElement.textContent) - 1
        : parseInt(dislikeCountElement.textContent) + 1;
    });
}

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
    credentials: "include",
  }).then((response) => {
    if (!response.ok) {
      return response.json().then((err) => {
        throw new Error(err.error || "Erro na requisição");
      });
    }
    return response.json();
  });
}
