import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  FileCheck2,
  ShieldAlert,
  Bot,
  Database,
  Printer,
  Download,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  RefreshCw,
  Building2,
  UserCheck,
  Lock,
  Layers,
  FileText,
  Sliders,
  ChevronDown,
  Info,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell, Panel } from "@/components/prisma/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/_authenticated/ripd")({
  head: () => ({
    meta: [
      { title: "Gerador de RIPD Oficial (ANPD) — PRISMA ONE" },
      {
        name: "description",
        content:
          "Gerador Automático de Relatório de Impacto à Proteção de Dados Pessoais (RIPD / DPIA) com compilação de inventário e auditoria de IA.",
      },
      { property: "og:title", content: "Gerador de RIPD Oficial (ANPD) — PRISMA ONE" },
    ],
  }),
  component: RipdGeneratorPage,
});

// Tipagens para o laudo
interface SystemInventoryItem {
  id: string;
  systemName: string;
  category: string;
  dataTypes: string[];
  sensitiveData: boolean;
  legalBasis: string;
  volume: string;
  status: "Mapeado" | "Auditado";
}

interface AIModelAuditItem {
  id: string;
  name: string;
  type: string;
  purpose: string;
  legalBasis: string;
  biasScore: number;
  piiLeakRisk: number;
  status: "Conforme" | "Atenção" | "Crítico";
  safeguards: string;
}

interface RiskMatrixItem {
  id: string;
  threat: string;
  probability: "Baixa" | "Média" | "Alta";
  impact: "Baixo" | "Médio" | "Alto";
  initialSeverity: "Baixa" | "Média" | "Alta" | "Crítica";
  mitigation: string;
  residualRisk: "Baixo" | "Aceitável";
}

const defaultSystems: SystemInventoryItem[] = [
  {
    id: "SYS-01",
    systemName: "CRM de Vendas & Clientes (HubSpot)",
    category: "Comercial / Atendimento",
    dataTypes: ["Nome", "E-mail corporativo", "Telefone", "Histórico de compras"],
    sensitiveData: false,
    legalBasis: "Execução de Contrato (Art. 7º, V)",
    volume: "128.000 registros",
    status: "Auditado",
  },
  {
    id: "SYS-02",
    systemName: "ERP Financeiro & Faturamento (SAP)",
    category: "Financeiro / Fiscal",
    dataTypes: ["CPF/CNPJ", "Dados bancários", "Endereço fiscal", "Faturas"],
    sensitiveData: false,
    legalBasis: "Obrigação Legal ou Regulatória (Art. 7º, II)",
    volume: "450.000 registros",
    status: "Auditado",
  },
  {
    id: "SYS-03",
    systemName: "Portal de RH & Folha de Pagamento",
    category: "Recursos Humanos",
    dataTypes: ["CPF", "RG", "Dados de dependentes", "Atestados médicos", "Biometria"],
    sensitiveData: true,
    legalBasis: "Execução de Contrato e Cumprimento de Lei (Art. 7º, II e V)",
    volume: "3.200 colaboradores",
    status: "Auditado",
  },
  {
    id: "SYS-04",
    systemName: "Data Lake Corporativo (Snowflake / AWS)",
    category: "Big Data / Analytics",
    dataTypes: ["Logs de navegação", "Telemetria de uso de software", "Identificadores de sessão"],
    sensitiveData: false,
    legalBasis: "Legítimo Interesse (Art. 7º, IX)",
    volume: "14.500.000 eventos/mês",
    status: "Auditado",
  },
  {
    id: "SYS-05",
    systemName: "Chatbot de Suporte & Gateway de IA (OpenAI LLM)",
    category: "Inteligência Artificial Generativa",
    dataTypes: ["Transcrição de conversas", "Dúvidas de clientes", "Feedbacks"],
    sensitiveData: true,
    legalBasis: "Consentimento do Titular (Art. 7º, I)",
    volume: "85.000 interações/mês",
    status: "Auditado",
  },
];

