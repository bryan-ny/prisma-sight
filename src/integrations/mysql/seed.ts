import { executeQuery } from "./db";
import type { RowDataPacket } from "mysql2/promise";

/**
 * Popula dados operacionais corporativos para um novo usuário/organização se as tabelas estiverem vazias.
 * Isso garante que todas as telas operem sobre o banco de dados MySQL de forma consistente.
 */
export async function seedTenantIfEmpty(userId: string): Promise<void> {
  if (!userId) return;

  try {
    // 1. Verificar se o tenant já possui controles LGPD
    const existingControls = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM compliance_controls WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingControls.length === 0) {
      // Inserir controles padrão da LGPD
      const defaultControls = [
        { code: "CTRL-01", name: "Mapeamento de Dados Pessoais (Data Mapping)", category: "Governança", article: "Art. 37", progress: 100, owner: "DPO", status: "concluido", description: "Inventário de dados e fluxos mapeados na organização." },
        { code: "CTRL-02", name: "Definição e Documentação das Bases Legais", category: "Bases Legais", article: "Art. 7º e 11", progress: 96, owner: "Jurídico", status: "concluido", description: "Bases legais formalizadas para cada finalidade de tratamento." },
        { code: "CTRL-03", name: "Gestão do Consentimento e Opt-in/Opt-out", category: "Direitos do Titular", article: "Art. 8º", progress: 92, owner: "Produto", status: "concluido", description: "Mecanismos claros de consentimento e revogação pelo titular." },
        { code: "CTRL-04", name: "Atendimento aos Direitos do Titular (DSR)", category: "Direitos do Titular", article: "Art. 18", progress: 88, owner: "Atendimento", status: "em_andamento", description: "Portal para requisição de acesso, correção e eliminação de dados." },
        { code: "CTRL-05", name: "Plano de Resposta a Incidentes e Vazamentos", category: "Segurança", article: "Art. 46 e 48", progress: 74, owner: "Segurança", status: "em_andamento", description: "Procedimentos e prazos para comunicação à ANPD e titulares." },
        { code: "CTRL-06", name: "Gestão de Fornecedores e Contratos com Operadores", category: "Governança", article: "Art. 39", progress: 61, owner: "Jurídico", status: "critico", description: "Aditivos contratuais de proteção de dados com terceiros." },
      ];

      for (const ctrl of defaultControls) {
        await executeQuery(
          `INSERT INTO compliance_controls (id, user_id, code, name, category, article, progress, owner, status, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), userId, ctrl.code, ctrl.name, ctrl.category, ctrl.article, ctrl.progress, ctrl.owner, ctrl.status, ctrl.description],
        );
      }
    }

    // 2. Verificar e popular fontes de dados corporativas
    const existingSources = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM data_sources WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingSources.length === 0) {
      const defaultSources = [
        { name: "CRM Comercial (Salesforce)", category: "Dados cadastrais", status: "ativo", health_score: 98, data_volume: "1.4 TB", records_count: 1420000 },
        { name: "ERP Financeiro (SAP)", category: "Dados financeiros", status: "atencao", health_score: 78, data_volume: "820 GB", records_count: 890000 },
        { name: "RH Cloud Storage", category: "Dados sensíveis", status: "ativo", health_score: 95, data_volume: "310 GB", records_count: 45000 },
        { name: "Data Lake & Analytics", category: "Comportamental", status: "ativo", health_score: 92, data_volume: "4.8 TB", records_count: 5600000 },
        { name: "Chatbot de Atendimento (LLM)", category: "Conversas de clientes", status: "atencao", health_score: 72, data_volume: "190 GB", records_count: 320000 },
      ];

      for (const src of defaultSources) {
        await executeQuery(
          `INSERT INTO data_sources (id, user_id, name, category, status, health_score, data_volume, records_count)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), userId, src.name, src.category, src.status, src.health_score, src.data_volume, src.records_count],
        );
      }
    }

    // 3. Verificar e popular riscos e incidentes prioritários
    const existingRisks = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM risks_incidents WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingRisks.length === 0) {
      const today = new Date();
      const pastDate = new Date(today);
      pastDate.setDate(today.getDate() - 2); // vencido há 2 dias
      const futureDate = new Date(today);
      futureDate.setDate(today.getDate() + 5);

      const defaultRisks = [
        {
          title: "Acesso excessivo a dados sensíveis fora do horário comercial",
          context: "Departamento Financeiro · IP 189.44.21.90",
          department: "Financeiro",
          severity: "alto",
          status: "pendente",
          assignee: "Roberto Costa (Segurança)",
          due_date: pastDate.toISOString().slice(0, 10), // VENCIDA
          action: "Revogar sessão e revisar permissões RBAC do usuário.",
          description: "Múltiplas extrações em massa de relatórios contendo CPF e dados bancários às 23:40.",
        },
        {
          title: "Modelo de IA processando dados não anonimizados",
          context: "Marketing AI Campaign · Segmentação de Leads",
          department: "Marketing",
          severity: "alto",
          status: "pendente",
          assignee: "Dra. Carolina Mendes (DPO)",
          due_date: futureDate.toISOString().slice(0, 10),
          action: "Interromper pipeline e aplicar pseudonimização no dataset de treino.",
          description: "Pipeline de fine-tuning consumindo dados cadastrais de clientes sem mascaramento.",
        },
        {
          title: "Compartilhamento externo não autorizado de contrato",
          context: "Contrato_Confidencial.pdf · Armazenamento Cloud",
          department: "Jurídico",
          severity: "baixo",
          status: "pendente",
          assignee: "Lucas Silveira (Compliance)",
          due_date: futureDate.toISOString().slice(0, 10),
          action: "Confirmar base legal e revogar link público com senha.",
          description: "Link gerado para visualização externa sem expiração definida.",
        },
        {
          title: "Tentativa de injeção em endpoint de consulta de clientes",
          context: "API Gateway · Origem suspeita",
          department: "TI & Infra",
          severity: "alto",
          status: "reconhecido",
          assignee: "Marcos Ribeiro (DevSecOps)",
          due_date: futureDate.toISOString().slice(0, 10),
          action: "Bloquear faixa de IP no WAF e aplicar rate limit.",
          description: "Varredura automatizada detectada tentando contornar autenticação na API de clientes.",
        },
        {
          title: "Retenção de dados curriculares acima do prazo legal",
          context: "Base de talentos RH · 4.200 registros",
          department: "Recursos Humanos",
          severity: "medio",
          status: "pendente",
          assignee: "Dra. Carolina Mendes (DPO)",
          due_date: pastDate.toISOString().slice(0, 10), // VENCIDA
          action: "Executar rotina de expurgo automático de currículos com mais de 2 anos.",
          description: "Candidatos sem processo seletivo ativo há mais de 24 meses sem consentimento renovado.",
        },
      ];

      for (const r of defaultRisks) {
        await executeQuery(
          `INSERT INTO risks_incidents (id, user_id, title, context, department, severity, status, assignee, due_date, action, description)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), userId, r.title, r.context, r.department, r.severity, r.status, r.assignee, r.due_date, r.action, r.description],
        );
      }
    }

    // 4. Verificar e popular modelos de inteligência artificial
    const existingModels = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM ai_models WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingModels.length === 0) {
      const defaultModels = [
        {
          name: "Modelo de Score de Crédito",
          model_type: "Classificador / Preditivo",
          purpose: "Análise de risco de crédito",
          data_use: "Dados autorizados",
          bias_score: 12,
          leak_score: 4,
          status: "Conforme",
          auditor: "Auditoria Externa TechRisk",
        },
        {
          name: "Marketing AI Campaign",
          model_type: "LLM / Generativo",
          purpose: "Segmentação e hiperpersonalização",
          data_use: "Dados não anonimizados",
          bias_score: 38,
          leak_score: 27,
          status: "Atenção",
          auditor: "Comitê de Ética em IA",
        },
        {
          name: "Assistente de Atendimento ao Cliente",
          model_type: "LLM / Generativo",
          purpose: "Suporte 24/7 a clientes",
          data_use: "Dados autorizados com filtro de PII",
          bias_score: 18,
          leak_score: 15,
          status: "Conforme",
          auditor: "DPO & Segurança da Informação",
        },
        {
          name: "Triagem Automatizada de Currículos",
          model_type: "NLP / Classificador",
          purpose: "Filtragem inicial de vagas",
          data_use: "Dados sensíveis sem base legal explícita",
          bias_score: 57,
          leak_score: 22,
          status: "Crítico",
          auditor: "Auditoria Interna de Governança",
        },
      ];

      for (const m of defaultModels) {
        await executeQuery(
          `INSERT INTO ai_models (id, user_id, name, model_type, purpose, data_use, bias_score, leak_score, status, auditor)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [crypto.randomUUID(), userId, m.name, m.model_type, m.purpose, m.data_use, m.bias_score, m.leak_score, m.status, m.auditor],
        );
      }
    }

    // 5. Verificar e popular análises iniciais se ainda não houver
    const existingAnalyses = await executeQuery<RowDataPacket[]>(
      "SELECT id FROM analyses WHERE user_id = ? LIMIT 1",
      [userId],
    );

    if (existingAnalyses.length === 0) {
      const initialAnalyses = [
        {
          source: "Data Lake & Snowflake Analytics",
          scope: "completo",
          records_scanned: 2450000,
          compliance_score: 87,
          risks_found: 3,
          findings: [
            { category: "Dados Pessoais", field: "cpf_titular", risk: "alto", message: "Campo sem mascaramento em visualizações padrão" },
            { category: "Retenção", field: "log_acesso", risk: "medio", message: "Logs com mais de 180 dias sem arquivamento seguro" },
          ],
        },
        {
          source: "CRM Comercial (Salesforce)",
          scope: "lgpd",
          records_scanned: 1320000,
          compliance_score: 94,
          risks_found: 1,
          findings: [
            { category: "Consentimento", field: "opt_in_marketing", risk: "baixo", message: "Consentimento pendente de renovação anual para 4% dos leads" },
          ],
        },
      ];

      for (const a of initialAnalyses) {
        await executeQuery(
          `INSERT INTO analyses (id, user_id, source, scope, status, records_scanned, compliance_score, risks_found, findings)
           VALUES (?, ?, ?, ?, 'concluida', ?, ?, ?, ?)`,
          [crypto.randomUUID(), userId, a.source, a.scope, a.records_scanned, a.compliance_score, a.risks_found, JSON.stringify(a.findings)],
        );
      }
    }
  } catch (error) {
    console.error("[seedTenantIfEmpty] Erro ao popular dados corporativos:", error);
  }
}
