function checkAuth() {
  return fetch("../back/api/auth.php", {
    method: "GET",
    credentials: "include",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
  })
    .then(handleResponse)
    .then(function (data) {
      if (data.authenticated) {
        STATE.currentUser = data.usuario;
        updateUIForLoggedInUser();
        return true;
      } else {
        STATE.currentUser = null;
        updateUIForGuest();
        return false;
      }
    })
    .catch(function (error) {
      console.error("Erro ao verificar autenticação:", error);
      return false;
    });
}

function handleLoginButtonClick() {
  if (STATE.currentUser) {
    logoutUser();
  } else {
    DOM.loginModal.show();
  }
}

function logoutUser() {
  fetch("../back/api/auth.php", {
    method: "DELETE",
    credentials: "include",
  })
    .then(handleResponse)
    .then((data) => {
      if (data.success) {
        STATE.currentUser = null;
        updateUIForGuest();
        loadProfile();
        loadPublications();
      }
    })
    .catch((error) => console.error("Erro ao fazer logout:", error));
}

function handleLoginSubmit() {
  const email = document.getElementById("email").value;
  const senha = document.getElementById("senha").value;

  if (!email || !senha) {
    showLoginError("Email e senha são obrigatórios");
    return;
  }

  hideLoginError();

  fetch("../back/api/auth.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
    credentials: "include",
  })
    .then(handleResponse)
    .then((data) => {
      if (data.success) {
        STATE.currentUser = data.usuario;
        DOM.loginModal.hide();
        updateUIForLoggedInUser();
        loadProfile();
        loadPublications();
      } else {
        throw new Error(data.error || "Credenciais inválidas");
      }
    })
    .catch((error) => showLoginError(error.message));
}

function updateUIForLoggedInUser() {
  DOM.loginButton.textContent = "Sair";
  if (STATE.currentUser && STATE.currentUser.foto_perfil) {
    DOM.userAvatar.src = `../front/assets/img/${STATE.currentUser.foto_perfil}`;
    DOM.userAvatar.style.display = "block";
  }
}

function updateUIForGuest() {
  DOM.loginButton.textContent = "Entrar";
  DOM.userAvatar.style.display = "none";
}

function showLoginError(message) {
  DOM.loginError.classList.remove("d-none");
  DOM.loginError.textContent = message;
}

function hideLoginError() {
  DOM.loginError.classList.add("d-none");
}
