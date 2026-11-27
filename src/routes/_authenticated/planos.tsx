import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Shield,
  ShieldCheck,
  Sparkles,
  Crown,
  Zap,
  Bot,
  Database,
  Headphones,
  ArrowRight,
  CreditCard,
  Building2,
  Lock,
  Layers,
  HardDrive,
  Users,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell, Panel } from "@/components/prisma/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/planos")({
  head: () => ({
    meta: [
      { title: "Planos & Assinatura — PRISMA ONE" },
      {
        name: "description",
        content:
          "Gerencie a assinatura da sua empresa, visualize planos por porte e volume de dados (mensais, anuais e VIP).",
      },
      { property: "og:title", content: "Planos & Assinatura — PRISMA ONE" },
    ],
  }),
  component: PlanosPage,
});

export type CompanyTier = "pequeno" | "medio" | "grande";
export type PlanPeriod = "mensal" | "anual" | "vip";

export interface PlanItem {
  id: string;
  name: string;
  badge?: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  popular?: boolean;
  isVip?: boolean;
  savings?: string;
  dataLimit: string;
  sourcesLimit: string;
}

const tierConfig: Record<
  CompanyTier,
  {
    label: string;
    badge: string;
    range: string;
    dataVolume: string;
    description: string;
  }
> = {
  pequeno: {
    label: "Pequeno Porte / PME",
    badge: "Até 50 Colaboradores",
    range: "Startups e Pequenas Empresas",
    dataVolume: "Até 500 GB de Dados",
    description: "Planos acessíveis e ágeis para adequação rápida à LGPD e segurança inicial.",
  },
  medio: {
    label: "Médio Porte",
    badge: "51 a 250 Colaboradores",
    range: "Empresas em Crescimento",
    dataVolume: "500 GB a 5 TB de Dados",
    description: "Governança contínua, auditoria diária de IA e monitoramento corporativo 24/7.",
  },
  grande: {
    label: "Grande Porte / Enterprise",
    badge: "250+ Colaboradores",
    range: "Grandes Corporações & Setores Regulados",
    dataVolume: "Mais de 5 TB (Big Data / Multi-Cloud)",
    description: "Soluções dedicadas com alta volumetria, nuvem privada, DPO dedicado e sala de crise.",
  },
};

