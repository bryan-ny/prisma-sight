import { createServerFn } from "@tanstack/react-start";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { RowDataPacket } from "mysql2/promise";
import { executeQuery } from "./db";

const JWT_SECRET = process.env["JWT_SECRET"] || "prisma_sight_jwt_secret_key_2026";

export type AuthUser = {
  id: string;
  email: string;
  user_metadata?: {
    company_name?: string;
    cnpj?: string | null;
    sector?: string | null;
  };
};

export type ProfileData = {
  id: string;
  company_name: string;
  cnpj: string | null;
  sector: string | null;
  created_at: string;
  updated_at: string;
};

export type AnalysisItem = {
  id: string;
  user_id: string;
  source: string;
  scope: string;
  status: string;
  records_scanned: number;
  compliance_score: number;
  risks_found: number;
  findings: any[];
  created_at: string;
};

interface UserAndProfileRow extends RowDataPacket {
  id: string;
  email: string;
  password_hash: string;
  company_name: string | null;
  cnpj: string | null;
  sector: string | null;
}

interface AnalysisRow extends RowDataPacket {
  id: string;
  user_id: string;
  source: string;
  scope: string;
  status: string;
  records_scanned: number;
  compliance_score: number;
  risks_found: number;
  findings: string | any[];
  created_at: string;
}

interface ProfileRow extends RowDataPacket {
  id: string;
  company_name: string;
  cnpj: string | null;
  sector: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * Cadastro de nova empresa e usuário no MySQL
 */
export const registerUserFn = createServerFn({ method: "POST" })
  .validator((data: {
    email: string;
    password: string;
    company_name: string;
    cnpj?: string | null;
    sector?: string | null;
  }) => data)
  .handler(async ({ data }) => {
    const { email, password, company_name, cnpj, sector } = data;

    if (!email || !password || !company_name) {
      throw new Error("Dados incompletos para cadastro.");
    }

    // Verificar se e-mail já está em uso
    const existing = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()],
    );

    if (existing.length > 0) {
      throw new Error("Este e-mail corporativo já está cadastrado no PRISMA ONE.");
    }

    const userId = crypto.randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);

    // Inserir usuário
    await executeQuery(
      "INSERT INTO users (id, email, password_hash) VALUES (?, ?, ?)",
      [userId, email.trim().toLowerCase(), passwordHash],
    );

    // Inserir perfil da empresa
    await executeQuery(
      "INSERT INTO profiles (id, company_name, cnpj, sector) VALUES (?, ?, ?, ?)",
      [userId, company_name.trim(), cnpj?.trim() || null, sector || null],
    );

    const user: AuthUser = {
      id: userId,
      email: email.trim().toLowerCase(),
      user_metadata: {
        company_name: company_name.trim(),
        cnpj: cnpj?.trim() || null,
        sector: sector || null,
      },
    };

    const token = jwt.sign(
      { sub: userId, email: user.email, company_name: company_name.trim() },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    return { token, user };
  });

/**
 * Autenticação / Login de Usuário no MySQL
 */
export const loginUserFn = createServerFn({ method: "POST" })
  .validator((data: { email: string; password: string }) => data)
  .handler(async ({ data }) => {
    const { email, password } = data;

    if (!email || !password) {
      throw new Error("Informe e-mail e senha.");
    }

    const rows = await executeQuery<UserAndProfileRow[]>(
      `SELECT u.id, u.email, u.password_hash, p.company_name, p.cnpj, p.sector
       FROM users u
       LEFT JOIN profiles p ON u.id = p.id
       WHERE u.email = ?
       LIMIT 1`,
      [email.trim().toLowerCase()],
    );

    const userRow = rows[0];
    if (!userRow) {
      throw new Error("Invalid login credentials");
    }

    const passwordMatch = await bcrypt.compare(password, userRow.password_hash);
    if (!passwordMatch) {
      throw new Error("Invalid login credentials");
    }

    const user: AuthUser = {
      id: userRow.id,
      email: userRow.email,
      user_metadata: {
        company_name: userRow.company_name || "",
        cnpj: userRow.cnpj || null,
        sector: userRow.sector || null,
      },
    };

    const token = jwt.sign(
      { sub: user.id, email: user.email, company_name: userRow.company_name || "" },
      JWT_SECRET,
      { expiresIn: "7d" },
    );

    return { token, user };
  });

/**
 * Obter usuário logado a partir do token de sessão
 */
