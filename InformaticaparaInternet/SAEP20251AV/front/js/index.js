document.addEventListener("DOMContentLoaded", function () {
  setupEventListeners();
  init();
});

async function init() {
  const isAuthenticated = await checkAuth();
  if (isAuthenticated) {
    loadUserProfile();
  } else {
    loadDefaultProfile();
  }
  loadPublications();
  window.addEventListener("userLoggedOut", function () {
    loadProfile();
    loadPublications();
  });
}

function setupEventListeners() {
  DOM.loginButton.addEventListener("click", handleLoginButtonClick);
  DOM.submitLogin.addEventListener("click", handleLoginSubmit);
  DOM.submitComment.addEventListener("click", handleCommentSubmit);
  DOM.commentText.addEventListener("input", function () {
    DOM.submitComment.disabled = !DOM.commentText.value.trim();
  });
  document
    .getElementById("confirm-delete")
    .addEventListener("click", confirmCommentDelete);
}