const plansByTierAndPeriod: Record<CompanyTier, Record<PlanPeriod, PlanItem[]>> = {
  pequeno: {
    mensal: [
      {
        id: "pme-starter-m",
        name: "Starter PME",
        price: "R$ 890",
        period: "/mês",
        dataLimit: "Até 250 GB",
        sourcesLimit: "2 fontes",
        description: "Ideal para micro e pequenas empresas que precisam de conformidade básica com a LGPD.",
        features: [
          "Até 2 fontes de dados conectadas (até 250 GB)",
          "Diagnóstico e varredura LGPD periódica",
          "1 usuário encarregado / administrador",
          "Relatórios básicos de conformidade em PDF",
          "Suporte via e-mail em até 24h",
        ],
      },
      {
        id: "pme-pro-m",
        name: "Professional PME",
        badge: "Recomendado para PME",
        price: "R$ 1.890",
        period: "/mês",
        popular: true,
        dataLimit: "Até 500 GB",
        sourcesLimit: "5 fontes",
        description: "Para empresas que já utilizam ferramentas em nuvem e APIs e querem proteção contínua.",
        features: [
          "Até 5 fontes de dados (até 500 GB)",
          "Monitoramento contínuo em tempo real",
          "Varredura de IA básica e detecção de viés",
          "4 usuários com perfis diferenciados",
          "Alertas de incidentes em tempo real",
          "Suporte prioritário via chat em até 6h",
        ],
      },
      {
        id: "pme-vip-m",
        name: "VIP PME Concierge",
        badge: "DPO Dedicado PME",
        price: "R$ 3.490",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        description: "Atendimento executivo com horas de consultoria de DPO sênior para PMEs.",
        features: [
          "Até 8 fontes de dados (até 1 TB de dados)",
          "10 horas mensais de assessoria com DPO sênior",
          "Auditoria mensal de conformidade e IA",
          "Emissão de laudos com assinatura técnica",
          "Canal de emergência direto no WhatsApp",
          "SLA de suporte em até 3 horas",
        ],
      },
    ],
    anual: [
      {
        id: "pme-starter-y",
        name: "Starter PME Anual",
        savings: "Economize 20%",
        price: "R$ 710",
        period: "/mês",
        dataLimit: "Até 250 GB",
        sourcesLimit: "2 fontes",
        description: "Conformidade LGPD para pequenas empresas com economia anual garantida.",
        features: [
          "Até 2 fontes de dados (até 250 GB)",
          "Diagnóstico e varredura LGPD periódica",
          "1 usuário administrador",
          "Relatórios em PDF",
          "Economia de R$ 2.160 por ano",
        ],
      },
      {
        id: "pme-pro-y",
        name: "Professional PME Anual",
        badge: "Melhor Custo-Benefício PME",
        savings: "Economize 21%",
        price: "R$ 1.490",
        period: "/mês",
        popular: true,
        dataLimit: "Até 500 GB",
        sourcesLimit: "5 fontes",
        description: "Governança e proteção contínua com economia substancial na anuidade.",
        features: [
          "Até 5 fontes de dados (até 500 GB)",
          "Monitoramento contínuo 24/7",
          "Varredura de IA e testes de viés",
          "4 usuários com perfis granulares",
          "Economia de R$ 4.800 por ano",
        ],
      },
      {
        id: "pme-vip-y",
        name: "VIP PME Concierge Anual",
        badge: "VIP PME Anual",
        savings: "Economize 20%",
        price: "R$ 2.790",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        description: "DPO sob demanda e auditoria completa com tarifa anual reduzida.",
        features: [
          "Até 8 fontes de dados (até 1 TB)",
          "10 horas/mês de consultoria de DPO sênior",
          "Canal de emergência WhatsApp",
          "Economia de R$ 8.400 por ano",
        ],
      },
    ],
    vip: [
      {
        id: "pme-vip-silver",
        name: "VIP PME Silver",
        badge: "DPO Sob Demanda",
        price: "R$ 3.490",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        description: "Consultoria mensal com DPO experiente para pequenas empresas.",
        features: [
          "Até 8 fontes conectadas (até 1 TB)",
          "10 horas mensais com DPO dedicado",
          "Adequação de contratos com fornecedores",
          "Canal direto de suporte WhatsApp",
          "SLA prioritário de 3 horas",
        ],
      },
      {
        id: "pme-vip-gold",
        name: "VIP PME Gold",
        badge: "Mais Procurado PME",
        price: "R$ 4.990",
        period: "/mês",
        popular: true,
        isVip: true,
        dataLimit: "Até 2 TB",
        sourcesLimit: "12 fontes",
        description: "Proteção completa com DPO ativo, laudos técnicos assinados e auditoria de IA.",
        features: [
          "Até 12 fontes de dados (até 2 TB)",
          "20 horas de DPO sênior por mês",
          "Auditoria contínua de ferramentas de IA",
          "Emissão de RIPD / DPIA formal",
          "SLA reduzido para 2 horas",
        ],
      },
      {
        id: "pme-vip-diamond",
        name: "VIP PME Diamond",
        badge: "Concierge Total PME",
        price: "R$ 6.990",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 3 TB",
        sourcesLimit: "Fontes Ilimitadas",
        description: "DPO dedicado 24/7 com assessoria jurídica e técnica irrestrita para PMEs.",
        features: [
          "Fontes ilimitadas (até 3 TB de dados)",
          "DPO dedicado 24/7 para atendimento a titulares",
          "Acompanhamento direto em notificações da ANPD",
          "Treinamentos ao vivo para colaboradores",
          "SLA de emergência em 1 hora",
        ],
      },
    ],
  },

  medio: {
    mensal: [
      {
        id: "med-starter-m",
        name: "Starter Corporate",
        price: "R$ 1.490",
        period: "/mês",
        dataLimit: "Até 1.5 TB",
        sourcesLimit: "4 fontes",
        description: "Estrutura sólida para empresas médias iniciando a governança automatizada.",
        features: [
          "Até 4 fontes de dados conectadas (até 1.5 TB)",
          "Monitoramento diário de conformidade",
          "Varredura LGPD automatizada",
          "3 usuários de equipe (DPO, Sec, Admin)",
          "Relatórios executivos em PDF",
          "Suporte por e-mail em até 12h",
        ],
      },
      {
        id: "med-pro-m",
        name: "Professional Corporate",
        badge: "Plano Atual · Mais Escolhido",
        price: "R$ 3.890",
        period: "/mês",
        popular: true,
        dataLimit: "Até 5 TB",
        sourcesLimit: "12 fontes",
        description: "O plano corporativo padrão para médias empresas com uso contínuo de IA e ERPs.",
        features: [
          "Até 12 fontes de dados e modelos de IA (até 5 TB)",
          "Monitoramento em tempo real 24/7 ininterrupto",
          "Módulo de Auditoria de IA e Viés algorítmico",
          "10 usuários com perfis granulares (RBAC)",
          "Gestão de incidentes e alertas imediatos",
          "Relatórios regulatórios e executivos completos",
          "Suporte prioritário via chat e e-mail em até 4h",
        ],
      },
      {
        id: "med-ent-m",
        name: "Enterprise Mid-Market",
        price: "R$ 6.490",
        period: "/mês",
        dataLimit: "Até 10 TB",
        sourcesLimit: "25 fontes",
        description: "Para empresas médias com alta volumetria e exigências de auditoria externa.",
        features: [
          "Até 25 fontes de dados e modelos de IA (até 10 TB)",
          "Integração SIEM / SOC via Webhooks e API REST",
          "Varredura contínua de bancos legados e cloud",
          "20 usuários com perfis avançados",
          "Treinamento de equipe e consultoria inclusos",
          "SLA de atendimento em até 2 horas",
        ],
      },
    ],
    anual: [
      {
        id: "med-starter-y",
        name: "Starter Corporate Anual",
        savings: "Economize 20%",
        price: "R$ 1.190",
        period: "/mês",
        dataLimit: "Até 1.5 TB",
        sourcesLimit: "4 fontes",
        description: "Governança corporativa com 20% de desconto no faturamento anual.",
        features: [
          "Até 4 fontes de dados (até 1.5 TB)",
          "Monitoramento diário de conformidade",
          "3 usuários corporativos",
          "Economia de R$ 3.600 por ano",
        ],
      },
      {
        id: "med-pro-y",
        name: "Professional Corporate Anual",
        badge: "Melhor Custo-Benefício Médio Porte",
        savings: "Economize 20%",
        price: "R$ 3.110",
        period: "/mês",
        popular: true,
        dataLimit: "Até 5 TB",
        sourcesLimit: "12 fontes",
        description: "Plano corporativo completo de LGPD e IA com faturamento anual reduzido.",
        features: [
          "Até 12 fontes de dados e modelos de IA (até 5 TB)",
          "Monitoramento em tempo real 24/7",
          "Módulo de Auditoria de IA e Viés algorítmico",
          "10 usuários com perfis granulares",
          "Economia de R$ 9.360 por ano",
        ],
      },
      {
        id: "med-ent-y",
        name: "Enterprise Mid-Market Anual",
        savings: "Economize 20%",
        price: "R$ 5.190",
        period: "/mês",
        dataLimit: "Até 10 TB",
        sourcesLimit: "25 fontes",
        description: "Capacidade expandida e integração SIEM com grande economia anual.",
        features: [
          "Até 25 fontes conectadas (até 10 TB)",
          "Integração SIEM / SOC e Webhooks",
          "20 usuários de segurança e compliance",
          "Economia de R$ 15.600 por ano",
        ],
      },
    ],
    vip: [
      {
        id: "med-vip-executive",
        name: "VIP Executive",
        badge: "VIP Sob Demanda",
        price: "R$ 5.990",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 8 TB",
        sourcesLimit: "16 fontes",
        description: "Assessoria premium com 20h de DPO sênior e auditoria contínua de IA.",
        features: [
          "Até 16 fontes de dados e modelos de IA (até 8 TB)",
          "DPO sênior dedicado com 20h/mês de consultoria estratégica",
          "Auditoria mensal aprofundada de algoritmos de IA",
          "SLA de suporte reduzido para 2 horas",
          "Canal direto de emergência via WhatsApp corporativo",
          "Emissão de laudos de conformidade assinados por especialista",
        ],
      },
      {
        id: "med-vip-diamond",
        name: "VIP Diamond",
        badge: "Mais Exclusivo",
        price: "R$ 9.990",
        period: "/mês",
        popular: true,
        isVip: true,
        dataLimit: "Até 15 TB",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Experiência de concierge supremo com DPO 24/7 e sala de crise prioritária.",
        features: [
          "Fontes de dados e modelos de IA ilimitados (até 15 TB)",
          "DPO dedicado 24/7 com canal direto e exclusivo",
          "Auditoria em tempo real de LLMs e agentes de IA",
          "Sala de crise prioritária para incidentes com a ANPD",
          "SLA de atendimento de emergência em até 1 hora",
          "Deploy em infraestrutura dedicada com isolamento físico",
          "Consultoria executiva quinzenal com o board da empresa",
        ],
      },
      {
        id: "med-vip-black",
        name: "VIP Enterprise Black",
        badge: "Customizado & Jurídico",
        price: "Sob Medida",
        period: "",
        isVip: true,
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Squad dedicada multidisciplinar com cobertura jurídica e pentests contínuos.",
        features: [
          "Squad dedicada (DPO, Advogado LGPD, Engenheiro Sec, Cientista IA)",
          "Pentests e testes de invasão contínuos em ambientes de IA",
          "Adequação internacional (LGPD, GDPR, CCPA, AI Act Europeu)",
          "Apoio presencial em auditorias regulatórias externas",
          "Seguro cibernético assistido e homologado",
        ],
      },
    ],
  },

  grande: {
    mensal: [
      {
        id: "ent-scale-m",
        name: "Enterprise Scale",
        price: "R$ 7.900",
        period: "/mês",
        dataLimit: "Até 20 TB",
        sourcesLimit: "50 fontes",
        description: "Para grandes empresas com múltiplos sistemas legados, data lakes e IA.",
        features: [
          "Até 50 fontes de dados e clusters de IA (até 20 TB)",
          "Monitoramento multi-cloud contínuo (AWS, Azure, GCP)",
          "Auditoria contínua de viés e privacidade em pipelines de IA",
          "30 usuários corporativos com SSO / SAML integrado",
          "Auditoria de logs forenses com retenção estendida",
          "SLA corporativo garantido de 2 horas",
        ],
      },
      {
        id: "ent-sovereign-m",
        name: "Enterprise Sovereign",
        badge: "Recomendado para Enterprise",
        price: "R$ 14.900",
        period: "/mês",
        popular: true,
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Solução soberana com deploy em nuvem privada ou on-premises para dados sensíveis.",
        features: [
          "Fontes de dados e modelos de IA ilimitados (Volume Ilimitado)",
          "Deploy dedicado em Nuvem Privada (VPC) ou On-Premises",
          "Isolamento físico e criptografia com HSM dedicado",
          "Auditoria customizada de LLMs proprietários e fine-tuning",
          "Usuários corporativos ilimitados",
          "Integração bidirecional SIEM / SOC (Splunk, Sentinel, Datadog)",
          "SLA corporativo de emergência em até 1 hora",
        ],
      },
      {
        id: "ent-conglomerate-m",
        name: "Enterprise Conglomerate",
        price: "Sob Consulta",
        period: "",
        dataLimit: "Multi-CNPJ Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Para holdings, bancos e grupos econômicos com múltiplas filiais e subsidiárias.",
        features: [
          "Governança unificada multi-tenancy para múltiplas empresas do grupo",
          "Gestão centralizada de conformidade por CNPJ/subsidiária",
          "Adequação regulatória para BACEN, CVM, ANS e ANPD",
          "Engenheiro de soluções e DPO dedicados in-company",
          "Consultoria executiva e comitê de privacidade",
        ],
      },
    ],
    anual: [
      {
        id: "ent-scale-y",
        name: "Enterprise Scale Anual",
        savings: "Economize 20%",
        price: "R$ 6.320",
        period: "/mês",
        dataLimit: "Até 20 TB",
        sourcesLimit: "50 fontes",
        description: "Governança em escala para grandes corporações com faturamento anual reduzido.",
        features: [
          "Até 50 fontes conectadas (até 20 TB)",
          "Monitoramento multi-cloud contínuo",
          "SSO / SAML corporativo",
          "Economia de R$ 18.960 por ano",
        ],
      },
      {
        id: "ent-sovereign-y",
        name: "Enterprise Sovereign Anual",
        badge: "Melhor Opção Enterprise",
        savings: "Economize 20%",
        price: "R$ 11.900",
        period: "/mês",
        popular: true,
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Deploy privado soberano e fontes ilimitadas com expressiva economia anual.",
        features: [
          "Fontes e dados ilimitados (Nuvem Privada / On-Prem)",
          "Auditoria customizada de LLMs proprietários",
          "Usuários ilimitados e integração total SIEM",
          "Economia de R$ 36.000 por ano",
        ],
      },
      {
        id: "ent-conglomerate-y",
        name: "Enterprise Conglomerate Anual",
        savings: "Condições Plurianuais",
        price: "Sob Consulta",
        period: "",
        dataLimit: "Multi-CNPJ Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Contrato corporativo plurianual com tarifas exclusivas para holdings.",
        features: [
          "Governança multi-empresas e multi-CNPJ",
          "Deploy customizado com SLA de 30 minutos",
          "Equipe de suporte dedicada 24/7",
        ],
      },
    ],
    vip: [
      {
        id: "ent-vip-titanium",
        name: "VIP Titanium Enterprise",
        badge: "DPO Full-Time",
        price: "R$ 12.900",
        period: "/mês",
        isVip: true,
        dataLimit: "Até 30 TB",
        sourcesLimit: "Fontes Ilimitadas",
        description: "DPO dedicado em tempo integral para conduzir privacidade e IA corporativa.",
        features: [
          "Fontes ilimitadas (até 30 TB)",
          "DPO executivo dedicado full-time para sua organização",
          "Auditoria contínua de clusters e agentes de IA",
          "Elaboração e defesa de laudos técnicos perante a ANPD",
          "Canal direto de emergência via WhatsApp executivo",
          "SLA prioritário de 1 hora",
        ],
      },
      {
        id: "ent-vip-sovereign",
        name: "VIP Sovereign Dedicated",
        badge: "Mais Exclusivo Enterprise",
        price: "R$ 19.900",
        period: "/mês",
        popular: true,
        isVip: true,
        dataLimit: "Big Data Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        description: "A mais alta patente de segurança, soberania de dados, governança de IA e concierge executivo.",
        features: [
          "Volume ilimitado em infraestrutura física dedicada",
          "Sala de crise permanente com plantão de incidentes 24/7",
          "Comitê executivo quinzenal com conselho de administração",
          "Auditoria ética e técnica de modelos de IA de última geração",
          "Acesso antecipado a patentes e tecnologias de privacidade",
          "SLA de emergência crítica em até 30 minutos",
        ],
      },
      {
        id: "ent-vip-black-conglomerate",
        name: "VIP Global Black",
        badge: "Holding & Multi-Regulação",
        price: "Personalizado",
        period: "",
        isVip: true,
        dataLimit: "Escala Global",
        sourcesLimit: "Fontes Ilimitadas",
        description: "Operação internacional com adequação LGPD, GDPR, CCPA e AI Act europeu com squad dedicada.",
        features: [
          "Squad multidisciplinar presencial e remota dedicada",
          "Pentests e testes de intrusão contínuos em pipelines de IA",
          "Adequação global multi-jurisdição (Brasil, EUA, Europa)",
          "Seguro cibernético assistido e garantido em apólice",
          "Gestão de crise executiva de imagem e reputação",
        ],
      },
    ],
  },
};