export const getCurrentUserFn = createServerFn({ method: "POST" })
  .validator((data: { token?: string }) => data)
  .handler(async ({ data }) => {
    const { token } = data;
    if (!token) return { user: null };

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as { sub?: string };
      if (!decoded?.sub) return { user: null };

      const rows = await executeQuery<UserAndProfileRow[]>(
        `SELECT u.id, u.email, u.password_hash, p.company_name, p.cnpj, p.sector
         FROM users u
         LEFT JOIN profiles p ON u.id = p.id
         WHERE u.id = ?
         LIMIT 1`,
        [decoded.sub],
      );

      const userRow = rows[0];
      if (!userRow) return { user: null };

      const user: AuthUser = {
        id: userRow.id,
        email: userRow.email,
        user_metadata: {
          company_name: userRow.company_name || "",
          cnpj: userRow.cnpj || null,
          sector: userRow.sector || null,
        },
      };

      return { user };
    } catch {
      return { user: null };
    }
  });

/**
 * Obter Perfil Corporativo
 */
export const getProfileFn = createServerFn({ method: "POST" })
  .validator((data: { userId: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;
    if (!userId) return null;

    const rows = await executeQuery<ProfileRow[]>(
      "SELECT * FROM profiles WHERE id = ? LIMIT 1",
      [userId],
    );

    const profile = rows[0];
    if (!profile) return null;
    return profile as ProfileData;
  });

/**
 * Atualizar Perfil Corporativo
 */
export const updateProfileFn = createServerFn({ method: "POST" })
  .validator((data: {
    userId: string;
    company_name: string;
    cnpj?: string | null;
    sector?: string | null;
  }) => data)
  .handler(async ({ data }) => {
    const { userId, company_name, cnpj, sector } = data;

    await executeQuery(
      `INSERT INTO profiles (id, company_name, cnpj, sector)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         company_name = VALUES(company_name),
         cnpj = VALUES(cnpj),
         sector = VALUES(sector),
         updated_at = CURRENT_TIMESTAMP`,
      [userId, company_name, cnpj || null, sector || null],
    );

    return { success: true };
  });

/**
 * Buscar Análises / Varreduras do Usuário no MySQL
 */
export const getAnalysesFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string; limit?: number }) => data)
  .handler(async ({ data }) => {
    const { userId, limit = 50 } = data;
    if (!userId) return [];

    const rows = await executeQuery<AnalysisRow[]>(
      `SELECT * FROM analyses
       WHERE user_id = ?
       ORDER BY created_at DESC
       LIMIT ?`,
      [userId, Number(limit)],
    );

    return rows.map((r) => {
      let findings = r.findings;
      if (typeof findings === "string") {
        try {
          findings = JSON.parse(findings);
        } catch {
          findings = [];
        }
      }
      return {
        id: r.id,
        user_id: r.user_id,
        source: r.source,
        scope: r.scope,
        status: r.status,
        records_scanned: r.records_scanned,
        compliance_score: r.compliance_score,
        risks_found: r.risks_found,
        findings: findings || [],
        created_at: r.created_at,
      } as AnalysisItem;
    });
  });

/**
 * Salvar nova Análise / Varredura no MySQL
 */
export const createAnalysisFn = createServerFn({ method: "POST" })
  .validator((data: {
    userId: string;
    source: string;
    scope: string;
    status?: string;
    records_scanned: number;
    compliance_score: number;
    risks_found: number;
    findings: any[];
  }) => data)
  .handler(async ({ data }) => {
    const {
      userId,
      source,
      scope,
      status = "concluida",
      records_scanned,
      compliance_score,
      risks_found,
      findings,
    } = data;

    const analysisId = crypto.randomUUID();
    const findingsJson = JSON.stringify(findings);

    await executeQuery(
      `INSERT INTO analyses (
        id, user_id, source, scope, status, records_scanned, compliance_score, risks_found, findings
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        analysisId,
        userId,
        source,
        scope,
        status,
        records_scanned,
        compliance_score,
        risks_found,
        findingsJson,
      ],
    );

    return { id: analysisId, success: true };
  });

/**
 * Solicitação de Recuperação de Senha
 */
export const resetPasswordForEmailFn = createServerFn({ method: "POST" })
  .validator((data: { email: string }) => data)
  .handler(async ({ data }) => {
    const { email } = data;
    if (!email) throw new Error("Informe um e-mail válido.");

    const rows = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM users WHERE email = ? LIMIT 1",
      [email.trim().toLowerCase()],
    );

    if (rows.length === 0) {
      // Por segurança contra enumeração de usuários, responde com sucesso
      return { success: true };
    }

    // Em produção, aqui seria disparado o e-mail com token de recuperação
    return { success: true };
  });
