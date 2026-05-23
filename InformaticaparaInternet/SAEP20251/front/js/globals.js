/**
 * Arquivo globals.js - Define variáveis e funções globais compartilhadas por toda a aplicação
 * Propósito: Centralizar referências a elementos DOM e estado da aplicação
 */

// Objeto DOM - Armazena referências a todos os elementos importantes da página
const DOM = {
  // Botão de login/logout na barra lateral
  loginButton: document.getElementById("login-button"),

  // Modal de login e seus componentes
  loginModal: new bootstrap.Modal(document.getElementById("loginModal")),
  submitLogin: document.getElementById("submit-login"),
  loginError: document.getElementById("login-error"),

  // Modal de comentários e seus componentes
  commentsModal: new bootstrap.Modal(document.getElementById("commentsModal")),

  // Modal de confirmação de exclusão
  confirmDeleteModal: new bootstrap.Modal(
    document.getElementById("confirmDeleteModal")
  ),

  // Elementos do formulário de comentários
  commentText: document.getElementById("comment-text"),
  submitComment: document.getElementById("submit-comment"),

  // Elementos de exibição de publicação
  publicationTitle: document.getElementById("publication-title"),
  publicationLocation: document.getElementById("publication-location"),
  publicationImage: document.getElementById("publication-image"),

  // Containers de conteúdo
  commentsContainer: document.getElementById("comments-container"),
  publicationsContainer: document.getElementById("publications-container"),
  profileSection: document.getElementById("profile-section"),
};

// Objeto STATE - Armazena o estado global da aplicação
const STATE = {
  currentUser: null, // Usuário logado atualmente (null se não logado)
  currentPublicationId: null, // ID da publicação sendo visualizada
  commentToDelete: null, // ID do comentário marcado para exclusão
};

/**
 * Funções utilitárias globais
 */

// Processa respostas HTTP da API
function handleResponse(response) {
  // Se a resposta não foi bem-sucedida (status não 2xx)
  if (!response.ok) {
    // Converte o corpo da resposta para JSON e lança como erro
    return response.json().then(function (err) {
      throw err;
    });
  }
  // Se a resposta foi bem-sucedida, retorna o JSON parseado
  return response.json();
}

// Formata datas para exibição amigável
function formatDate(dateString) {
  // Opções de formatação para o locale pt-BR
  var options = {
    year: "numeric", // Ano completo (ex: 2023)
    month: "long", // Nome completo do mês (ex: "janeiro")
    day: "numeric", // Dia do mês (ex: 1-31)
    hour: "2-digit", // Hora com dois dígitos (ex: 08)
    minute: "2-digit", // Minutos com dois dígitos (ex: 05)
  };
  // Converte a string para objeto Date e formata
  return new Date(dateString).toLocaleDateString("pt-BR", options);
}

/**
 * Inicialização dos elementos DOM após o carregamento da página
 * (Redundante com a declaração inicial, serve como fallback)
 */
document.addEventListener("DOMContentLoaded", function () {
  // Reatribui todas as referências DOM (mesmo conteúdo do objeto inicial)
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
});

/**
 * Funcionamento geral:
 *
 * 1. Objeto DOM: Centraliza todas as referências a elementos HTML
 *    - Facilita manutenção (mudanças são feitas em um só lugar)
 *    - Evita repetição de document.getElementById() em outros arquivos
 *    - Inclui instâncias de modais Bootstrap já inicializadas
 *
 * 2. Objeto STATE: Armazena o estado da aplicação
 *    - currentUser: Dados do usuário logado (ou null)
 *    - currentPublicationId: Controle de qual publicação está sendo visualizada
 *    - commentToDelete: Temporário para confirmação de exclusão
 *
 * 3. Funções utilitárias:
 *    - handleResponse: Padroniza tratamento de respostas HTTP
 *    - formatDate: Formata datas de forma consistente
 *
 * 4. Inicialização redundante:
 *    - Garante que elementos DOM existam mesmo se carregados tardiamente
 *
 * Observações:
 * - Serve como "single source of truth" para estado e referências DOM
 * - Elimina a necessidade de variáveis globais espalhadas
 * - As funções utilitárias são usadas por vários outros módulos
 */
