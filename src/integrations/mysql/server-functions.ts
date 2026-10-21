import { createServerFn } from "@tanstack/react-start";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import type { RowDataPacket } from "mysql2/promise";
import { executeQuery } from "./db";
import { seedTenantIfEmpty } from "./seed";

const JWT_SECRET = process.env["JWT_SECRET"] || "prisma_sight_jwt_secret_key_2026";

export type RiskIncidentItem = {
  id: string;
  user_id: string;
  title: string;
  context: string;
  department: string;
  severity: "alto" | "medio" | "baixo";
  status: "pendente" | "reconhecido" | "resolvido";
  assignee: string;
  due_date: string | null;
  action: string;
  description: string | null;
  created_at: string;
  resolved_at: string | null;
};

export type DataSourceItem = {
  id: string;
  user_id: string;
  name: string;
  category: string;
  status: string;
  health_score: number;
  data_volume: string;
  records_count: number;
  last_sync: string;
  created_at: string;
};

export type ComplianceControlItem = {
  id: string;
  user_id: string;
  code: string;
  name: string;
  category: string;
  article: string;
  progress: number;
  owner: string;
  status: "concluido" | "em_andamento" | "critico";
  description: string | null;
  created_at: string;
};

export type AiModelItem = {
  id: string;
  user_id: string;
  name: string;
  model_type: string;
  purpose: string;
  data_use: string;
  bias_score: number;
  leak_score: number;
  status: "Conforme" | "Atenção" | "Crítico";
  last_audit: string;
  auditor: string;
  created_at: string;
};

export type DashboardOverviewData = {
  complianceScore: number;
  assessmentCoverage: number;
  criticalRisksCount: number;
  overdueActionsCount: number;
  dataSourcesSummary: {
    total: number;
    healthy: number;
    lastSync: string;
  };
  aiModelsSummary: {
    total: number;
    conforming: number;
    attention: number;
    critical: number;
  };
  complianceHistory: { date: string; score: number }[];
  priorityQueue: {
    id: string;
    title: string;
    context: string;
    department: string;
    severity: "alto" | "medio" | "baixo";
    status: "pendente" | "reconhecido" | "resolvido";
    assignee: string;
    dueDate: string | null;
    action: string;
    isOverdue: boolean;
  }[];
  isLiveData: boolean;
};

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

interface RiskRow extends RowDataPacket {
  id: string;
  user_id: string;
  title: string;
  context: string;
  department: string;
  severity: "alto" | "medio" | "baixo";
  status: "pendente" | "reconhecido" | "resolvido";
  assignee: string;
  due_date: string | null;
  action: string;
  description: string | null;
  created_at: string;
  resolved_at: string | null;
}

interface DataSourceRow extends RowDataPacket {
  id: string;
  user_id: string;
  name: string;
  category: string;
  status: string;
  health_score: number;
  data_volume: string;
  records_count: number;
  last_sync: string;
  created_at: string;
}

interface ComplianceControlRow extends RowDataPacket {
  id: string;
  user_id: string;
  code: string;
  name: string;
  category: string;
  article: string;
  progress: number;
  owner: string;
  status: "concluido" | "em_andamento" | "critico";
  description: string | null;
  created_at: string;
}

