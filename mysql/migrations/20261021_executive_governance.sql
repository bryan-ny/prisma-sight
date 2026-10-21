-- ==============================================================================
-- Migração: 20261021_executive_governance.sql
-- Adiciona tabelas de governança executiva, riscos, controles LGPD e modelos IA
-- ==============================================================================

USE prisma_sight;

-- 1. Fontes de Dados Corporativas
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

-- 2. Riscos e Incidentes Prioritários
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

-- 3. Controles e Avaliações LGPD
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

-- 4. Inventário e Auditoria de Modelos de IA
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
