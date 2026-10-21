import mysql, { type Pool, type RowDataPacket, type ResultSetHeader } from "mysql2/promise";

let pool: Pool | null = null;
let initialized = false;

function getConnectionConfig() {
  return {
    host: process.env["MYSQL_HOST"] || "localhost",
    port: parseInt(process.env["MYSQL_PORT"] || "3306", 10),
    user: process.env["MYSQL_USER"] || "root",
    password: process.env["MYSQL_PASSWORD"] || "",
    database: process.env["MYSQL_DATABASE"] || "prisma_sight",
  };
}

/**
 * Cria o banco de dados e as tabelas caso ainda não existam no servidor MySQL
 */
export async function ensureDatabaseAndTablesExist(): Promise<void> {
  if (initialized) return;

  const config = getConnectionConfig();

  try {
    // 1. Conecta temporariamente sem especificar o banco para criar o schema se necessário
    const rootConnection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
    });

    await rootConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`,
    );
    await rootConnection.end();

    // 2. Conecta ao pool do banco para criar as tabelas
    const currentPool = getMySQLPool();

    // Tabela: users
    await currentPool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id VARCHAR(36) PRIMARY KEY,
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_users_email (email)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Tabela: profiles
    await currentPool.query(`
      CREATE TABLE IF NOT EXISTS profiles (
        id VARCHAR(36) PRIMARY KEY,
        company_name VARCHAR(255) NOT NULL DEFAULT '',
        cnpj VARCHAR(20) NULL,
        sector VARCHAR(100) NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_profiles_users FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Tabela: analyses
    await currentPool.query(`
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
    `);

    // Tabela: data_sources
    await currentPool.query(`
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
    `);

    // Tabela: risks_incidents
    await currentPool.query(`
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
    `);

    // Tabela: compliance_controls
    await currentPool.query(`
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
    `);

    // Tabela: ai_models
    await currentPool.query(`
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
    `);

    initialized = true;
    console.log(`[MySQL] Banco '${config.database}' e tabelas corporativas inicializadas com sucesso.`);
  } catch (error) {
    console.warn("[MySQL] Erro ao inicializar banco de dados/tabelas automaticamente:", error);
  }
}

/**
 * Obtém ou inicializa o Pool de conexões com o MySQL
 */
export function getMySQLPool(): Pool {
  if (!pool) {
    const config = getConnectionConfig();

    pool = mysql.createPool({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
      database: config.database,
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 10,
      idleTimeout: 60000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    });
  }
  return pool;
}

/**
 * Executa uma consulta SQL no MySQL com parâmetros protegidos contra SQL Injection
 */
export async function executeQuery<T extends RowDataPacket[][] | RowDataPacket[] | ResultSetHeader>(
  sql: string,
  params: any[] = [],
): Promise<T> {
  await ensureDatabaseAndTablesExist();
  const currentPool = getMySQLPool();
  const [result] = await currentPool.execute(sql, params);
  return result as T;
}
