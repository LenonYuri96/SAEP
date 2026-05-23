const DOM = {
  loginButton: document.getElementById("login-button"),
  loginModal: new bootstrap.Modal(document.getElementById("loginModal")),
  submitLogin: document.getElementById("submit-login"),
  loginError: document.getElementById("login-error"),
  commentsModal: new bootstrap.Modal(document.getElementById("commentsModal")),
  confirmDeleteModal: new bootstrap.Modal(
    document.getElementById("confirmDeleteModal")
  ),
  commentText: document.getElementById("comment-text"),
  submitComment: document.getElementById("submit-comment"),
  publicationTitle: document.getElementById("publication-title"),
  publicationLocation: document.getElementById("publication-location"),
  publicationImage: document.getElementById("publication-image"),
  commentsContainer: document.getElementById("comments-container"),
  publicationsContainer: document.getElementById("publications-container"),
  profileSection: document.getElementById("profile-section"),
  userAvatar: document.getElementById("user-avatar"),
};

const STATE = {
  currentUser: null,
  currentPublicationId: null,
  commentToDelete: null,
};

function handleResponse(response) {
  if (!response.ok) {
    return response.json().then(function (err) {
      throw err;
    });
  }
  return response.json();
}

function formatDate(dateString) {
  const options = {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  };
  return new Date(dateString).toLocaleDateString("pt-BR", options);
}

document.addEventListener("DOMContentLoaded", function () {
  DOM.loginButton = document.getElementById("login-button");
  DOM.loginModal = new bootstrap.Modal(document.getElementById("loginModal"));
  DOM.submitLogin = document.getElementById("submit-login");
  DOM.loginError = document.getElementById("login-error");
  DOM.commentsModal = new bootstrap.Modal(
    document.getElementById("commentsModal")
  );
  DOM.confirmDeleteModal = new bootstrap.Modal(
    document.getElementById("confirmDeleteModal")
  );
  DOM.commentText = document.getElementById("comment-text");
  DOM.submitComment = document.getElementById("submit-comment");
  DOM.publicationTitle = document.getElementById("publication-title");
  DOM.publicationLocation = document.getElementById("publication-location");
  DOM.publicationImage = document.getElementById("publication-image");
  DOM.commentsContainer = document.getElementById("comments-container");
  DOM.publicationsContainer = document.getElementById("publications-container");
  DOM.profileSection = document.getElementById("profile-section");
  DOM.userAvatar = document.getElementById("user-avatar");
});