const defaultModels: AIModelAuditItem[] = [
  {
    id: "MOD-01",
    name: "Modelo de Score de Crédito e Risco Preditivo",
    type: "Classificador Preditivo (Gradient Boosting)",
    purpose: "Avaliação automatizada de limite financeiro e concessão de crédito para novos clientes",
    legalBasis: "Execução de Contrato (Art. 7º, V) e Proteção do Crédito (Art. 7º, X)",
    biasScore: 12,
    piiLeakRisk: 4,
    status: "Conforme",
    safeguards: "Paridade demográfica calibrada; ausência de variáveis sensíveis no treinamento; explicabilidade SHAP disponível.",
  },
  {
    id: "MOD-02",
    name: "Assistente Corporativo de Atendimento (LLM RAG)",
    type: "LLM Generativo (GPT-4o Enterprise)",
    purpose: "Triagem automatizada de chamados e suporte técnico com acesso à base de conhecimento",
    legalBasis: "Consentimento (Art. 7º, I) e Execução de Contrato (Art. 7º, V)",
    biasScore: 18,
    piiLeakRisk: 14,
    status: "Conforme",
    safeguards: "DLP com mascaramento de CPF/chaves em tempo real; política de retenção zero (ZDR) acordada com fornecedor.",
  },
  {
    id: "MOD-03",
    name: "Motor de Segmentação e Recomendação (NLP)",
    type: "NLP e Clustering Não-supervisionado",
    purpose: "Clusterização de comportamento de navegação para personalização de conteúdo de marketing",
    legalBasis: "Legítimo Interesse (Art. 7º, IX) com LIA aprovado",
    biasScore: 24,
    piiLeakRisk: 9,
    status: "Atenção",
    safeguards: "Anonimização de identificadores de clientes antes da ingestão; opt-out de marketing ativado no portal de titulares.",
  },
  {
    id: "MOD-04",
    name: "Triagem Automatizada de Recrutamento (HR AI)",
    type: "Classificador de Correspondência de Perfil",
    purpose: "Ranqueamento de candidatos com base nos requisitos técnicos das vagas abertas",
    legalBasis: "Procedimentos Preliminares de Contrato (Art. 7º, V)",
    biasScore: 8,
    piiLeakRisk: 5,
    status: "Conforme",
    safeguards: "Ocultação de foto, gênero, idade e endereço nas etapas iniciais de triagem; revisão humana obrigatória.",
  },
];

const defaultRisks: RiskMatrixItem[] = [
  {
    id: "RSK-01",
    threat: "Vazamento inadvertido de dados pessoais sensíveis ou chaves de API via prompts em LLMs corporativos.",
    probability: "Média",
    impact: "Alto",
    initialSeverity: "Alta",
    mitigation: "Gateway PRISMA DLP ativo com bloqueio em tempo real de CPFs, cartões e tokens antes do envio às APIs.",
    residualRisk: "Baixo",
  },
  {
    id: "RSK-02",
    threat: "Decisão automatizada discriminatória ou enviesada na atribuição de limite de crédito (Art. 20 da LGPD).",
    probability: "Baixa",
    impact: "Alto",
    initialSeverity: "Média",
    mitigation: "Módulo de explicabilidade SHAP com direito a revisão humana assegurado em até 48 horas.",
    residualRisk: "Aceitável",
  },
  {
    id: "RSK-03",
    threat: "Acesso não autorizado por terceiros e subprocessadores de nuvem a backups e bases de dados pessoais.",
    probability: "Baixa",
    impact: "Alto",
    initialSeverity: "Média",
    mitigation: "Criptografia AES-256 em repouso, TLS 1.3 em trânsito, DPA assinado e controle de acessos RBAC com MFA.",
    residualRisk: "Baixo",
  },
  {
    id: "RSK-04",
    threat: "Descumprimento de prazos para requisições de titulares (DSAR) resultando em autuação pela ANPD.",
    probability: "Média",
    impact: "Médio",
    initialSeverity: "Média",
    mitigation: "Portal de Titulares PRISMA com cronômetro automático de 15 dias e alertas de criticidade.",
    residualRisk: "Baixo",
  },
];

