/**
 * Arquivo index.js - Ponto de entrada principal da aplicação
 * Responsável por inicializar e coordenar todos os módulos
 */

// Aguarda o carregamento completo do DOM antes de executar o código
document.addEventListener("DOMContentLoaded", function () {
  // Configura todos os listeners de eventos da aplicação
  setupEventListeners();

  // Inicializa a aplicação (verificação de auth, carregamento de dados)
  init();
});

/**
 * Função principal de inicialização da aplicação
 * Async para permitir await nas chamadas assíncronas
 */
async function init() {
  // Verifica se o usuário está autenticado (retorna Promise)
  const isAuthenticated = await checkAuth();

  // Carrega o perfil do usuário ou perfil padrão conforme autenticação
  if (isAuthenticated) {
    loadUserProfile(); // Carrega perfil do usuário logado
  } else {
    loadDefaultProfile(); // Carrega perfil genérico/convite para login
  }

  // Carrega as publicações independentemente do estado de autenticação
  loadPublications();

  // Configura listener para eventos de logout (disparados por auth.js)
  window.addEventListener("userLoggedOut", function () {
    // Atualiza a UI quando ocorre logout
    loadProfile(); // Recarrega a seção de perfil
    loadPublications(); // Recarrega as publicações
  });
}

/**
 * Configura todos os event listeners da aplicação
 * Centraliza a configuração de interações do usuário
 */
function setupEventListeners() {
  // ========== LOGIN ========== //
  // Listener para o botão principal de login/logout
  DOM.loginButton.addEventListener("click", handleLoginButtonClick);

  // Listener para o botão de submit do formulário de login
  DOM.submitLogin.addEventListener("click", handleLoginSubmit);

  // ========== COMENTÁRIOS ========== //
  // Listener para o botão de enviar comentário
  DOM.submitComment.addEventListener("click", handleCommentSubmit);

  // Listener para habilitar/desabilitar o botão de comentar conforme texto digitado
  DOM.commentText.addEventListener("input", function () {
    // Habilita o botão apenas se houver texto (após trim)
    DOM.submitComment.disabled = !DOM.commentText.value.trim();
  });

  // ========== EXCLUSÃO ========== //
  // Listener para o botão de confirmação de exclusão no modal
  document
    .getElementById("confirm-delete")
    .addEventListener("click", confirmCommentDelete);
}

/**
 * Funcionamento geral:
 *
 * 1. Inicialização:
 *    - Configura listeners quando o DOM estiver pronto (DOMContentLoaded)
 *    - Verifica autenticação e carrega dados iniciais (init())
 *
 * 2. Fluxo principal:
 *    - Coordena módulos (auth, comentários, publicações)
 *    - Gerencia eventos globais (como logout)
 *
 * 3. Organização:
 *    - Centraliza configuração de event listeners
 *    - Reutiliza funções utilitárias compartilhadas
 *
 * Observações:
 * - Atua como orquestrador entre os demais módulos
 * - Funções handleResponse e formatDate são duplicadas (deveriam estar em globals.js)
 * - Listeners são configurados uma única vez no carregamento
 * - Depende dos objetos globais DOM e STATE
 */