function PlanosPage() {
  const [tier, setTier] = useState<CompanyTier>("medio");
  const [period, setPeriod] = useState<PlanPeriod>("mensal");
  const [selectedPlan, setSelectedPlan] = useState<PlanItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [detectedInfo, setDetectedInfo] = useState<{
    companyName: string;
    companySize: string;
    dataVolume: string;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("prisma_sight_company_profile");
        if (stored) {
          const parsed = JSON.parse(stored);
          const size = parsed.companySize || "Médio Porte";
          const volume = parsed.dataVolume || "2.45 TB";
          const name = parsed.tradeName || "TechCorp Solutions";

          setDetectedInfo({
            companyName: name,
            companySize: size,
            dataVolume: volume,
          });

          // Auto-detect tier based on registered company profile
          if (size.toLowerCase().includes("pequeno") || size.toLowerCase().includes("micro")) {
            setTier("pequeno");
          } else if (size.toLowerCase().includes("grande") || size.toLowerCase().includes("enterprise")) {
            setTier("grande");
          } else {
            setTier("medio");
          }
        }
      } catch {}
    }
  }, []);

  const activePlans = plansByTierAndPeriod[tier][period];
  const currentTierInfo = tierConfig[tier];

  const handleSelectPlan = (plan: PlanItem) => {
    setSelectedPlan(plan);
    setModalOpen(true);
  };

  const handleConfirmAction = () => {
    if (!selectedPlan) return;
    toast.success(`Solicitação para o plano ${selectedPlan.name} enviada com sucesso!`, {
      description: "Nossa equipe corporativa entrará em contato em instantes.",
    });
    setModalOpen(false);
  };

  return (
    <PageShell
      title="Planos & Assinatura Sob Medida"
      subtitle="Os planos e limites se adaptam dinamicamente ao porte e volume de dados da sua empresa."
    >
      {/* Current Plan Summary Card */}
      <div className="mb-8 rounded-2xl border border-primary/30 bg-primary/5 p-6 text-left shadow-xs">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                Assinatura Vigente
              </span>
              <Badge variant="outline" className="border-success/40 bg-success/10 text-success text-[11px] font-bold">
                Ativo
              </Badge>
              {detectedInfo && (
                <Badge variant="secondary" className="text-[10px] bg-secondary/80 text-foreground">
                  Porte: {detectedInfo.companySize} ({detectedInfo.dataVolume})
                </Badge>
              )}
            </div>
            <h2 className="text-2xl font-bold text-foreground">
              Plano Professional Corporate ({currentTierInfo.label})
            </h2>
            <p className="text-xs text-muted-foreground">
              Renovação automática em <strong>15 de Setembro de 2026</strong> · Cobrança mensal via Fatura Corporativa
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPeriod("anual")}
              className="text-xs font-medium"
            >
              Mudar para Anual (-20%)
            </Button>
            <Button
              size="sm"
              onClick={() => setPeriod("vip")}
              className="text-xs font-semibold gap-1.5 shadow-sm"
              style={{ backgroundImage: "var(--gradient-primary)" }}
            >
              <Crown className="size-3.5" /> Conhecer Planos VIP
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-5 pt-5 border-t border-border/60">
          <div className="rounded-xl bg-background/60 p-3 border border-border/60">
            <p className="text-[11px] text-muted-foreground">Volume de Dados</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{currentTierInfo.dataVolume}</p>
            <p className="text-[10px] text-primary">Capacidade sob medida</p>
          </div>
          <div className="rounded-xl bg-background/60 p-3 border border-border/60">
            <p className="text-[11px] text-muted-foreground">Porte da Empresa</p>
            <p className="text-lg font-bold text-foreground mt-0.5">{currentTierInfo.badge}</p>
            <p className="text-[10px] text-success">Otimizado para sua escala</p>
          </div>
          <div className="rounded-xl bg-background/60 p-3 border border-border/60">
            <p className="text-[11px] text-muted-foreground">Monitoramento</p>
            <p className="text-lg font-bold text-foreground mt-0.5">24/7 Tempo Real</p>
            <p className="text-[10px] text-success">Totalmente Ativo</p>
          </div>
          <div className="rounded-xl bg-background/60 p-3 border border-border/60">
            <p className="text-[11px] text-muted-foreground">SLA de Suporte</p>
            <p className="text-lg font-bold text-primary mt-0.5">
              {tier === "pequeno" ? "Até 6 horas" : tier === "medio" ? "Até 4 horas" : "Até 1 hora"}
            </p>
            <p className="text-[10px] text-muted-foreground">Prioritário</p>
          </div>
        </div>
      </div>

      {/* FILTER 1: COMPANY SIZE / DATA VOLUME SELECTOR */}
      <div className="mb-6 rounded-2xl border border-border/80 bg-secondary/20 p-5 text-center space-y-3">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-left">
          <div>
            <div className="flex items-center gap-2">
              <Building2 className="size-4 text-primary" />
              <h3 className="text-sm font-bold text-foreground">
                Selecione o Porte e Volume de Dados da Empresa:
              </h3>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5">
              Os planos, limites de fontes, capacidades de armazenamento e valores ajustam-se automaticamente.
            </p>
          </div>
          {detectedInfo && (
            <div className="text-right hidden md:block">
              <span className="text-[11px] text-muted-foreground">Cadastrado no perfil:</span>
              <p className="text-xs font-semibold text-primary">{detectedInfo.companySize} · {detectedInfo.dataVolume}</p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {(
            [
              {
                id: "pequeno",
                title: "Pequeno Porte / PME",
                desc: "Até 50 funcionários",
                volume: "Até 500 GB de dados",
                icon: Users,
              },
              {
                id: "medio",
                title: "Médio Porte",
                desc: "51 a 250 funcionários",
                volume: "500 GB a 5 TB de dados",
                icon: Layers,
              },
              {
                id: "grande",
                title: "Grande Porte / Enterprise",
                desc: "250+ funcionários",
                volume: "Mais de 5 TB de dados",
                icon: HardDrive,
              },
            ] as const
          ).map((item) => {
            const isSelected = tier === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTier(item.id)}
                className={`p-4 rounded-xl border text-left transition-all relative ${
                  isSelected
                    ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20"
                    : "border-border/80 bg-card hover:border-primary/40 hover:bg-secondary/40"
                }`}
              >
                {isSelected && (
                  <span className="absolute top-2.5 right-2.5 flex size-2.5 rounded-full bg-primary" />
                )}
                <div className="flex items-center gap-2 mb-1.5">
                  <item.icon
                    className={`size-4 ${isSelected ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <span
                    className={`text-xs font-bold ${
                      isSelected ? "text-primary" : "text-foreground"
                    }`}
                  >
                    {item.title}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground">{item.desc}</p>
                <p className="text-[10px] font-semibold text-foreground/80 mt-1 flex items-center gap-1">
                  <Database className="size-3 text-muted-foreground" />
                  {item.volume}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* FILTER 2: BILLING PERIOD SELECTOR (MENSAL, ANUAL, VIP) */}
      <div className="flex flex-col items-center justify-center space-y-4 mb-8">
        <div className="inline-flex rounded-xl border border-border/80 bg-secondary/40 p-1.5 shadow-xs">
          <button
            type="button"
            onClick={() => setPeriod("mensal")}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              period === "mensal"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            <CreditCard className="size-4" />
            Planos Mensais
          </button>
          <button
            type="button"
            onClick={() => setPeriod("anual")}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              period === "anual"
                ? "bg-primary text-primary-foreground shadow-md"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            <Zap className="size-4 text-warning" />
            Planos Anuais
            <span className="rounded-full bg-success/20 px-2 py-0.5 text-[10px] font-bold text-success border border-success/30">
              -20% OFF
            </span>
          </button>
          <button
            type="button"
            onClick={() => setPeriod("vip")}
            className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
              period === "vip"
                ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-md font-bold"
                : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
            }`}
          >
            <Crown className="size-4 text-amber-500" />
            Planos VIP
            <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300 border border-amber-500/30">
              Concierge
            </span>
          </button>
        </div>

        {/* Dynamic Context Header */}
        <div className="text-center">
          <p className="text-xs text-muted-foreground">
            Exibindo planos para{" "}
            <strong className="text-foreground">{currentTierInfo.label}</strong> (
            <span className="text-primary font-medium">{currentTierInfo.dataVolume}</span>) no período{" "}
            <strong className="text-foreground uppercase tracking-wider">{period}</strong>.
          </p>
        </div>
      </div>

      {/* Plan Cards Grid */}
      <div className="grid gap-6 md:grid-cols-3 items-stretch text-left">
        {activePlans.map((plan) => (
          <div
            key={plan.id}
            className={`surface-card rounded-2xl border p-7 flex flex-col justify-between relative transition-all ${
              plan.isVip
                ? "border-amber-500/50 hover:border-amber-500 hover:shadow-xl shadow-amber-500/5"
                : plan.popular
                  ? "border-primary shadow-xl ring-2 ring-primary/20"
                  : "border-border/80 hover:border-border"
            }`}
          >
            {plan.badge && (
              <span
                className={`absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                  plan.isVip
                    ? "bg-gradient-to-r from-amber-500 to-yellow-400 text-black shadow-sm"
                    : "bg-primary text-primary-foreground shadow-sm"
                }`}
              >
                {plan.badge}
              </span>
            )}
            {plan.savings && (
              <span className="absolute -top-3 right-4 rounded-full bg-success px-3 py-0.5 text-[11px] font-bold text-success-foreground uppercase tracking-wider">
                {plan.savings}
              </span>
            )}

            <div className="space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-xl font-bold text-foreground">{plan.name}</h3>
                  {plan.isVip && <Crown className="size-4 text-amber-500 shrink-0" />}
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{plan.description}</p>
              </div>

              {/* Data & Sources Badges */}
              <div className="flex flex-wrap items-center gap-2 py-1">
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary/60 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                  <Database className="size-3 text-primary" />
                  {plan.dataLimit}
                </span>
                <span className="inline-flex items-center gap-1 rounded-md bg-secondary/60 px-2 py-0.5 text-[11px] font-semibold text-foreground">
                  <Layers className="size-3 text-primary" />
                  {plan.sourcesLimit}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5">
                <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                <span className="text-xs text-muted-foreground font-medium">{plan.period}</span>
              </div>

              <hr className="border-border/60" />

              <div className="space-y-2">
                <p className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">
                  Recursos Inclusos:
                </p>
                <ul className="space-y-2.5 text-xs text-muted-foreground">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2.5">
                      <Check
                        className={`size-4 shrink-0 mt-0.5 ${
                          plan.isVip ? "text-amber-500 font-bold" : "text-success"
                        }`}
                      />
                      <span className="text-foreground/90">{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-8">
              {plan.id === "med-pro-m" && tier === "medio" && period === "mensal" ? (
                <Button variant="outline" disabled className="w-full font-semibold border-primary/40 text-primary">
                  Plano Atual em Uso
                </Button>
              ) : (
                <Button
                  onClick={() => handleSelectPlan(plan)}
                  variant={plan.isVip ? "default" : plan.popular ? "default" : "outline"}
                  className={`w-full font-semibold ${
                    plan.isVip
                      ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black shadow-md"
                      : ""
                  }`}
                >
                  {plan.isVip
                    ? "Contratar VIP"
                    : plan.price.includes("Consulta") || plan.price.includes("Medida")
                      ? "Falar com Consultor"
                      : "Fazer Upgrade para este Porte"}
                </Button>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Comparison Matrix Panel */}
      <div className="mt-12 text-left">
        <Panel
          title="Comparativo de Capacidade por Porte"
          description={`Recursos disponíveis especificamente para o porte: ${currentTierInfo.label} (${currentTierInfo.dataVolume}).`}
        >
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="border-b border-border/80 text-muted-foreground font-semibold uppercase tracking-wider">
                  <th className="py-3 px-4">Recurso / Escala</th>
                  <th className="py-3 px-4 text-center">Starter</th>
                  <th className="py-3 px-4 text-center text-primary">Professional</th>
                  <th className="py-3 px-4 text-center text-amber-500">VIP Concierge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {[
                  {
                    feature: "Limite de Volume de Dados",
                    starter: tier === "pequeno" ? "250 GB" : tier === "medio" ? "1.5 TB" : "20 TB",
                    pro: tier === "pequeno" ? "500 GB" : tier === "medio" ? "5 TB" : "Ilimitado",
                    vip: tier === "pequeno" ? "1 TB a 3 TB" : tier === "medio" ? "15 TB" : "Big Data Ilimitado",
                  },
                  {
                    feature: "Fontes de Dados Conectadas",
                    starter: tier === "pequeno" ? "2 fontes" : tier === "medio" ? "4 fontes" : "50 fontes",
                    pro: tier === "pequeno" ? "5 fontes" : tier === "medio" ? "12 fontes" : "Ilimitadas",
                    vip: tier === "pequeno" ? "8 a Ilimitadas" : tier === "medio" ? "Ilimitadas" : "Ilimitadas Multi-Cloud",
                  },
                  {
                    feature: "Auditoria de IA e Viés",
                    starter: tier === "pequeno" ? "Não incluso" : "Diária",
                    pro: tier === "pequeno" ? "Básica" : "Tempo Real 24/7",
                    vip: "Auditoria de LLMs Proprietários 24/7",
                  },
                  {
                    feature: "Encarregado DPO Dedicado",
                    starter: "Não incluso",
                    pro: tier === "pequeno" ? "Suporte básico" : "Suporte prioritário",
                    vip: tier === "pequeno" ? "10h a 20h/mês" : "DPO Dedicado 24/7 WhatsApp",
                  },
                  {
                    feature: "SLA de Suporte Crítico",
                    starter: "24 horas",
                    pro: tier === "pequeno" ? "6 horas" : tier === "medio" ? "4 horas" : "1 hora",
                    vip: tier === "pequeno" ? "2 horas" : tier === "medio" ? "1 hora" : "30 minutos",
                  },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-secondary/30 transition-colors">
                    <td className="py-3 px-4 font-medium text-foreground">{row.feature}</td>
                    <td className="py-3 px-4 text-center text-muted-foreground">{row.starter}</td>
                    <td className="py-3 px-4 text-center font-semibold text-primary">{row.pro}</td>
                    <td className="py-3 px-4 text-center font-bold text-amber-500">{row.vip}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>

      {/* Confirmation Dialog */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className="max-w-md text-left">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              {selectedPlan?.isVip ? (
                <Crown className="size-5 text-amber-500" />
              ) : (
                <ShieldCheck className="size-5 text-primary" />
              )}
              {selectedPlan?.price.includes("Consulta") || selectedPlan?.price.includes("Medida")
                ? "Solicitar Proposta Comercial"
                : `Confirmar Mudança para ${selectedPlan?.name}`}
            </DialogTitle>
            <DialogDescription>
              {selectedPlan?.isVip
                ? `Plano dimensionado para ${currentTierInfo.label} com suporte concierge e DPO sob demanda.`
                : `Plano configurado para o porte ${currentTierInfo.label} (${currentTierInfo.dataVolume}).`}
            </DialogDescription>
          </DialogHeader>

          {selectedPlan && (
            <div className="space-y-4 py-2 text-xs">
              <div className="rounded-xl border border-border bg-secondary/40 p-4 space-y-2">
                <div className="flex justify-between items-baseline">
                  <span className="font-bold text-sm text-foreground">{selectedPlan.name}</span>
                  <span className="font-extrabold text-base text-primary">
                    {selectedPlan.price} {selectedPlan.period}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {selectedPlan.dataLimit}
                  </Badge>
                  <Badge variant="outline" className="text-[10px]">
                    {selectedPlan.sourcesLimit}
                  </Badge>
                </div>
                <p className="text-muted-foreground leading-relaxed">{selectedPlan.description}</p>
              </div>

              <div className="space-y-1.5">
                <p className="font-semibold text-foreground">Destaques deste plano:</p>
                <ul className="space-y-1 text-muted-foreground">
                  {selectedPlan.features.slice(0, 4).map((f) => (
                    <li key={f} className="flex items-center gap-2">
                      <Check className="size-3.5 text-success shrink-0" />
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-lg bg-background p-3 border border-border/60 text-muted-foreground">
                <p className="text-[11px]">
                  Faturamento corporativo por Nota Fiscal (NF-e) ou Boleto bancário.
                  Garantia de conformidade contínua com a LGPD e ANPD.
                </p>
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Voltar
            </Button>
            <Button
              onClick={handleConfirmAction}
              className={`font-semibold ${
                selectedPlan?.isVip
                  ? "bg-gradient-to-r from-amber-500 to-yellow-500 text-black hover:from-amber-600 hover:to-yellow-600"
                  : ""
              }`}
            >
              Confirmar Solicitação
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
