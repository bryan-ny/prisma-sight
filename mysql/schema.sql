-- ==============================================================================
-- PRISMA ONE - Schema do Banco de Dados MySQL
-- Plataforma de Privacidade, Conformidade LGPD e Auditoria de IA
-- ==============================================================================

-- 1. Criação do Banco de Dados
CREATE DATABASE IF NOT EXISTS prisma_sight
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE prisma_sight;

-- ------------------------------------------------------------------------------
-- 2. Tabela: users (Usuários e Credenciais Corporativas)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) PRIMARY KEY,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 3. Tabela: profiles (Perfil da Empresa / Tenant Corporativo)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS profiles (
  id VARCHAR(36) PRIMARY KEY,
  company_name VARCHAR(255) NOT NULL DEFAULT '',
  cnpj VARCHAR(20) NULL,
  sector VARCHAR(100) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_profiles_users FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 4. Tabela: analyses (Varreduras e Diagnósticos LGPD / IA)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS analyses (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  source VARCHAR(255) NOT NULL,
  scope VARCHAR(100) NOT NULL DEFAULT 'completo',
  status VARCHAR(50) NOT NULL DEFAULT 'concluida',
  records_scanned INT NOT NULL DEFAULT 0,
  compliance_score INT NOT NULL DEFAULT 0,
  risks_found INT NOT NULL DEFAULT 0,
  findings JSON NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_analyses_user_created (user_id, created_at DESC),
  CONSTRAINT fk_analyses_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