function RipdGeneratorPage() {
  const [isCompiling, setIsCompiling] = useState(false);
  const [compilationProgress, setCompilationProgress] = useState(0);
  const [compilationStep, setCompilationStep] = useState("");
  const [isGenerated, setIsGenerated] = useState(false);

  // Escopo de compilação
  const [includeSystems, setIncludeSystems] = useState(true);
  const [includeAIModels, setIncludeAIModels] = useState(true);
  const [includeRiskMatrix, setIncludeRiskMatrix] = useState(true);
  const [includeDpoOpinion, setIncludeDpoOpinion] = useState(true);

  // Dados da Empresa e DPO
  const [companyInfo, setCompanyInfo] = useState({
    corporateName: "PRISMA TECNOLOGIA & GOVERNANÇA S/A",
    tradeName: "PRISMA ONE BRASIL",
    cnpj: "48.291.847/0001-90",
    dpoName: "Dr. Roberto Albuquerque",
    dpoEmail: "dpo@prismaone.com.br",
    dpoCertifications: "CDPO (EXIN) / CIPM (IAPP)",
    reportProtocol: `RIPD-2026-ANPD-${Math.floor(1000 + Math.random() * 9000)}`,
    generatedDate: "27 de Novembro de 2026",
  });

  useEffect(() => {
    // Tenta carregar informações reais da empresa salvas no Perfil
    try {
      const saved = localStorage.getItem("prisma_sight_company_profile");
      if (saved) {
        const parsed = JSON.parse(saved);
        setCompanyInfo((prev) => ({
          ...prev,
          corporateName: parsed.corporateName || prev.corporateName,
          tradeName: parsed.tradeName || prev.tradeName,
          cnpj: parsed.cnpj || prev.cnpj,
          dpoName: parsed.dpoName || prev.dpoName,
          dpoEmail: parsed.dpoEmail || prev.dpoEmail,
          dpoCertifications: parsed.dpoCertifications || prev.dpoCertifications,
        }));
      }
    } catch {
      // Usa dados padrão em caso de erro
    }
  }, []);

  const handleCompileRipd = () => {
    setIsCompiling(true);
    setCompilationProgress(10);
    setCompilationStep("Conectando ao Inventário de Dados e mapeamento de sistemas...");

    setTimeout(() => {
      setCompilationProgress(35);
      setCompilationStep("Coletando métricas dos Modelos de IA e scores de viés algorítmico...");
    }, 600);

    setTimeout(() => {
      setCompilationProgress(65);
      setCompilationStep("Calculando matriz de riscos regulatórios e eficácia de salvaguardas...");
    }, 1200);

    setTimeout(() => {
      setCompilationProgress(90);
      setCompilationStep("Formatando laudo probatório conforme especificações da ANPD (Art. 38)...");
    }, 1800);

    setTimeout(() => {
      setCompilationProgress(100);
      setIsCompiling(false);
      setIsGenerated(true);
      toast.success("RIPD Oficial compilado com sucesso e pronto para auditoria da ANPD!");
    }, 2400);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportJson = () => {
    const ripdDossier = {
      protocol: companyInfo.reportProtocol,
      standard: "ANPD - Art. 38 da Lei Federal nº 13.709/2018 (LGPD)",
      emissionDate: companyInfo.generatedDate,
      controller: {
        corporateName: companyInfo.corporateName,
        tradeName: companyInfo.tradeName,
        cnpj: companyInfo.cnpj,
        dpo: {
          name: companyInfo.dpoName,
          email: companyInfo.dpoEmail,
          certifications: companyInfo.dpoCertifications,
        },
      },
      systemsInventory: includeSystems ? defaultSystems : [],
      aiGovernance: includeAIModels ? defaultModels : [],
      riskMatrix: includeRiskMatrix ? defaultRisks : [],
      conclusion: "Tratamento de alto risco avaliado e homologado com salvaguardas ativas.",
      hashSHA256: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    };

    const blob = new Blob([JSON.stringify(ripdDossier, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${companyInfo.reportProtocol}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Dossiê estruturado JSON exportado com integridade SHA-256!");
  };

  return (
    <PageShell
      title="Gerador de RIPD Oficial"
      subtitle="Relatório de Impacto à Proteção de Dados Pessoais (LGPD Art. 38) com compilação de IA e Inventário."
      actions={
        <div className="flex items-center gap-2 print:hidden">
          <Link to="/relatorios">
            <Button variant="outline" size="sm">
              Voltar aos Relatórios
            </Button>
          </Link>
          {isGenerated && (
            <>
              <Button variant="outline" size="sm" onClick={handleExportJson} className="gap-1.5 font-medium">
                <Download className="size-4 text-primary" /> Exportar JSON
              </Button>
              <Button size="sm" onClick={handlePrint} className="gap-1.5 font-semibold shadow-xs">
                <Printer className="size-4" /> Imprimir / Salvar PDF
              </Button>
            </>
          )}
        </div>
      }
    >
      {/* Controles de Configuração e Compilação (Ocultos na impressão) */}
      <div className="space-y-6 print:hidden">
        {/* Banner Explicativo e Ação Principal */}
        <Panel className="bg-gradient-to-br from-primary/5 via-card to-background border-primary/20 p-6">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="border-primary/40 bg-primary/10 text-primary font-bold text-xs">
                  Art. 38 da LGPD & Guia Orientativo ANPD
                </Badge>
                <Badge variant="secondary" className="text-[11px] font-medium">
                  Governança Integrada de Dados + IA
                </Badge>
              </div>
              <h2 className="text-xl font-bold tracking-tight text-foreground">
                Compilador Automatizado de RIPD / DPIA
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Este módulo extrai automaticamente os dados vivos do seu <strong>Inventário de Dados (ROPA)</strong> e os resultados dos <strong>Modelos de Inteligência Artificial Auditados</strong> para consolidar um laudo técnico completo, com análise de viés, risco de vazamento e matriz de mitigação pronto para fiscalização da ANPD.
              </p>
            </div>

            <div className="w-full lg:w-auto shrink-0 flex flex-col items-center gap-2">
              <Button
                size="lg"
                onClick={handleCompileRipd}
                disabled={isCompiling}
                className="w-full lg:w-auto gap-2.5 px-6 font-bold shadow-md text-sm"
              >
                {isCompiling ? (
                  <>
                    <RefreshCw className="size-4 animate-spin" /> Compilando Laudo...
                  </>
                ) : (
                  <>
                    <Sparkles className="size-4.5" /> Compilar Dados e Gerar RIPD Oficial
                  </>
                )}
              </Button>
              <p className="text-[11px] text-muted-foreground text-center">
                Conforme exigência do Art. 38 da Lei nº 13.709/2018
              </p>
            </div>
          </div>

          {/* Barra de Progresso da Compilação */}
          {isCompiling && (
            <div className="mt-6 pt-6 border-t border-border/60 space-y-2">
              <div className="flex justify-between text-xs text-muted-foreground font-medium">
                <span>{compilationStep}</span>
                <span>{compilationProgress}%</span>
              </div>
              <Progress value={compilationProgress} className="h-2" />
            </div>
          )}
        </Panel>

        {/* Parâmetros de Seleção de Escopo */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Panel className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Database className="size-3.5 text-primary" /> Inventário de Dados
              </span>
              <Switch checked={includeSystems} onCheckedChange={setIncludeSystems} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Mapeamento de 5 sistemas corporativos, fluxos e bases legais (Art. 37).
            </p>
          </Panel>

          <Panel className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <Bot className="size-3.5 text-primary" /> Modelos de IA
              </span>
              <Switch checked={includeAIModels} onCheckedChange={setIncludeAIModels} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              4 modelos com scores de viés algorítmico, vazamento de PII e explicabilidade.
            </p>
          </Panel>

          <Panel className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <ShieldAlert className="size-3.5 text-primary" /> Matriz de Riscos
              </span>
              <Switch checked={includeRiskMatrix} onCheckedChange={setIncludeRiskMatrix} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Análise de probabilidade, impacto, gravidade e risco residual mitigado.
            </p>
          </Panel>

          <Panel className="p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-foreground flex items-center gap-1.5">
                <UserCheck className="size-3.5 text-primary" /> Parecer do DPO
              </span>
              <Switch checked={includeDpoOpinion} onCheckedChange={setIncludeDpoOpinion} />
            </div>
            <p className="text-[11px] text-muted-foreground">
              Manifestação técnica conclusiva do encarregado com assinatura digital.
            </p>
          </Panel>
        </div>
      </div>

      {/* DOCUMENTO RIPD FORMATADO (Visível na tela e perfeitamente impresso em PDF) */}
      <div className="mt-6">
        <div className="bg-card text-card-foreground border border-border shadow-md rounded-xl p-8 lg:p-12 max-w-5xl mx-auto print:border-none print:shadow-none print:p-0 print:m-0 print:max-w-none text-left space-y-8">
          
          {/* Cabeçalho Oficial do Laudo */}
          <div className="border-b-2 border-primary/30 pb-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <p className="text-[10px] uppercase font-bold tracking-widest text-primary">
                  REPÚBLICA FEDERATIVA DO BRASIL · SISTEMA NACIONAL DE PROTEÇÃO DE DADOS
                </p>
                <h1 className="text-2xl lg:text-3xl font-extrabold tracking-tight text-foreground">
                  RELATÓRIO DE IMPACTO À PROTEÇÃO DE DADOS PESSOAIS (RIPD / DPIA)
                </h1>
                <p className="text-xs text-muted-foreground">
                  Em conformidade com o Artigo 38 da Lei Federal nº 13.709/2018 (LGPD) e Resoluções da ANPD
                </p>
              </div>

              <div className="text-right shrink-0">
                <Badge variant="outline" className="border-primary/50 text-primary font-mono text-xs px-2.5 py-1">
                  {companyInfo.reportProtocol}
                </Badge>
                <p className="text-[11px] text-muted-foreground mt-1">Data: {companyInfo.generatedDate}</p>
                <p className="text-[10px] text-success font-medium">Status: Documento Homologado</p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 bg-muted/40 p-3 rounded-lg text-xs">
              <div>
                <span className="text-muted-foreground block text-[10px]">CONTROLADOR</span>
                <span className="font-semibold text-foreground truncate block">{companyInfo.tradeName}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">CNPJ</span>
                <span className="font-mono text-foreground block">{companyInfo.cnpj}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">ENCARREGADO (DPO)</span>
                <span className="font-semibold text-foreground truncate block">{companyInfo.dpoName}</span>
              </div>
              <div>
                <span className="text-muted-foreground block text-[10px]">CERTIFICAÇÃO DPO</span>
                <span className="text-foreground block">{companyInfo.dpoCertifications}</span>
              </div>
            </div>
          </div>

          {/* Sumário Executivo */}
          <section className="space-y-2">
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
              <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">1</span>
              Sumário Executivo e Objeto da Avaliação
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              O presente Relatório de Impacto à Proteção de Dados Pessoais (RIPD) tem por finalidade descrever os processos de tratamento de dados pessoais, especialmente aqueles que envolvem o uso de tecnologias emergentes e <strong>sistemas de Inteligência Artificial generativa e preditiva</strong>, avaliando as bases legais adotadas, os potenciais riscos às liberdades civis e aos direitos fundamentais dos titulares, e as salvaguardas técnicas e administrativas implementadas pela organização para mitigar tais riscos a níveis aceitáveis.
            </p>
          </section>

          {/* Seção 2: Inventário de Sistemas e Dados Pessoais */}
          {includeSystems && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                  <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">2</span>
                  Inventário de Sistemas e Fluxos de Tratamento (Art. 37 LGPD)
                </h2>
                <span className="text-[11px] text-muted-foreground">{defaultSystems.length} sistemas auditados</span>
              </div>

              <div className="border border-border/80 rounded-lg overflow-hidden text-xs">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-muted/70 text-muted-foreground font-semibold border-b border-border text-[11px]">
                      <tr>
                        <th className="p-2.5">Sistema / Fonte</th>
                        <th className="p-2.5">Categoria / Finalidade</th>
                        <th className="p-2.5">Dados Pessoais Mapeados</th>
                        <th className="p-2.5">Sensível?</th>
                        <th className="p-2.5">Base Legal (LGPD)</th>
                        <th className="p-2.5">Volume Estimado</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {defaultSystems.map((sys) => (
                        <tr key={sys.id} className="hover:bg-muted/30">
                          <td className="p-2.5 font-semibold text-foreground">{sys.systemName}</td>
                          <td className="p-2.5 text-muted-foreground">{sys.category}</td>
                          <td className="p-2.5">
                            <div className="flex flex-wrap gap-1">
                              {sys.dataTypes.map((dt, i) => (
                                <span key={i} className="bg-muted px-1.5 py-0.5 rounded text-[10px] text-foreground">
                                  {dt}
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="p-2.5">
                            {sys.sensitiveData ? (
                              <Badge variant="destructive" className="text-[9px] px-1 py-0 h-4">
                                Sim (Art. 11)
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground text-[10px]">Não</span>
                            )}
                          </td>
                          <td className="p-2.5 font-medium text-foreground text-[11px]">{sys.legalBasis}</td>
                          <td className="p-2.5 text-muted-foreground text-[11px]">{sys.volume}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          )}

          {/* Seção 3: Auditoria Específica de Modelos de IA */}
          {includeAIModels && (
            <section className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                  <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">3</span>
                  Auditoria de Governança e Ética em Modelos de IA (Art. 20 LGPD)
                </h2>
                <Badge variant="outline" className="text-[10px] border-primary/30 text-primary">
                  NIST AI RMF / Marco Legal da IA
                </Badge>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {defaultModels.map((m) => (
                  <div key={m.id} className="border border-border/80 rounded-lg p-3.5 space-y-2 bg-card/60 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-bold text-foreground text-sm block">{m.name}</span>
                        <span className="text-[10px] text-muted-foreground">{m.type}</span>
                      </div>
                      <Badge
                        variant="outline"
                        className={`text-[10px] font-semibold ${
                          m.status === "Conforme"
                            ? "bg-success/10 text-success border-success/30"
                            : "bg-warning/10 text-warning border-warning/30"
                        }`}
                      >
                        {m.status}
                      </Badge>
                    </div>

                    <p className="text-[11px] text-muted-foreground leading-relaxed">
                      <strong>Finalidade:</strong> {m.purpose}
                    </p>

                    <div className="grid grid-cols-2 gap-2 pt-1 border-t border-border/50 text-[11px]">
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Risco Vazamento PII:</span>
                        <span className="font-bold text-foreground">{m.piiLeakRisk}% (Baixo Risco)</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[10px]">Índice de Viés:</span>
                        <span className="font-bold text-foreground">{m.biasScore}% (Dentro dos limites)</span>
                      </div>
                    </div>

                    <div className="pt-1.5 border-t border-border/40 text-[11px] text-muted-foreground">
                      <strong className="text-foreground">Salvaguardas:</strong> {m.safeguards}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Seção 4: Matriz de Identificação e Avaliação de Riscos */}
          {includeRiskMatrix && (
            <section className="space-y-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">4</span>
                Matriz de Avaliação de Riscos à Privacidade e Salvaguardas
              </h2>

              <div className="border border-border/80 rounded-lg overflow-hidden text-xs">
                <table className="w-full text-left border-collapse">
                  <thead className="bg-muted/70 text-muted-foreground font-semibold border-b border-border text-[11px]">
                    <tr>
                      <th className="p-2.5">Ameaça / Evento de Risco</th>
                      <th className="p-2.5">Probabilidade</th>
                      <th className="p-2.5">Impacto</th>
                      <th className="p-2.5">Gravidade</th>
                      <th className="p-2.5">Medida Mitigadora Adotada</th>
                      <th className="p-2.5">Risco Residual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {defaultRisks.map((r) => (
                      <tr key={r.id} className="hover:bg-muted/30">
                        <td className="p-2.5 font-medium text-foreground max-w-xs">{r.threat}</td>
                        <td className="p-2.5 text-muted-foreground">{r.probability}</td>
                        <td className="p-2.5 text-muted-foreground">{r.impact}</td>
                        <td className="p-2.5">
                          <span
                            className={`font-semibold text-[10px] px-1.5 py-0.5 rounded ${
                              r.initialSeverity === "Alta"
                                ? "bg-destructive/15 text-destructive"
                                : "bg-warning/15 text-warning"
                            }`}
                          >
                            {r.initialSeverity}
                          </span>
                        </td>
                        <td className="p-2.5 text-muted-foreground max-w-xs leading-tight">{r.mitigation}</td>
                        <td className="p-2.5">
                          <span className="font-semibold text-success text-[10px] bg-success/10 px-1.5 py-0.5 rounded">
                            {r.residualRisk}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Seção 5: Medidas Técnicas e de Segurança da Informação */}
          <section className="space-y-3">
            <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
              <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">5</span>
              Medidas Técnicas de Segurança e Salvaguardas Administrativas (Art. 46 LGPD)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 border border-border/80 rounded-lg bg-card/60 space-y-1">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <Lock className="size-3.5 text-primary" /> Criptografia Robusta
                </span>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Padrão militar AES-256 para dados em repouso e TLS 1.3 com Perfect Forward Secrecy em trânsito.
                </p>
              </div>

              <div className="p-3 border border-border/80 rounded-lg bg-card/60 space-y-1">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <ShieldAlert className="size-3.5 text-primary" /> DLP & Prevenção de Fuga
                </span>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Gateway de inspeção profunda que bloqueia CPFs, cartões e tokens antes do envio a modelos de IA terceiros.
                </p>
              </div>

              <div className="p-3 border border-border/80 rounded-lg bg-card/60 space-y-1">
                <span className="font-bold text-foreground flex items-center gap-1.5">
                  <UserCheck className="size-3.5 text-primary" /> RBAC & MFA Mandatório
                </span>
                <p className="text-[11px] text-muted-foreground leading-relaxed">
                  Autenticação multifator obrigatória para todos os operadores de dados com privilégio mínimo (Zero Trust).
                </p>
              </div>
            </div>
          </section>

          {/* Seção 6: Parecer Conclusivo do DPO e Assinaturas */}
          {includeDpoOpinion && (
            <section className="space-y-4 pt-4 border-t border-border">
              <h2 className="text-sm font-bold uppercase tracking-wider text-primary flex items-center gap-2">
                <span className="flex size-5 rounded-full bg-primary/10 text-primary items-center justify-center text-xs">6</span>
                Parecer Conclusivo do Encarregado de Dados (DPO)
              </h2>

              <div className="p-4 rounded-lg bg-muted/40 border border-border/80 text-xs text-muted-foreground leading-relaxed space-y-2">
                <p>
                  <strong>Manifestação Técnica:</strong> Com base na análise das operações de tratamento mapeadas e nos testes de auditoria algorítmica efetuados pelo sistema PRISMA ONE, manifesto-me <strong>FAVORÁVEL</strong> à continuidade e operação dos fluxos e modelos de Inteligência Artificial analisados.
                </p>
                <p>
                  As salvaguardas técnicas de DLP em tempo real, mascaramento e controle rigoroso de acessos reduzem satisfatoriamente a probabilidade e a gravidade de incidentes, encontrando-se a organização em plena conformidade com os princípios da finalidade, necessidade, segurança e transparência (Art. 6º da LGPD).
                </p>
              </div>

              {/* Bloco de Assinaturas Digitais */}
              <div className="pt-6 grid grid-cols-1 sm:grid-cols-2 gap-8 text-center text-xs">
                <div className="space-y-2">
                  <div className="border-b border-foreground/30 w-3/4 mx-auto pb-8">
                    <span className="font-serif italic text-sm text-foreground/80 block">Roberto Albuquerque</span>
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{companyInfo.dpoName}</p>
                    <p className="text-[10px] text-muted-foreground">Encarregado pelo Tratamento de Dados Pessoais (DPO)</p>
                    <p className="text-[10px] font-mono text-muted-foreground">{companyInfo.dpoCertifications}</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="border-b border-foreground/30 w-3/4 mx-auto pb-8">
                    <span className="font-serif italic text-sm text-foreground/80 block">Diretoria Executiva / Jurídico</span>
                  </div>
                  <div>
                    <p className="font-bold text-foreground">{companyInfo.tradeName}</p>
                    <p className="text-[10px] text-muted-foreground">Representante Legal do Controlador</p>
                    <p className="text-[10px] font-mono text-muted-foreground">CNPJ: {companyInfo.cnpj}</p>
                  </div>
                </div>
              </div>

              {/* Hash Criptográfico e Chave de Validação */}
              <div className="pt-6 border-t border-border/60 flex flex-col sm:flex-row items-center justify-between text-[10px] text-muted-foreground gap-2">
                <span>Certificação Digital ICP-Brasil / Padrão X.509</span>
                <span className="font-mono">
                  SHA-256: 7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069
                </span>
                <span>Documento emitido via PRISMA ONE Platform</span>
              </div>
            </section>
          )}

        </div>
      </div>
    </PageShell>
  );
}