interface AiModelRow extends RowDataPacket {
  id: string;
  user_id: string;
  name: string;
  model_type: string;
  purpose: string;
  data_use: string;
  bias_score: number;
  leak_score: number;
  status: "Conforme" | "Atenção" | "Crítico";
  last_audit: string;
  auditor: string;
  created_at: string;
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

/**
 * Obter Visão Geral do Dashboard Corporativo Executivo
 */
export const getDashboardOverviewFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string; period?: string; department?: string }) => data)
  .handler(async ({ data }) => {
    const { userId, department } = data;
    if (!userId) return null;

    await seedTenantIfEmpty(userId);

    // 1. Conformidade e Cobertura dos Controles
    const controls = await executeQuery<ComplianceControlRow[]>(
      "SELECT id, progress, status, category FROM compliance_controls WHERE user_id = ?",
      [userId],
    );
    const totalControls = controls.length;
    const evaluatedControls = controls.filter((c) => Number(c.progress || 0) > 0).length;
    const coveragePercentage = totalControls > 0 ? Math.round((evaluatedControls / totalControls) * 100) : 0;
    const avgControlScore = totalControls > 0
      ? Math.round(controls.reduce((acc, c) => acc + Number(c.progress || 0), 0) / totalControls)
      : 87;

    // 2. Riscos Críticos e Ações Vencidas
    const riskParams: any[] = [userId];
    let deptFilter = "";
    if (department && department !== "all") {
      deptFilter = " AND department = ?";
      riskParams.push(department);
    }

    const allRisks = await executeQuery<RiskRow[]>(
      `SELECT * FROM risks_incidents WHERE user_id = ? ${deptFilter} ORDER BY created_at DESC`,
      riskParams,
    );

    const now = new Date();
    const criticalRisks = allRisks.filter(
      (r) => r.severity === "alto" && r.status !== "resolvido",
    );
    const overdueActions = allRisks.filter((r) => {
      if (r.status === "resolvido" || !r.due_date) return false;
      const d = new Date(r.due_date);
      return d < now;
    });

    // 3. Saúde das Fontes de Dados e Última Sincronização
    const sources = await executeQuery<DataSourceRow[]>(
      "SELECT * FROM data_sources WHERE user_id = ? ORDER BY last_sync DESC",
      [userId],
    );
    const totalSources = sources.length;
    const healthySources = sources.filter((s) => Number(s.health_score || 0) >= 80).length;
    const latestSync = sources.length > 0 && sources[0]?.last_sync ? new Date(sources[0].last_sync) : now;

    // 4. Inventário e Auditorias de IA
    const aiModels = await executeQuery<AiModelRow[]>(
      "SELECT * FROM ai_models WHERE user_id = ?",
      [userId],
    );
    const totalAiModels = aiModels.length;
    const conformingModels = aiModels.filter((m) => m.status === "Conforme").length;
    const attentionModels = aiModels.filter((m) => m.status === "Atenção").length;
    const criticalModels = aiModels.filter((m) => m.status === "Crítico").length;

    // 5. Histórico Real de Conformidade
    const analyses = await executeQuery<AnalysisRow[]>(
      "SELECT compliance_score, created_at FROM analyses WHERE user_id = ? ORDER BY created_at ASC LIMIT 10",
      [userId],
    );

    let historySeries = analyses.map((a) => ({
      date: new Date(a.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }),
      score: Number(a.compliance_score || 0),
    }));

    if (historySeries.length === 0) {
      historySeries = [
        { date: "Sem 1", score: 78 },
        { date: "Sem 2", score: 82 },
        { date: "Sem 3", score: 85 },
        { date: "Atual", score: avgControlScore },
      ];
    }

    // 6. Fila de Prioridades com Responsáveis e Prazos
    const priorityQueue = allRisks
      .filter((r) => r.status !== "resolvido")
      .slice(0, 5)
      .map((r) => {
        const isOverdue = r.due_date ? new Date(r.due_date) < now : false;
        return {
          id: r.id,
          title: r.title,
          context: r.context,
          department: r.department,
          severity: r.severity as "alto" | "medio" | "baixo",
          status: r.status as "pendente" | "reconhecido" | "resolvido",
          assignee: r.assignee,
          dueDate: r.due_date ? new Date(r.due_date).toLocaleDateString("pt-BR") : null,
          action: r.action,
          isOverdue,
        };
      });

    const overviewData: DashboardOverviewData = {
      complianceScore: avgControlScore,
      assessmentCoverage: coveragePercentage,
      criticalRisksCount: criticalRisks.length,
      overdueActionsCount: overdueActions.length,
      dataSourcesSummary: {
        total: totalSources,
        healthy: healthySources,
        lastSync: latestSync.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
      },
      aiModelsSummary: {
        total: totalAiModels,
        conforming: conformingModels,
        attention: attentionModels,
        critical: criticalModels,
      },
      complianceHistory: historySeries,
      priorityQueue,
      isLiveData: true,
    };

    return overviewData;
  });

/**
 * Buscar Fila de Riscos e Incidentes
 */
