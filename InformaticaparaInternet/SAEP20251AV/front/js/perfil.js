function loadProfile() {
  if (STATE.currentUser) {
    loadUserProfile();
  } else {
    loadDefaultProfile();
  }
}

function loadUserProfile() {
  fetch("../back/api/auth.php", {
    method: "GET",
    credentials: "include",
  })
    .then(handleResponse)
    .then(function (data) {
      if (data.authenticated) {
        fetchUserStats(data.usuario.id);
      }
    });
}

function fetchUserStats(userId) {
  fetch(`../back/api/interacoes.php?usuario_id=${userId}`)
    .then(handleResponse)
    .then((stats) => {
      renderProfile({
        foto: STATE.currentUser.foto_perfil || "default-user.jpg",
        nome: STATE.currentUser.nome,
        likes: stats.likes || 0,
        deslikes: stats.deslikes || 0,
      });
    });
}

function loadDefaultProfile() {
  fetch("../back/api/publicacoes.php")
    .then(handleResponse)
    .then((publications) => {
      if (publications.length > 0) {
        const totalLikes = publications.reduce(
          (sum, pub) => sum + (parseInt(pub.likes) || 0),
          0
        );
        const totalDeslikes = publications.reduce(
          (sum, pub) => sum + (parseInt(pub.deslikes) || 0),
          0
        );

        renderProfile({
          foto: "logo_paisagens_do_brasil.png",
          nome: "Paisagens do Brasil",
          likes: totalLikes,
          deslikes: totalDeslikes,
        });
      }
    });
}

function renderProfile({ foto, nome, likes, deslikes }) {
  DOM.profileSection.innerHTML = `
    <div class="profile-section">
      <img src="../front/assets/img/${foto}" alt="${nome}" class="profile-logo">
      <div class="profile-name">${nome}</div>
      <div class="profile-divider"></div>
      <div class="interaction-count">
        <div class="interaction-item">
          <div class="interaction-number">${likes}</div>
          <div>Likes</div>
        </div>
        <div class="interaction-item">
          <div class="interaction-number">${deslikes}</div>
          <div>Deslikes</div>
        </div>
      </div>
    </div>
  `;
}
