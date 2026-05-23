-- /back/database/sabor_de_minas.sql
-- Script SQL para criação do banco de dados e tabelas do sistema Sabor de Minas

-- Cria o banco de dados se não existir
CREATE DATABASE IF NOT EXISTS sabor_de_minas;

-- Seleciona o banco de dados para uso
USE sabor_de_minas;

/**
 * Tabela de usuários
 * Armazena informações dos usuários do sistema
 */
CREATE TABLE usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,               -- ID único auto-incrementado
    nome VARCHAR(100) NOT NULL,                     -- Nome completo do usuário (obrigatório)
    email VARCHAR(100) NOT NULL UNIQUE,             -- Email (único e obrigatório)
    senha VARCHAR(255) NOT NULL,                    -- Senha criptografada (obrigatória)
    foto_perfil VARCHAR(255),                       -- Caminho para foto de perfil (opcional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- Data de criação automática
);

/**
 * Tabela de empresas/estabelecimentos
 * Armazena informações dos estabelecimentos cadastrados
 */
CREATE TABLE empresas (
    id INT AUTO_INCREMENT PRIMARY KEY,               -- ID único auto-incrementado
    nome VARCHAR(100) NOT NULL,                     -- Nome do estabelecimento (obrigatório)
    logo VARCHAR(255),                              -- Caminho para o logo (opcional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP  -- Data de criação automática
);

/**
 * Tabela de publicações
 * Armazena os pratos/publicações dos estabelecimentos
 */
CREATE TABLE publicacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,               -- ID único auto-incrementado
    empresa_id INT NOT NULL,                        -- ID da empresa dona da publicação
    titulo VARCHAR(100) NOT NULL,                   -- Título do prato (obrigatório)
    descricao TEXT,                                 -- Descrição detalhada (opcional)
    imagem VARCHAR(255) NOT NULL,                   -- Caminho da imagem (obrigatório)
    localizacao VARCHAR(100),                       -- Localização específica (opcional)
    cidade VARCHAR(100),                            -- Cidade (opcional)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Data de criação automática
    FOREIGN KEY (empresa_id) REFERENCES empresas(id) -- Chave estrangeira para empresas
);

/**
 * Tabela de interações (likes/dislikes)
 * Registra as interações dos usuários com as publicações
 */
CREATE TABLE interacoes (
    id INT AUTO_INCREMENT PRIMARY KEY,               -- ID único auto-incrementado
    usuario_id INT NOT NULL,                        -- ID do usuário que interagiu
    publicacao_id INT NOT NULL,                     -- ID da publicação interagida
    tipo ENUM('like', 'dislike') NOT NULL,          -- Tipo de interação (apenas esses valores)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Data de criação automática
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),  -- Chave estrangeira para usuários
    FOREIGN KEY (publicacao_id) REFERENCES publicacoes(id), -- Chave estrangeira para publicações
    UNIQUE KEY unique_interacao (usuario_id, publicacao_id) -- Garante apenas 1 interação por usuário/publicação
);

/**
 * Tabela de comentários
 * Armazena os comentários dos usuários nas publicações
 */
CREATE TABLE comentarios (
    id INT AUTO_INCREMENT PRIMARY KEY,               -- ID único auto-incrementado
    usuario_id INT NOT NULL,                        -- ID do usuário autor
    publicacao_id INT NOT NULL,                     -- ID da publicação comentada
    texto TEXT NOT NULL,                            -- Conteúdo do comentário (obrigatório)
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP, -- Data de criação automática
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP, -- Data de atualização automática
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id),  -- Chave estrangeira para usuários
    FOREIGN KEY (publicacao_id) REFERENCES publicacoes(id) -- Chave estrangeira para publicações
);

/**
 * Estrutura Geral do Banco de Dados:
 * 
 * 1. Usuários (usuarios):
 *    - Armazena dados de cadastro dos usuários
 *    - Relaciona-se com interações e comentários
 * 
 * 2. Empresas (empresas):
 *    - Cadastro de estabelecimentos/restaurantes
 *    - Relaciona-se com publicações
 * 
 * 3. Publicações (publicacoes):
 *    - Conteúdo principal do sistema (pratos/comidas)
 *    - Relaciona-se com empresas, interações e comentários
 * 
 * 4. Interações (interacoes):
 *    - Registra likes/dislikes de usuários
 *    - Relaciona usuários e publicações
 *    - Restrição UNIQUE para evitar duplicações
 * 
 * 5. Comentários (comentarios):
 *    - Permite discussão sobre as publicações
 *    - Registra data de criação e atualização
 *    - Relaciona usuários e publicações
 * 
 * Principais Relacionamentos:
 * - Uma empresa tem muitas publicações (1:N)
 * - Uma publicação tem muitas interações e comentários (1:N)
 * - Um usuário faz muitas interações e comentários (1:N)
 * 
 * Observações Importantes:
 * - Todas tabelas possuem campos de data de criação automáticos
 * - Chaves estrangeiras garantem integridade referencial
 * - Restrições NOT NULL para dados obrigatórios
 * - Tipos de dados apropriados para cada informação
 * - Índices automáticos em chaves primárias e estrangeiras
 */