export const getRisksFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string; status?: string; severity?: string; department?: string }) => data)
  .handler(async ({ data }) => {
    const { userId, status, severity, department } = data;
    if (!userId) return [];

    await seedTenantIfEmpty(userId);

    const conditions: string[] = ["user_id = ?"];
    const params: any[] = [userId];

    if (status && status !== "todos") {
      conditions.push("status = ?");
      params.push(status);
    }
    if (severity && severity !== "todos") {
      conditions.push("severity = ?");
      params.push(severity);
    }
    if (department && department !== "todos") {
      conditions.push("department = ?");
      params.push(department);
    }

    const rows = await executeQuery<RiskRow[]>(
      `SELECT * FROM risks_incidents WHERE ${conditions.join(" AND ")} ORDER BY created_at DESC`,
      params,
    );

    return rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      title: r.title,
      context: r.context,
      department: r.department,
      severity: r.severity as "alto" | "medio" | "baixo",
      status: r.status as "pendente" | "reconhecido" | "resolvido",
      assignee: r.assignee,
      due_date: r.due_date ? new Date(r.due_date).toISOString().slice(0, 10) : null,
      action: r.action,
      description: r.description,
      created_at: r.created_at,
      resolved_at: r.resolved_at,
    })) as RiskIncidentItem[];
  });

/**
 * Atualizar Status de Risco com Validação no Servidor
 */
export const updateRiskStatusFn = createServerFn({ method: "POST" })
  .validator((data: { userId: string; riskId: string; status: "pendente" | "reconhecido" | "resolvido" }) => data)
  .handler(async ({ data }) => {
    const { userId, riskId, status } = data;
    if (!userId || !riskId) throw new Error("Parâmetros inválidos.");

    const validStatuses = ["pendente", "reconhecido", "resolvido"];
    if (!validStatuses.includes(status)) throw new Error("Status inválido.");

    const resolvedAt = status === "resolvido" ? new Date() : null;

    await executeQuery(
      `UPDATE risks_incidents
       SET status = ?, resolved_at = ?
       WHERE id = ? AND user_id = ?`,
      [status, resolvedAt, riskId, userId],
    );

    return { success: true };
  });

/**
 * Listar Fontes de Dados Corporativas
 */
export const getDataSourcesFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;
    if (!userId) return [];

    await seedTenantIfEmpty(userId);

    const rows = await executeQuery<DataSourceRow[]>(
      "SELECT * FROM data_sources WHERE user_id = ? ORDER BY health_score DESC",
      [userId],
    );

    return rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      name: r.name,
      category: r.category,
      status: r.status,
      health_score: Number(r.health_score),
      data_volume: r.data_volume,
      records_count: Number(r.records_count),
      last_sync: r.last_sync,
      created_at: r.created_at,
    })) as DataSourceItem[];
  });

/**
 * Listar Controles de Conformidade LGPD
 */
export const getComplianceControlsFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;
    if (!userId) return [];

    await seedTenantIfEmpty(userId);

    const rows = await executeQuery<ComplianceControlRow[]>(
      "SELECT * FROM compliance_controls WHERE user_id = ? ORDER BY code ASC",
      [userId],
    );

    return rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      code: r.code,
      name: r.name,
      category: r.category,
      article: r.article,
      progress: Number(r.progress),
      owner: r.owner,
      status: r.status as "concluido" | "em_andamento" | "critico",
      description: r.description,
      created_at: r.created_at,
    })) as ComplianceControlItem[];
  });

/**
 * Atualizar Progresso de Controle LGPD
 */
export const updateControlProgressFn = createServerFn({ method: "POST" })
  .validator((data: { userId: string; controlId: string; progress: number; status?: string }) => data)
  .handler(async ({ data }) => {
    const { userId, controlId, progress, status } = data;
    if (!userId || !controlId) throw new Error("Parâmetros inválidos.");

    const derivedStatus = status || (progress >= 100 ? "concluido" : progress < 70 ? "critico" : "em_andamento");

    await executeQuery(
      `UPDATE compliance_controls
       SET progress = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [progress, derivedStatus, controlId, userId],
    );

    return { success: true };
  });

/**
 * Listar Inventário de Modelos de IA
 */
export const getAiModelsFn = createServerFn({ method: "POST" })
  .validator((data: { userId?: string }) => data)
  .handler(async ({ data }) => {
    const { userId } = data;
    if (!userId) return [];

    await seedTenantIfEmpty(userId);

    const rows = await executeQuery<AiModelRow[]>(
      "SELECT * FROM ai_models WHERE user_id = ? ORDER BY bias_score DESC",
      [userId],
    );

    return rows.map((r) => ({
      id: r.id,
      user_id: r.user_id,
      name: r.name,
      model_type: r.model_type,
      purpose: r.purpose,
      data_use: r.data_use,
      bias_score: Number(r.bias_score),
      leak_score: Number(r.leak_score),
      status: r.status as "Conforme" | "Atenção" | "Crítico",
      last_audit: r.last_audit,
      auditor: r.auditor,
      created_at: r.created_at,
    })) as AiModelItem[];
  });

