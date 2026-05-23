if (!window.interactionManager) {
  console.error("InteractionManager não foi carregado!");
}

let loggedIn = false;
const fotos = [
  "selva.jpg",
  "montanhas.jpg",
  "cachoeira.jpg",
  "florestas.jpg",
  "montanhaNevada.jpg",
  "vulcao.jpg",
  "picos.jpg",
  "jungla.jpg",
];

window.loggedIn = false;

// Função para atualizar a aparência dos botões de like
function atualizarBotoesLike(
  fotoId,
  usuarioCurtiu,
  totalLikes,
  isInternalUpdate = false
) {
  // Atualiza todos os elementos com a classe like-count
  document
    .querySelectorAll(`[data-photo="${fotoId}"] .like-count`)
    .forEach((counter) => {
      counter.textContent = totalLikes;
    });

  // Atualiza todos os botões de like
  document
    .querySelectorAll(`[data-photo="${fotoId}"] .btn-like`)
    .forEach((btn) => {
      btn.classList.toggle("liked", usuarioCurtiu);

      // Atualiza diretamente a imagem SVG dentro do botão
      const img = btn.querySelector("img");
      if (img) {
        img.classList.toggle("liked", usuarioCurtiu);
      }
    });

  // Notifica o InteractionManager apenas se não for uma atualização interna
  if (window.interactionManager && !isInternalUpdate) {
    window.interactionManager.handleInteraction("like_update", fotoId, {
      usuario_curtiu: usuarioCurtiu,
      total_likes: totalLikes,
    });
  }
}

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

// Função global para verificar login
function verificarLogin(callback) {
  fetch("../backend/acesso/verificar_login.php")
    .then((response) => response.json())
    .then((data) => {
      if (data.logado) {
        callback();
      } else {
        const loginModalElement = document.getElementById("loginModal");
        if (loginModalElement) {
          bootstrap.Modal.getOrCreateInstance(loginModalElement).show();
        } else {
          fetch("../backend/acesso/login.php")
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
        }
      }
    });
}

// Função para carregar interações (likes e comentários)
async function carregarInteracoes() {
  try {
    const [curtidasResponse, comentariosResponse] = await Promise.all([
      fetch("../backend/curtidas/carregar_curtidas.php"),
      fetch(
        "../backend/comentarios/carregar_comentarios.php?contagem_geral=true"
      ),
    ]);

    const curtidasData = await curtidasResponse.json();
    const comentariosData = await comentariosResponse.json();

    if (curtidasData.success) {
      for (const [fotoId, info] of Object.entries(curtidasData.data)) {
        atualizarBotoesLike(fotoId, info.usuario_curtiu, info.total_likes);
      }
    }

    if (comentariosData.success) {
      for (const [fotoId, total] of Object.entries(comentariosData.data)) {
        document
          .querySelectorAll(`[data-photo="${fotoId}"] .comment-count`)
          .forEach((counter) => {
            counter.textContent = total;
          });
      }
    }
  } catch (error) {
    console.error("Erro ao carregar interações:", error);
  }
}

// Função para gerar ações da foto (like e comentário)
function photoActions(id) {
  return `
    <div class="photo-actions">
      <button class="btn-like" data-photo="${id}">
        <img src="./assets/images/coracao.svg" alt="Curtir">
        <span class="like-count">0</span>
      </button>
      <button class="btn-comment" data-photo="${id}">
        <img src="./assets/images/chat.svg" alt="Comentar">
        <span class="comment-count">0</span>
      </button>
    </div>
  `;
}

// Função para gerar uma linha da galeria
function generateGalleryRow(mainIndex, thumbIndices, colSize, fotoMap) {
  return `
    <div class="col-md-${colSize}">
      <div class="gallery-item position-relative">
        <img src="./assets/images/${fotos[mainIndex]}" 
             class="img-fluid w-100 clickable-image" 
             data-photo="${fotoMap[fotos[mainIndex]] || mainIndex}">
        ${photoActions(fotoMap[fotos[mainIndex]] || mainIndex)}
      </div>
      <div class="row mt-2 gx-2">
        ${thumbIndices
          .map(
            (i) => `
          <div class="col-6">
            <div class="gallery-item position-relative">
              <img src="./assets/images/${fotos[i]}" 
                   class="img-fluid w-100 clickable-image" 
                   data-photo="${fotoMap[fotos[i]] || i}">
              ${photoActions(fotoMap[fotos[i]] || i)}
            </div>
          </div>
        `
          )
          .join("")}
      </div>
    </div>
  `;
}

