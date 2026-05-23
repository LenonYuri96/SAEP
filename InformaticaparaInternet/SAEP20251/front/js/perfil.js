/**
 * Arquivo perfil.js - Gerencia o carregamento e exibição do perfil do usuário
 * Dependências:
 * - STATE: Objeto global com estado da aplicação
 * - DOM: Objeto global com referências aos elementos HTML
 * - Função handleResponse (definida em globals.js)
 */

/**
 * Carrega o perfil apropriado baseado no estado de autenticação
 * Decide se mostra perfil do usuário ou perfil padrão
 */
function loadProfile() {
  if (STATE.currentUser) {
    // Se há usuário logado, carrega seu perfil
    loadUserProfile();
  } else {
    // Se não há usuário logado, carrega perfil padrão
    loadDefaultProfile();
  }
}

/**
 * Carrega os dados do perfil do usuário logado
 * Faz duas chamadas assíncronas encadeadas:
 * 1. Verifica autenticação
 * 2. Busca estatísticas do usuário
 */
function loadUserProfile() {
  // Primeiro busca os dados básicos de autenticação
  fetch("../back/api/auth.php", {
    method: "GET",
    credentials: "include", // Inclui cookies para manter sessão
  })
    .then(handleResponse) // Processa a resposta
    .then(function (data) {
      if (data.authenticated) {
        // Se autenticado, busca as estatísticas do usuário
        fetchUserStats(data.usuario.id);
      }
    });
}

/**
 * Busca as estatísticas de interação do usuário (likes/deslikes)
 * @param {number} userId - ID do usuário para buscar estatísticas
 */
function fetchUserStats(userId) {
  // Faz requisição para API de interações
  fetch(`../back/api/interacoes.php?usuario_id=${userId}`)
    .then(handleResponse)
    .then((stats) => {
      // Renderiza o perfil com os dados combinados
      renderProfile({
        foto: STATE.currentUser.foto_perfil || "default-user.jpg", // Fallback para foto padrão
        nome: STATE.currentUser.nome, // Nome do usuário
        likes: stats.likes || 0, // Total de likes (com fallback para 0)
        deslikes: stats.deslikes || 0, // Total de deslikes (com fallback para 0)
      });
    });
}

/**
 * Carrega o perfil padrão quando não há usuário logado
 * Mostra estatísticas agregadas de todas as publicações
 */
function loadDefaultProfile() {
  // Busca todas as publicações
  fetch("../back/api/publicacoes.php")
    .then(handleResponse)
    .then((publications) => {
      if (publications.length > 0) {
        // Calcula totais de likes e deslikes de todas as publicações
        const totalLikes = publications.reduce(
          (sum, pub) => sum + (parseInt(pub.likes) || 0), // Soma segura (com fallback para 0)
          0 // Valor inicial
        );
        const totalDeslikes = publications.reduce(
          (sum, pub) => sum + (parseInt(pub.deslikes) || 0),
          0
        );

        // Renderiza perfil padrão com totais agregados
        renderProfile({
          foto: "logo_sabor_de_minas.png", // Logo do site
          nome: "Sabor de Minas", // Nome padrão
          likes: totalLikes, // Total de likes do site
          deslikes: totalDeslikes, // Total de deslikes do site
        });
      }
    });
}

/**
 * Renderiza o HTML do perfil na seção designada
 * @param {Object} profileData - Dados do perfil a serem renderizados
 * @param {string} profileData.foto - Caminho da imagem do perfil
 * @param {string} profileData.nome - Nome a ser exibido
 * @param {number} profileData.likes - Total de likes
 * @param {number} profileData.deslikes - Total de deslikes
 */
function renderProfile({ foto, nome, likes, deslikes }) {
  // Gera o HTML completo da seção de perfil
  DOM.profileSection.innerHTML = `
    <div class="profile-section">
      <!-- Foto do perfil -->
      <img src="./assets/img/${foto}" alt="${nome}" class="profile-logo">
      
      <!-- Nome do perfil -->
      <div class="profile-name">${nome}</div>
      
      <!-- Divisor visual -->
      <div class="profile-divider"></div>
      
      <!-- Contadores de interação -->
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

/**
 * Funcionamento geral:
 *
 * 1. loadProfile(): Ponto de entrada - decide qual perfil carregar
 * 2. loadUserProfile(): Carrega dados do usuário logado
 *    - fetchUserStats(): Complementa com estatísticas de interação
 * 3. loadDefaultProfile(): Carrega dados agregados do site
 * 4. renderProfile(): Renderiza o HTML final na página
 *
 * Fluxo típico:
 * - Verifica autenticação → Carrega dados específicos ou genéricos → Renderiza
 *
 * Observações:
 * - Usa fallbacks robustos para dados faltantes
 * - Mantém separação clara entre lógica e apresentação
 * - Interage com múltiplos endpoints da API
 * - Atualiza apenas a seção de perfil (não recarrega página toda)
 */
