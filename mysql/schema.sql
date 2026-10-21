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

-- ------------------------------------------------------------------------------
-- 5. Tabela: data_sources (Fontes de Dados Corporativas)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS data_sources (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status VARCHAR(50) NOT NULL DEFAULT 'ativo',
  health_score INT NOT NULL DEFAULT 100,
  data_volume VARCHAR(50) NOT NULL DEFAULT '1.2 TB',
  records_count INT NOT NULL DEFAULT 0,
  last_sync TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_data_sources_user (user_id),
  CONSTRAINT fk_data_sources_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 6. Tabela: risks_incidents (Riscos e Incidentes Prioritários)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS risks_incidents (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  title VARCHAR(255) NOT NULL,
  context VARCHAR(255) NOT NULL,
  department VARCHAR(100) NOT NULL DEFAULT 'Geral',
  severity VARCHAR(20) NOT NULL DEFAULT 'medio',
  status VARCHAR(30) NOT NULL DEFAULT 'pendente',
  assignee VARCHAR(255) NOT NULL,
  due_date DATE NULL,
  action VARCHAR(255) NOT NULL,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  INDEX idx_risks_user_status (user_id, status),
  CONSTRAINT fk_risks_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 7. Tabela: compliance_controls (Controles e Avaliações LGPD)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS compliance_controls (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  code VARCHAR(50) NOT NULL,
  name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  article VARCHAR(100) NOT NULL,
  progress INT NOT NULL DEFAULT 0,
  owner VARCHAR(255) NOT NULL,
  status VARCHAR(30) NOT NULL DEFAULT 'em_andamento',
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_controls_user (user_id),
  CONSTRAINT fk_controls_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ------------------------------------------------------------------------------
-- 8. Tabela: ai_models (Inventário e Auditoria de Modelos de IA)
-- ------------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_models (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  model_type VARCHAR(100) NOT NULL,
  purpose VARCHAR(255) NOT NULL,
  data_use VARCHAR(255) NOT NULL,
  bias_score INT NOT NULL DEFAULT 0,
  leak_score INT NOT NULL DEFAULT 0,
  status VARCHAR(30) NOT NULL DEFAULT 'Conforme',
  last_audit TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  auditor VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ai_models_user (user_id),
  CONSTRAINT fk_ai_models_users FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