// Função para gerar um item da galeria
function generateGalleryItem(index, colSize, fotoMap) {
  return `
    <div class="col-md-${colSize}">
      <div class="gallery-item position-relative h-100">
        <img src="./assets/images/${fotos[index]}" 
             class="img-fluid w-100 h-100 clickable-image" 
             data-photo="${fotoMap[fotos[index]] || index}">
        ${photoActions(fotoMap[fotos[index]] || index)}
      </div>
    </div>
  `;
}

// Configura eventos da galeria
function setupGalleryEvents() {
  document.querySelectorAll(".btn-like").forEach((btn) => {
    btn.addEventListener("click", function () {
      const photoId = this.getAttribute("data-photo");
      verificarLogin(() => toggleLike(photoId));
    });
  });

  document
    .querySelectorAll(".btn-comment, .clickable-image")
    .forEach((element) => {
      element.addEventListener("click", function () {
        const photoId = this.getAttribute("data-photo");
        verificarLogin(() => {
          if (window.abrirModalComentarios) {
            window.abrirModalComentarios(photoId);
          } else {
            console.error("Função abrirModalComentarios não disponível");
            alert(`Detalhes da foto ${photoId}. Modal não carregado.`);
          }
        });
      });
    });
}

// Função para alternar like
async function toggleLike(photoId) {
  if (!loggedIn) return alert("Você precisa estar logado para curtir.");

  try {
    const response = await fetch("../backend/curtidas/curtir_foto.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ foto_id: photoId }),
    });

    const data = await response.json();

    if (data.success) {
      // Atualiza a UI imediatamente
      atualizarBotoesLike(photoId, data.usuario_curtiu, data.total_likes, true);

      // Notifica o sistema de interações
      if (window.interactionManager) {
        window.interactionManager.handleInteraction("like_update", photoId, {
          total_likes: data.total_likes,
          usuario_curtiu: data.usuario_curtiu,
        });
      }
    } else {
      alert(data.message || "Erro ao processar like");
    }
  } catch (error) {
    console.error("Erro:", error);
    alert("Erro ao conectar com o servidor");
  }
}

// Função principal para carregar a galeria
async function loadGallery() {
  try {
    // Verificar login
    const loginData = await fetch("../backend/acesso/verificar_login.php")
      .then((response) => response.json())
      .catch(() => ({ logado: false }));

    loggedIn = loginData.logado;
    if (loggedIn) console.log("Usuário logado:", loginData.nome);

    // Buscar IDs das fotos
    const response = await fetch(
      "../backend/fotografias/buscar_dados_foto.php?operation=list"
    );
    if (!response.ok) throw new Error("Erro ao buscar fotos");

    const data = await response.json();
    if (!data.success) throw new Error(data.message);

    // Mapear nomes para IDs
    const fotoMap = {};
    data.fotos.forEach((foto) => (fotoMap[foto.nome_arquivo] = foto.id));

    // Gerar layout
    const app = document.getElementById("app");
    app.innerHTML = `
      <main class="container my-4">
        <div class="row gx-3 gy-3 align-items-stretch">
          ${generateGalleryRow(0, [2, 3], 8, fotoMap)}
          ${generateGalleryItem(1, 4, fotoMap)}
          ${generateGalleryItem(4, 4, fotoMap)}
          ${generateGalleryRow(5, [6, 7], 8, fotoMap)}
        </div>
      </main>
    `;

    // Configurar eventos
    setupGalleryEvents();

    // Carrega interações (likes e comentários)
    await carregarInteracoes();
  } catch (error) {
    console.error("Erro ao carregar galeria:", error);
    alert("Erro ao carregar as fotos. Recarregue a página.");
  }
}

// Inicialização
document.addEventListener("DOMContentLoaded", () => {
  setTimeout(loadGallery, 100);

  const loginBtn = document.getElementById("loginBtn");
  loginBtn.addEventListener("click", function () {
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
      })
      .catch((error) => console.error("Erro ao carregar o modal:", error));
  });
});

// Configuração do InteractionManager
if (window.interactionManager) {
  window.interactionManager.subscribe(({ type, data }) => {
    if (type === "like_update") {
      atualizarBotoesLike(
        data.photoId,
        data.usuario_curtiu,
        data.total_likes,
        true
      );
    }
  });
}

window.toggleLike = toggleLike;
window.atualizarBotoesLike = atualizarBotoesLike;
