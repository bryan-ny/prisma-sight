import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  Check,
  CheckCircle2,
  ChevronRight,
  Database,
  Eye,
  FileText,
  Lock,
  Menu,
  ShieldCheck,
  TrendingUp,
  Users,
  X,
  ArrowRight,
  Zap,
  Shield,
  BarChart2,
  FileCheck,
  Brain,
  Search,
  Bell,
  Crown,
  Sparkles,
  CreditCard,
  Headphones,
  Building2,
  Layers,
  HardDrive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { dbClient } from "@/integrations/mysql/client";

export const Route = createFileRoute("/")(({
  head: () => ({
    meta: [
      { title: "PRISMA ONE — Privacidade inteligente para um futuro seguro" },
      {
        name: "description",
        content:
          "Monitore dados, reduza riscos, comprove conformidade com a LGPD e tenha controle sobre o uso de Inteligência Artificial em toda a sua empresa.",
      },
      {
        property: "og:title",
        content: "PRISMA ONE — Privacidade, LGPD e Governança de IA",
      },
      {
        property: "og:description",
        content:
          "Monitore dados, reduza riscos, comprove conformidade com a LGPD e controle o uso de IA em toda a empresa.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RootComponent,
} as any));

function RootComponent() {
  useEffect(() => {
    dbClient.auth.getSession().then(({ data }) => {
      if (data?.session) {
        window.location.href = "/_authenticated/dashboard";
      }
    });
  }, []);

  return <Landing />;
}

const problems = [
  {
    icon: Database,
    title: "Dados pessoais espalhados",
    desc: "Informações de clientes e funcionários dispersas em dezenas de sistemas sem visibilidade centralizada.",
  },
  {
    icon: Eye,
    title: "Falta de visibilidade sobre dados sensíveis",
    desc: "Sem saber onde estão os dados sensíveis, é impossível protegê-los adequadamente.",
  },
  {
    icon: AlertTriangle,
    title: "Riscos de compartilhamento",
    desc: "Transferências de dados entre fornecedores e parceiros sem controle ou base legal documentada.",
  },
  {
    icon: FileText,
    title: "Dificuldade para comprovar conformidade",
    desc: "Sem evidências documentadas, a empresa não consegue demonstrar adequação à LGPD para auditores.",
  },
  {
    icon: Brain,
    title: "Falta de controle sobre ferramentas de IA",
    desc: "Modelos e ferramentas de IA utilizando dados pessoais sem avaliação de riscos ou base legal.",
  },
  {
    icon: Search,
    title: "Ausência de trilhas de auditoria",
    desc: "Sem histórico rastreável de acessos e alterações, é impossível investigar incidentes com precisão.",
  },
];

const modules = [
  {
    category: "Privacidade",
    color: "text-primary",
    bg: "bg-primary/10",
    icon: Shield,
    items: [
      "Inventário de dados",
      "Dados pessoais e sensíveis",
      "Fluxo de dados",
      "Compartilhamentos",
      "Sistemas e integrações",
      "Bases legais",
    ],
  },
  {
    category: "LGPD",
    color: "text-success",
    bg: "bg-success/10",
    icon: ShieldCheck,
    items: [
      "Diagnóstico de conformidade",
      "Score de conformidade",
      "Gap analysis",
      "Plano de ação",
      "Evidências",
      "Histórico de auditorias",
    ],
  },
  {
    category: "Inteligência Artificial",
    color: "text-warning",
    bg: "bg-warning/10",
    icon: Bot,
    items: [
      "Inventário de modelos e ferramentas",
      "Avaliação de riscos",
      "Detecção de possíveis vazamentos",
      "Avaliação de viés",
      "Uso indevido de dados",
      "Histórico de avaliações",
    ],
  },
];

const features = [
  {
    icon: Activity,
    title: "Monitoramento Contínuo 24/7",
    description:
      "Acompanhe o tráfego de dados pessoais e sensíveis, detectando acessos fora de padrão em tempo real.",
  },
  {
    icon: ShieldCheck,
    title: "Conformidade LGPD Automatizada",
    description:
      "Avaliação contínua dos controles essenciais da LGPD com plano de ação imediato para lacunas encontradas.",
  },
  {
    icon: Bot,
    title: "Auditoria e Governança de IA",
    description:
      "Audite modelos generativos e analíticos quanto a viés algorítmico, vazamento de dados e conformidade ética.",
  },
  {
    icon: AlertTriangle,
    title: "Gestão e Resposta a Incidentes",
    description:
      "Fila centralizada de riscos priorizada por severidade (Crítico, Alto, Médio, Baixo) com fluxos de remediação.",
  },
  {
    icon: Lock,
    title: "Isolamento e Multi-Tenancy",
    description:
      "Criptografia de ponta a ponta e Row Level Security (RLS) garantem que os dados de cada empresa sejam estritamente isolados.",
  },
  {
    icon: FileText,
    title: "Relatórios Regulatórios e Auditoria",
    description:
      "Gere relatórios executivos para diretoria, DPO e fiscalizações da ANPD em formato PDF com um clique.",
  },
];

const howItWorks = [
  {
    step: "01",
    title: "Conexão das Fontes de Dados e IA",
    description:
      "Integre seus bancos de dados, ERPs, CRMs e APIs de inteligência artificial de forma segura ao PRISMA ONE.",
  },
  {
    step: "02",
    title: "Varredura Inteligente e Diagnóstico",
    description:
      "O motor de análise identifica dados não anonimizados, transferências indevidas e calcula o Score de Conformidade.",
  },
  {
    step: "03",
    title: "Gestão, Correção e Evidências",
    description:
      "Sua equipe de privacidade executa as ações corretivas recomendadas e emite laudos para auditorias.",
  },
];

export type CompanyTier = "pequeno" | "medio" | "grande";
export type BillingPeriod = "monthly" | "yearly" | "vip";

export interface PlanDefinition {
  name: string;
  price: string;
  period: string;
  desc: string;
  features: string[];
  cta: string;
  popular?: boolean;
  savings?: string;
  isVip?: boolean;
  badge?: string;
  dataLimit: string;
  sourcesLimit: string;
}

const tierMeta: Record<
  CompanyTier,
  {
    label: string;
    sublabel: string;
    volume: string;
    colabs: string;
    desc: string;
  }
> = {
  pequeno: {
    label: "Pequeno Porte / PME",
    sublabel: "Startups & PMEs",
    volume: "Até 500 GB de Dados",
    colabs: "Até 50 Colaboradores",
    desc: "Planos desenhados para pequenas empresas e startups que precisam de conformidade LGPD ágil e baixo custo.",
  },
  medio: {
    label: "Médio Porte",
    sublabel: "Empresas em Expansão",
    volume: "500 GB a 5 TB de Dados",
    colabs: "51 a 250 Colaboradores",
    desc: "Governança corporativa completa, varredura 24/7 e auditoria avançada de inteligência artificial.",
  },
  grande: {
    label: "Grande Porte / Enterprise",
    sublabel: "Grandes Corporações",
    volume: "Mais de 5 TB de Dados (Big Data)",
    colabs: "250+ Colaboradores",
    desc: "Capacidade ilimitada, deploy soberano (on-premises / nuvem privada), DPO dedicado e sala de crise prioritária.",
  },
};

const pricingPlansByTier: Record<CompanyTier, Record<BillingPeriod, PlanDefinition[]>> = {
  pequeno: {
    monthly: [
      {
        name: "Starter PME",
        price: "R$ 890",
        period: "/mês",
        dataLimit: "Até 250 GB",
        sourcesLimit: "2 fontes",
        desc: "Ideal para micro e pequenas empresas no início da adequação à LGPD.",
        features: [
          "Até 2 fontes de dados conectadas (até 250 GB)",
          "Varredura LGPD periódica automatizada",
          "1 usuário encarregado / administrador",
          "Relatórios básicos em PDF",
          "Suporte via e-mail em até 24h",
        ],
        cta: "Iniciar Starter PME",
        popular: false,
      },
      {
        name: "Professional PME",
        price: "R$ 1.890",
        period: "/mês",
        dataLimit: "Até 500 GB",
        sourcesLimit: "5 fontes",
        desc: "Para PMEs com múltiplos sistemas e necessidade de governança contínua.",
        features: [
          "Até 5 fontes de dados (até 500 GB)",
          "Monitoramento contínuo em tempo real",
          "Auditoria de IA e detecção de viés",
          "4 usuários com perfis distintos",
          "Gestão de incidentes e alertas em tempo real",
          "Suporte prioritário via chat",
        ],
        cta: "Começar Professional PME",
        popular: true,
        badge: "Recomendado para PME",
      },
      {
        name: "VIP PME Concierge",
        price: "R$ 3.490",
        period: "/mês",
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        isVip: true,
        badge: "VIP PME",
        desc: "Assessoria executiva de DPO sênior sob demanda para pequenas empresas.",
        features: [
          "Até 8 fontes de dados (até 1 TB)",
          "10 horas/mês de consultoria de DPO sênior",
          "Emissão de laudos assinados por especialista",
          "Canal direto de suporte no WhatsApp",
          "SLA prioritário de 3 horas",
        ],
        cta: "Contratar VIP PME",
        popular: false,
      },
    ],
    yearly: [
      {
        name: "Starter PME Anual",
        price: "R$ 710",
        period: "/mês",
        dataLimit: "Até 250 GB",
        sourcesLimit: "2 fontes",
        savings: "Economize 20%",
        desc: "Conformidade LGPD para pequenas empresas com desconto anual.",
        features: [
          "Até 2 fontes de dados (até 250 GB)",
          "Varredura LGPD automatizada",
          "1 usuário de equipe",
          "Economia de R$ 2.160 por ano",
        ],
        cta: "Iniciar Starter Anual",
        popular: false,
      },
      {
        name: "Professional PME Anual",
        price: "R$ 1.490",
        period: "/mês",
        dataLimit: "Até 500 GB",
        sourcesLimit: "5 fontes",
        savings: "Economize 21%",
        badge: "Mais Escolhido PME",
        popular: true,
        desc: "Governança completa e auditoria de IA com faturamento anual reduzido.",
        features: [
          "Até 5 fontes de dados (até 500 GB)",
          "Monitoramento contínuo 24/7",
          "Varredura de IA e viés",
          "4 usuários com perfis granulares",
          "Economia de R$ 4.800 por ano",
        ],
        cta: "Começar Professional Anual",
      },
      {
        name: "VIP PME Concierge Anual",
        price: "R$ 2.790",
        period: "/mês",
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        savings: "Economize 20%",
        isVip: true,
        badge: "VIP PME Anual",
        desc: "DPO sob demanda e auditoria completa com tarifa anual vantajosa.",
        features: [
          "Até 8 fontes de dados (até 1 TB)",
          "10 horas/mês de DPO dedicado",
          "Canal de emergência WhatsApp",
          "Economia de R$ 8.400 por ano",
        ],
        cta: "Contratar VIP Anual",
        popular: false,
      },
    ],
    vip: [
      {
        name: "VIP PME Silver",
        price: "R$ 3.490",
        period: "/mês",
        dataLimit: "Até 1 TB",
        sourcesLimit: "8 fontes",
        isVip: true,
        badge: "DPO Sob Demanda",
        desc: "Consultoria mensal com DPO experiente para pequenas empresas.",
        features: [
          "Até 8 fontes conectadas (até 1 TB)",
          "10 horas mensais com DPO dedicado",
          "Adequação de contratos com fornecedores",
          "Canal direto de suporte WhatsApp",
          "SLA prioritário de 3 horas",
        ],
        cta: "Contratar VIP Silver",
        popular: false,
      },
      {
        name: "VIP PME Gold",
        price: "R$ 4.990",
        period: "/mês",
        dataLimit: "Até 2 TB",
        sourcesLimit: "12 fontes",
        isVip: true,
        badge: "Mais Procurado PME",
        popular: true,
        desc: "Proteção completa com DPO ativo, laudos técnicos e auditoria de IA.",
        features: [
          "Até 12 fontes de dados (até 2 TB)",
          "20 horas de DPO sênior por mês",
          "Auditoria contínua de ferramentas de IA",
          "Emissão de RIPD / DPIA formal",
          "SLA reduzido para 2 horas",
        ],
        cta: "Contratar VIP Gold",
      },
      {
        name: "VIP PME Diamond",
        price: "R$ 6.990",
        period: "/mês",
        dataLimit: "Até 3 TB",
        sourcesLimit: "Fontes Ilimitadas",
        isVip: true,
        badge: "Concierge Total PME",
        desc: "DPO dedicado 24/7 com assessoria jurídica e técnica irrestrita para PMEs.",
        features: [
          "Fontes ilimitadas (até 3 TB de dados)",
          "DPO dedicado 24/7 para atendimento a titulares",
          "Acompanhamento direto em notificações da ANPD",
          "Treinamentos ao vivo para colaboradores",
          "SLA de emergência em 1 hora",
        ],
        cta: "Contratar VIP Diamond PME",
        popular: false,
      },
    ],
  },

  medio: {
    monthly: [
      {
        name: "Starter Corporate",
        price: "R$ 1.490",
        period: "/mês",
        dataLimit: "Até 1.5 TB",
        sourcesLimit: "4 fontes",
        desc: "Ideal para empresas médias estruturando seu programa de privacidade.",
        features: [
          "Até 4 fontes de dados conectadas (até 1.5 TB)",
          "Monitoramento diário de conformidade",
          "Varredura LGPD automatizada",
          "3 usuários de equipe (DPO e Admin)",
          "Relatórios básicos em PDF",
          "Suporte por e-mail em até 12h",
        ],
        cta: "Iniciar com Starter Corporate",
        popular: false,
      },
      {
        name: "Professional Corporate",
        price: "R$ 3.890",
        period: "/mês",
        dataLimit: "Até 5 TB",
        sourcesLimit: "12 fontes",
        desc: "Para empresas que utilizam IA e exigem governança contínua.",
        features: [
          "Até 12 fontes de dados e modelos de IA (até 5 TB)",
          "Monitoramento em tempo real 24/7",
          "Módulo de Auditoria de IA e Viés algorítmico",
          "10 usuários com perfis granulares (DPO, Sec, Aud)",
          "Gestão de incidentes e alertas em tempo real",
          "Relatórios regulatórios e executivos completos",
          "Suporte prioritário via chat e e-mail (4h)",
        ],
        cta: "Começar com Professional",
        popular: true,
        badge: "Mais Escolhido Médio Porte",
      },
      {
        name: "Enterprise Mid-Market",
        price: "R$ 6.490",
        period: "/mês",
        dataLimit: "Até 10 TB",
        sourcesLimit: "25 fontes",
        desc: "Para médias empresas com alta volumetria e integrações SIEM.",
        features: [
          "Até 25 fontes de dados e modelos de IA (até 10 TB)",
          "Integração SIEM / SOC via Webhooks e API REST",
          "Varredura contínua de bancos e nuvem",
          "20 usuários com perfis avançados",
          "Treinamentos e consultoria de adequação inclusos",
          "SLA de atendimento em até 2 horas",
        ],
        cta: "Contratar Enterprise Mid",
        popular: false,
      },
    ],
    yearly: [
      {
        name: "Starter Corporate Anual",
        price: "R$ 1.190",
        period: "/mês",
        dataLimit: "Até 1.5 TB",
        sourcesLimit: "4 fontes",
        desc: "Governança corporativa com 20% de economia anual.",
        features: [
          "Até 4 fontes de dados (até 1.5 TB)",
          "Monitoramento diário de conformidade",
          "3 usuários de equipe",
          "Economia de R$ 3.600 por ano",
        ],
        cta: "Iniciar com Starter Anual",
        popular: false,
        savings: "Economize 20%",
      },
      {
        name: "Professional Corporate Anual",
        price: "R$ 3.110",
        period: "/mês",
        dataLimit: "Até 5 TB",
        sourcesLimit: "12 fontes",
        desc: "Governança contínua de IA e LGPD com grande economia anual.",
        features: [
          "Até 12 fontes de dados e modelos de IA (até 5 TB)",
          "Monitoramento em tempo real 24/7",
          "Módulo de Auditoria de IA e Viés algorítmico",
          "10 usuários com perfis granulares",
          "Economia de R$ 9.360 por ano",
        ],
        cta: "Começar com Professional Anual",
        popular: true,
        savings: "Economize 20%",
        badge: "Mais Escolhido Médio Porte",
      },
      {
        name: "Enterprise Mid-Market Anual",
        price: "R$ 5.190",
        period: "/mês",
        dataLimit: "Até 10 TB",
        sourcesLimit: "25 fontes",
        desc: "Integração SIEM e suporte ágil com tarifa anual exclusiva.",
        features: [
          "Até 25 fontes de dados (até 10 TB)",
          "Integração SIEM / SOC e Webhooks",
          "20 usuários corporativos",
          "Economia de R$ 15.600 por ano",
        ],
        cta: "Contratar Mid-Market Anual",
        popular: false,
        savings: "Economize 20%",
      },
    ],
    vip: [
      {
        name: "VIP Executive",
        price: "R$ 5.990",
        period: "/mês",
        dataLimit: "Até 8 TB",
        sourcesLimit: "16 fontes",
        desc: "Assessoria premium com 20h de DPO sênior e auditoria contínua de IA.",
        features: [
          "Até 16 fontes de dados (até 8 TB de dados)",
          "DPO sênior sob demanda (20h/mês de consultoria estratégica)",
          "Auditoria mensal aprofundada de algoritmos e modelos de IA",
          "SLA de suporte prioritário em até 2 horas",
          "Canal de emergência direto via WhatsApp corporativo",
          "Emissão de laudos de conformidade assinados por especialista",
        ],
        cta: "Contratar VIP Executive",
        popular: false,
        isVip: true,
        badge: "VIP Executivo",
      },
      {
        name: "VIP Diamond",
        price: "R$ 9.990",
        period: "/mês",
        dataLimit: "Até 15 TB",
        sourcesLimit: "Fontes Ilimitadas",
        desc: "O pacote supremo com DPO dedicado 24/7, infraestrutura isolada e concierge.",
        features: [
          "Fontes de dados e modelos de IA ilimitados (até 15 TB)",
          "DPO dedicado 24/7 com canal direto e exclusivo",
          "Auditoria contínua em tempo real de LLMs proprietários",
          "Sala de crise prioritária para incidentes com a ANPD",
          "SLA de atendimento de emergência em até 1 hora",
          "Deploy em infraestrutura dedicada com isolamento físico",
          "Consultoria executiva quinzenal com o board executivo",
        ],
        cta: "Contratar VIP Diamond",
        popular: true,
        isVip: true,
        badge: "Mais Exclusivo",
      },
      {
        name: "VIP Enterprise Black",
        price: "Sob Medida",
        period: "",
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        desc: "Squad dedicada multidisciplinar com cobertura jurídica e pentests contínuos.",
        features: [
          "Squad dedicada (DPO, Advogado LGPD, Especialista Sec, Cientista IA)",
          "Pentests e testes de invasão contínuos em ambientes de IA",
          "Adequação internacional (LGPD, GDPR, CCPA, AI Act Europeu)",
          "Apoio presencial em auditorias regulatórias externas",
          "Seguro cibernético assistido e homologado",
        ],
        cta: "Falar com Consultor VIP",
        popular: false,
        isVip: true,
        badge: "Personalizado",
      },
    ],
  },

  grande: {
    monthly: [
      {
        name: "Enterprise Scale",
        price: "R$ 7.900",
        period: "/mês",
        dataLimit: "Até 20 TB",
        sourcesLimit: "50 fontes",
        desc: "Para corporações com múltiplos data lakes, nuvens híbridas e IA.",
        features: [
          "Até 50 fontes conectadas (até 20 TB de dados)",
          "Monitoramento multi-cloud contínuo (AWS, Azure, GCP)",
          "30 usuários corporativos com SSO / SAML integrado",
          "Auditoria contínua de viés e privacidade em pipelines de IA",
          "SLA corporativo garantido de 2 horas",
        ],
        cta: "Contratar Enterprise Scale",
        popular: false,
      },
      {
        name: "Enterprise Sovereign",
        price: "R$ 14.900",
        period: "/mês",
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        desc: "Solução soberana com deploy em nuvem privada ou on-premises para dados sensíveis.",
        features: [
          "Fontes de dados e modelos de IA ilimitados (Volume Ilimitado)",
          "Deploy dedicado em Nuvem Privada (VPC) ou On-Premises",
          "Isolamento físico e criptografia com HSM dedicado",
          "Auditoria customizada de LLMs proprietários",
          "Usuários corporativos ilimitados",
          "Integração bidirecional SIEM / SOC (Splunk, Sentinel)",
          "SLA de emergência em até 1 hora",
        ],
        cta: "Contratar Enterprise Sovereign",
        popular: true,
        badge: "Recomendado para Enterprise",
      },
      {
        name: "Enterprise Conglomerate",
        price: "Sob Consulta",
        period: "",
        dataLimit: "Multi-CNPJ Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        desc: "Para holdings, bancos e grupos econômicos com múltiplas subsidiárias.",
        features: [
          "Governança unificada multi-tenancy para múltiplas empresas",
          "Gestão centralizada de conformidade por CNPJ/subsidiária",
          "Adequação regulatória para BACEN, CVM, ANS e ANPD",
          "DPO e equipe técnica dedicados in-company",
          "Consultoria executiva e comitê de privacidade",
        ],
        cta: "Falar com Consultor Corporativo",
        popular: false,
      },
    ],
    yearly: [
      {
        name: "Enterprise Scale Anual",
        price: "R$ 6.320",
        period: "/mês",
        dataLimit: "Até 20 TB",
        sourcesLimit: "50 fontes",
        savings: "Economize 20%",
        desc: "Capacidade de grande porte com expressiva redução no contrato anual.",
        features: [
          "Até 50 fontes de dados (até 20 TB)",
          "Monitoramento multi-cloud e SSO integrado",
          "Economia de R$ 18.960 por ano",
        ],
        cta: "Iniciar Scale Anual",
        popular: false,
      },
      {
        name: "Enterprise Sovereign Anual",
        price: "R$ 11.900",
        period: "/mês",
        dataLimit: "Volume Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        savings: "Economize 20%",
        badge: "Melhor Opção Enterprise",
        popular: true,
        desc: "Deploy soberano e fontes ilimitadas com economia anual recorde.",
        features: [
          "Fontes e dados ilimitados (Nuvem Privada / On-Prem)",
          "Auditoria de LLMs proprietários e usuários ilimitados",
          "Integração completa SIEM e SLA de 1h",
          "Economia de R$ 36.000 por ano",
        ],
        cta: "Contratar Sovereign Anual",
      },
      {
        name: "Enterprise Conglomerate Anual",
        price: "Sob Consulta",
        period: "",
        dataLimit: "Multi-CNPJ Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        savings: "Condições Plurianuais",
        desc: "Contrato corporativo plurianual com tarifas exclusivas para holdings.",
        features: [
          "Governança multi-empresas e multi-CNPJ",
          "Deploy customizado com SLA de 30 minutos",
          "Equipe de suporte dedicada 24/7",
        ],
        cta: "Falar com Consultor Corporativo",
        popular: false,
      },
    ],
    vip: [
      {
        name: "VIP Titanium Enterprise",
        price: "R$ 12.900",
        period: "/mês",
        dataLimit: "Até 30 TB",
        sourcesLimit: "Fontes Ilimitadas",
        isVip: true,
        badge: "DPO Full-Time",
        desc: "DPO dedicado em tempo integral para conduzir privacidade e IA corporativa.",
        features: [
          "Fontes ilimitadas (até 30 TB)",
          "DPO executivo dedicado full-time para sua organização",
          "Auditoria contínua de clusters e agentes de IA",
          "Elaboração e defesa de laudos técnicos perante a ANPD",
          "Canal direto de emergência via WhatsApp executivo",
          "SLA prioritário de 1 hora",
        ],
        cta: "Contratar VIP Titanium",
        popular: false,
      },
      {
        name: "VIP Sovereign Dedicated",
        price: "R$ 19.900",
        period: "/mês",
        dataLimit: "Big Data Ilimitado",
        sourcesLimit: "Fontes Ilimitadas",
        isVip: true,
        badge: "Mais Exclusivo Enterprise",
        popular: true,
        desc: "A mais alta patente de segurança, soberania de dados, governança de IA e concierge executivo.",
        features: [
          "Volume ilimitado em infraestrutura física dedicada",
          "Sala de crise permanente com plantão de incidentes 24/7",
          "Comitê executivo quinzenal com conselho de administração",
          "Auditoria ética e técnica de modelos de IA de última geração",
          "SLA de emergência crítica em até 30 minutos",
        ],
        cta: "Contratar VIP Sovereign",
      },
      {
        name: "VIP Global Black",
        price: "Personalizado",
        period: "",
        dataLimit: "Escala Global",
        sourcesLimit: "Fontes Ilimitadas",
        isVip: true,
        badge: "Holding & Multi-Regulação",
        desc: "Operação internacional com adequação LGPD, GDPR, CCPA e AI Act com squad dedicada.",
        features: [
          "Squad multidisciplinar presencial e remota dedicada",
          "Pentests e testes de intrusão contínuos em pipelines de IA",
          "Adequação global multi-jurisdição (Brasil, EUA, Europa)",
          "Seguro cibernético assistido e garantido em apólice",
          "Gestão de crise executiva de imagem e reputação",
        ],
        cta: "Agendar Reunião VIP Global",
        popular: false,
      },
    ],
  },
};

const getComparisonMatrixByTier = (tier: CompanyTier) => [
  {
    feature: "Volume Máximo de Dados",
    starter: tier === "pequeno" ? "250 GB" : tier === "medio" ? "1.5 TB" : "20 TB",
    pro: tier === "pequeno" ? "500 GB" : tier === "medio" ? "5 TB" : "Volume Ilimitado",
    vip: tier === "pequeno" ? "1 TB a 3 TB" : tier === "medio" ? "15 TB" : "Big Data Soberano",
  },
  {
    feature: "Fontes de Dados Conectadas",
    starter: tier === "pequeno" ? "2 fontes" : tier === "medio" ? "4 fontes" : "50 fontes",
    pro: tier === "pequeno" ? "5 fontes" : tier === "medio" ? "12 fontes" : "Ilimitadas",
    vip: "Ilimitadas + Clusters IA",
  },
  {
    feature: "Auditoria de IA e Viés",
    starter: tier === "pequeno" ? "Não incluso" : "Semanal",
    pro: "Tempo Real 24/7",
    vip: "Modelos Proprietários & LLMs",
  },
  {
    feature: "Encarregado DPO Dedicado",
    starter: "Não",
    pro: tier === "pequeno" ? "Suporte básico" : "Suporte prioritário",
    vip: tier === "pequeno" ? "10h a 20h/mês" : "DPO Dedicado 24/7 WhatsApp",
  },
  {
    feature: "SLA de Suporte",
    starter: "24 horas",
    pro: tier === "pequeno" ? "6 horas" : tier === "medio" ? "4 horas" : "1 hora",
    vip: tier === "pequeno" ? "2 horas" : tier === "medio" ? "1 hora" : "30 minutos",
  },
  {
    feature: "Deploy Privado / On-Prem",
    starter: "Não",
    pro: "Não",
    vip: "Sim + Isolamento Físico",
  },
];

const toolSuggestions = {
  encryption: [
    {
      name: "AWS KMS",
      description: "Serviço de gerenciamento de chaves da AWS para criptografia de dados em repouso e em trânsito",
      category: "Criptografia",
      icon: Lock,
      link: "https://aws.amazon.com/kms/",
    },
    {
      name: "Azure Key Vault",
      description: "Gerenciamento seguro de chaves e segredos para aplicativos na nuvem Microsoft Azure",
      category: "Criptografia",
      icon: Lock,
      link: "https://azure.microsoft.com/pt-br/services/key-vault/",
    },
    {
      name: "HashiCorp Vault",
      description: "Sistema de gerenciamento de segredos e criptografia para proteger dados sensíveis",
      category: "Criptografia",
      icon: Lock,
      link: "https://www.hashicorp.com/products/vault",
    },
  ],
  monitoring: [
    {
      name: "Splunk",
      description: "Plataforma de monitoramento e análise de logs para detecção de incidentes de segurança",
      category: "Monitoramento",
      icon: Activity,
      link: "https://www.splunk.com/",
    },
    {
      name: "Datadog",
      description: "Monitoramento de infraestrutura e aplicação com alertas em tempo real",
      category: "Monitoramento",
      icon: Activity,
      link: "https://www.datadoghq.com/",
    },
    {
      name: "Grafana + Prometheus",
      description: "Solução open-source para monitoramento de métricas e alertas",
      category: "Monitoramento",
      icon: Activity,
      link: "https://grafana.com/",
    },
  ],
  access: [
    {
      name: "Okta",
      description: "Gestão de identidade e acesso com SSO e MFA para toda a organização",
      category: "Controle de Acesso",
      icon: ShieldCheck,
      link: "https://www.okta.com/",
    },
    {
      name: "Auth0",
      description: "Plataforma de autenticação universal e autorização para aplicativos",
      category: "Controle de Acesso",
      icon: ShieldCheck,
      link: "https://auth0.com/",
    },
    {
      name: "Azure AD",
      description: "Serviço de diretório na nuvem para gerenciamento de identidades e acessos",
      category: "Controle de Acesso",
      icon: ShieldCheck,
      link: "https://azure.microsoft.com/pt-br/services/active-directory/",
    },
  ],
  backup: [
    {
      name: "Veeam",
      description: "Solução de backup e recuperação de desastres para ambientes físicos e virtuais",
      category: "Backup e Recuperação",
      icon: Database,
      link: "https://www.veeam.com/",
    },
    {
      name: "AWS Backup",
      description: "Serviço de backup centralizado para recursos na AWS",
      category: "Backup e Recuperação",
      icon: Database,
      link: "https://aws.amazon.com/backup/",
    },
    {
      name: "Rubrik",
      description: "Plataforma de gerenciamento de dados com backup instantâneo e recuperação",
      category: "Backup e Recuperação",
      icon: Database,
      link: "https://www.rubrik.com/",
    },
  ],
};

const faqs = [
  {
    question: "O que é o PRISMA ONE?",
    answer:
      "O PRISMA ONE é uma plataforma SaaS B2B de privacidade, segurança da informação, conformidade com a LGPD e governança/auditoria de Inteligência Artificial para empresas de todos os portes.",
  },
  {
    question: "Como os planos mudam dependendo do porte e volume de dados da empresa?",
    answer:
      "A plataforma oferece planos ajustados para três faixas: Pequeno Porte/PME (até 500 GB), Médio Porte (500 GB a 5 TB) e Grande Porte/Enterprise (+5 TB). Os limites de fontes de dados conectadas, capacidades de armazenamento, SLAs de atendimento e modalidades de DPO são calculados de acordo com a escala da sua empresa.",
  },
  {
    question: "Como o PRISMA ONE audita modelos de IA?",
    answer:
      "Avaliamos fluxos de dados consumidos no treinamento e inferência, detectando a presença de dados pessoais não autorizados, risco de vazamento via prompts e discrepâncias estatísticas que caracterizam viés algorítmico.",
  },
  {
    question: "Os dados da minha empresa estão seguros no PRISMA ONE?",
    answer:
      "Sim. A arquitetura do PRISMA ONE emprega criptografia em repouso e em trânsito, isolamento rígido de multi-tenancy via Row Level Security (RLS) e não compartilha dados de clientes com terceiros.",
  },
  {
    question: "Como funcionam os Planos VIP com DPO Dedicado?",
    answer:
      "Os planos VIP oferecem atendimento concierge exclusivo, canal direto via WhatsApp/Slack corporativo com tempo de resposta em até 1h, e apoio completo de um DPO sênior para auditorias da ANPD e governança de IA.",
  },
];

type TabId = "inicio" | "problema" | "modulos" | "ferramentas" | "como-funciona" | "planos" | "faq";

const navTabs: { id: TabId; label: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "problema", label: "O Problema" },
  { id: "modulos", label: "Módulos" },
  { id: "ferramentas", label: "Ferramentas" },
  { id: "como-funciona", label: "Como Funciona" },
  { id: "planos", label: "Planos" },
  { id: "faq", label: "Dúvidas" },
];

function Landing() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [companyTier, setCompanyTier] = useState<CompanyTier>("medio");
  const [billingPeriod, setBillingPeriod] = useState<BillingPeriod>("monthly");
  const [toolCategory, setToolCategory] = useState<"encryption" | "monitoring" | "access" | "backup">("encryption");
  const [activeTab, setActiveTab] = useState<TabId>("inicio");

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  };

  const currentTierData = tierMeta[companyTier];
  const activePlans = pricingPlansByTier[companyTier][billingPeriod];
  const dynamicComparison = getComparisonMatrixByTier(companyTier);

  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Header / Navbar */}
      <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => handleTabChange("inicio")}
            className="flex items-center gap-3 text-left focus:outline-hidden"
          >
            <div
              className="flex size-10 items-center justify-center rounded-xl shadow-md"
              style={{
                backgroundImage: "var(--gradient-primary)",
                boxShadow: "var(--shadow-glow)",
              }}
            >
              <BarChart3 className="size-5 text-primary-foreground" />
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">PRISMA ONE</span>
          </button>

          {/* Desktop Navigation Tabs */}
          <nav aria-label="Abas da Plataforma" className="hidden md:flex md:items-center md:gap-1.5">
            {navTabs.map((tab) => {
              const isActive = activeTab === tab.id;
              const isPlanTab = tab.id === "planos";
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all ${
                    isActive
                      ? isPlanTab
                        ? "bg-primary text-primary-foreground font-semibold shadow-xs ring-1 ring-primary/30"
                        : "bg-primary/10 text-primary font-semibold shadow-xs"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  {tab.label}
                  {isPlanTab && (
                    <span className="ml-1.5 rounded-full bg-warning/20 text-warning text-[10px] px-1.5 py-0.2 font-bold">
                      Sob Medida
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="hidden md:flex md:items-center md:gap-3">
            <Button asChild variant="ghost" size="sm">
              <Link to="/auth">Entrar</Link>
            </Button>
            <Button asChild size="sm" className="font-semibold shadow-xs">
              <Link to="/auth">Começar agora</Link>
            </Button>
          </div>

          {/* Mobile menu trigger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden grid size-10 place-items-center rounded-lg border border-border text-foreground"
            aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
          >
            {mobileMenuOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Mobile menu dropdown */}
        {mobileMenuOpen && (
          <div className="border-t border-border bg-background px-4 py-4 md:hidden space-y-3">
            <div className="flex flex-col gap-1.5">
              {navTabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center justify-between text-left text-sm font-medium rounded-lg px-3 py-2 transition-colors ${
                      isActive
                        ? "bg-primary text-primary-foreground font-semibold"
                        : "text-muted-foreground hover:text-foreground hover:bg-secondary/50"
                    }`}
                  >
                    <span>{tab.label}</span>
                    {tab.id === "planos" && (
                      <span className="rounded-full bg-warning/20 text-warning text-[10px] px-2 py-0.5 font-bold">
                        Por Porte & Volume
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="pt-3 border-t border-border flex flex-col gap-2">
              <Button asChild variant="outline" className="w-full">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  Entrar
                </Link>
              </Button>
              <Button asChild className="w-full font-semibold">
                <Link to="/auth" onClick={() => setMobileMenuOpen(false)}>
                  Começar agora
                </Link>
              </Button>
            </div>
          </div>
        )}
      </header>

      {/* Main Content Rendered by Active Tab */}
      <main className="min-h-[75vh]">
        {/* ABA: INÍCIO */}
        {activeTab === "inicio" && (
          <div className="space-y-16 py-12">
            <section className="relative overflow-hidden px-4 sm:px-6 lg:px-8 grid-bg">
              <div className="mx-auto max-w-7xl grid gap-14 lg:grid-cols-12 lg:gap-8 items-center">
                <div className="lg:col-span-7 text-left space-y-7">
                  <div className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
                    <ShieldCheck className="size-3.5" />
                    SaaS Corporativo · LGPD · Governança de IA
                  </div>

                  <div className="space-y-4">
                    <h1 className="text-5xl font-extrabold tracking-tight sm:text-6xl lg:text-7xl text-foreground leading-[1.05]">
                      PRISMA ONE
                    </h1>
                    <p className="text-2xl font-semibold text-gradient sm:text-3xl">
                      Privacidade inteligente para um futuro seguro.
                    </p>
                  </div>

                  <p className="text-lg text-muted-foreground max-w-2xl leading-relaxed">
                    Monitore dados, reduza riscos, comprove conformidade com a LGPD e tenha controle
                    sobre o uso de <strong>Inteligência Artificial</strong> em toda a sua empresa.
                  </p>

                  <div className="flex flex-col sm:flex-row gap-4 pt-2">
                    <Button asChild size="lg" className="h-13 px-8 font-bold gap-2 shadow-md text-base">
                      <Link to="/auth">
                        Começar agora
                        <ArrowRight className="size-5" />
                      </Link>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="lg"
                      className="h-13 px-8 text-base font-semibold"
                      onClick={() => handleTabChange("planos")}
                    >
                      Ver Planos por Porte
                    </Button>
                  </div>

                  <div className="pt-2 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> Multi-tenancy isolado
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> Alinhado à ANPD
                    </span>
                    <span className="flex items-center gap-1.5">
                      <CheckCircle2 className="size-4 text-success" /> Planos sob medida para seu porte
                    </span>
                  </div>
                </div>

                {/* Dashboard Preview Card */}
                <div className="lg:col-span-5">
                  <div className="surface-card rounded-2xl border border-border/80 p-6 shadow-2xl space-y-5">
                    <div className="flex items-center justify-between border-b border-border/60 pb-3">
                      <div className="flex items-center gap-2">
                        <div className="size-3 rounded-full bg-destructive" />
                        <div className="size-3 rounded-full bg-warning" />
                        <div className="size-3 rounded-full bg-success" />
                      </div>
                      <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                        PRISMA ONE · Painel Corporativo
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      {[
                        { label: "Score LGPD", value: "98%", sub: "24 de 26 controles", tone: "text-success" },
                        { label: "Riscos Críticos", value: "0", sub: "Sob monitoramento", tone: "text-foreground" },
                        { label: "Dados Monitorados", value: "2.45 TB", sub: "24h contínuas", tone: "text-foreground" },
                        { label: "Modelos de IA", value: "12", sub: "100% auditados", tone: "text-primary" },
                      ].map((kpi) => (
                        <div key={kpi.label} className="rounded-xl border border-border bg-secondary/30 p-3.5">
                          <p className="text-[11px] text-muted-foreground">{kpi.label}</p>
                          <p className={`text-2xl font-bold mt-1 ${kpi.tone}`}>{kpi.value}</p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">{kpi.sub}</p>
                        </div>
                      ))}
                    </div>

                    <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">Prioridades de Hoje</span>
                        <span className="text-[10px] text-muted-foreground">31/08/2026</span>
                      </div>
                      <div className="space-y-1.5 text-xs">
                        {[
                          { label: "3 riscos críticos identificados", tone: "text-destructive" },
                          { label: "4 evidências de conformidade pendentes", tone: "text-warning" },
                          { label: "2 avaliações de IA aguardando revisão", tone: "text-primary" },
                        ].map((item) => (
                          <div key={item.label} className="flex items-center gap-2 rounded-lg bg-secondary/60 p-2">
                            <Bell className="size-3 shrink-0 text-muted-foreground" />
                            <span className={`truncate font-medium ${item.tone}`}>{item.label}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* ABA: O PROBLEMA */}
        {activeTab === "problema" && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-3 mb-14">
              <h2 className="text-xs font-bold uppercase tracking-widest text-destructive">
                Os Desafios Reais das Empresas
              </h2>
              <p className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Sem visibilidade, não há proteção. Sem evidências, não há conformidade.
              </p>
              <p className="text-base text-muted-foreground">
                Esses são os problemas que levam empresas a multas milionárias da ANPD e graves crises de reputação.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {problems.map((p) => (
                <div
                  key={p.title}
                  className="surface-card rounded-2xl border border-border/80 p-6 space-y-3 text-left hover:border-destructive/40 transition-colors"
                >
                  <div className="flex size-11 items-center justify-center rounded-xl bg-destructive/10 text-destructive">
                    <p.icon className="size-5" />
                  </div>
                  <h3 className="text-sm font-bold text-foreground">{p.title}</h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 rounded-2xl border border-destructive/30 bg-destructive/5 p-6 text-left flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h4 className="font-bold text-foreground text-base">
                  Evite multas de até 2% do faturamento ou R$ 50 milhões
                </h4>
                <p className="text-xs text-muted-foreground mt-1">
                  O PRISMA ONE automatiza a governança de dados e auditoria de IA para blindar sua operação.
                </p>
              </div>
              <Button onClick={() => handleTabChange("planos")} className="shrink-0 font-semibold shadow-xs">
                Ver Planos Disponíveis
              </Button>
            </div>
          </section>
        )}

        {/* ABA: MÓDULOS */}
        {activeTab === "modulos" && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
                Módulos da Plataforma
              </h2>
              <p className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Tudo o que sua organização precisa em um só lugar
              </p>
              <p className="text-base text-muted-foreground">
                Três grandes pilares que cobrem desde o inventário de dados até a governança ética de IA.
              </p>
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
              {modules.map((mod) => (
                <div
                  key={mod.category}
                  className="surface-card rounded-2xl border border-border/80 p-7 space-y-5 text-left hover:border-primary/40 transition-all hover:shadow-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={`flex size-12 items-center justify-center rounded-xl ${mod.bg} ${mod.color}`}>
                      <mod.icon className="size-6" />
                    </div>
                    <h3 className={`text-lg font-bold ${mod.color}`}>{mod.category}</h3>
                  </div>
                  <ul className="space-y-2.5">
                    {mod.items.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                        <Check className={`size-4 shrink-0 ${mod.color}`} />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            {/* LGPD & IA Highlights */}
            <div className="surface-card rounded-3xl border border-border/80 p-8 sm:p-12 shadow-xl grid gap-8 lg:grid-cols-2 items-center">
              <div className="space-y-5 text-left">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-success/15 px-2.5 py-1 text-xs font-bold text-success">
                  <CheckCircle2 className="size-3.5" /> 100% Adequado à Legislação Brasileira
                </span>
                <h3 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                  Conformidade LGPD & Governança Ética de Inteligência Artificial
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  A regulação de privacidade e o Marco Legal da IA exigem comprovação técnica de que
                  os dados de clientes e colaboradores são manipulados de forma legal, segura e não
                  discriminatória.
                </p>
                <ul className="space-y-2.5 text-sm">
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-success" />
                    <span>Mapeamento automático de bases legais (Art. 7º e 11 da LGPD)</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-success" />
                    <span>Testes de acurácia e equidade para detecção de viés algorítmico</span>
                  </li>
                  <li className="flex items-center gap-2.5">
                    <Check className="size-4 text-success" />
                    <span>Relatórios de Impacto à Proteção de Dados (RIPD/DPIA) pré-configurados</span>
                  </li>
                </ul>
                <Button onClick={() => handleTabChange("planos")} className="mt-2 font-semibold">
                  Escolher um Plano para seu Porte
                </Button>
              </div>

              <div className="rounded-2xl border border-border bg-secondary/40 p-6 space-y-4 text-left">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-foreground">
                  Indicadores de Governança
                </h4>
                <div className="space-y-3 text-xs">
                  {[
                    { label: "Mapeamento de Dados Pessoais", value: "100% Concluído", tone: "text-success" },
                    { label: "Base Legal Documentada", value: "96% Validada", tone: "text-success" },
                    { label: "Auditoria de Viés em Modelos de IA", value: "Conforme", tone: "text-primary" },
                    { label: "Plano de Resposta a Incidentes", value: "Vigente", tone: "text-warning" },
                  ].map((ind) => (
                    <div key={ind.label} className="rounded-xl border border-border bg-card p-3 flex justify-between items-center">
                      <span>{ind.label}</span>
                      <span className={`font-bold ${ind.tone}`}>{ind.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* ABA: FERRAMENTAS */}
        {activeTab === "ferramentas" && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
            <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
              <h2 className="text-xs font-bold uppercase tracking-widest text-warning">
                Ferramentas Recomendadas
              </h2>
              <p className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Proteja seus dados com as melhores ferramentas do mercado
              </p>
              <p className="text-base text-muted-foreground">
                Se sua empresa está com risco de exposição de dados, estas ferramentas integradas auxiliam na mitigação contínua.
              </p>
            </div>

            {/* Tool Category Toggle */}
            <div className="flex justify-center mb-10">
              <div className="inline-flex rounded-lg border border-border/80 bg-secondary/30 p-1">
                {(
                  [
                    { id: "encryption", label: "Criptografia" },
                    { id: "monitoring", label: "Monitoramento" },
                    { id: "access", label: "Controle de Acesso" },
                    { id: "backup", label: "Backup" },
                  ] as const
                ).map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setToolCategory(cat.id)}
                    className={`px-4 py-2 text-sm font-medium rounded-md transition-all ${
                      toolCategory === cat.id
                        ? "bg-primary text-primary-foreground shadow-sm"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {toolSuggestions[toolCategory].map((tool) => (
                <div
                  key={tool.name}
                  className="surface-card rounded-2xl border border-border/80 p-6 transition-all hover:border-primary/50 hover:shadow-lg space-y-4 text-left"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <tool.icon className="size-5" />
                    </div>
                    <span className="text-[10px] font-semibold text-muted-foreground uppercase tracking-wider">
                      {tool.category}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-base font-semibold text-foreground">{tool.name}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{tool.description}</p>
                  </div>
                  <a
                    href={tool.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary/80 transition-colors"
                  >
                    Saiba mais
                    <ChevronRight className="size-4" />
                  </a>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* ABA: COMO FUNCIONA */}
        {activeTab === "como-funciona" && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-16">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
                Metodologia & Arquitetura
              </h2>
              <p className="text-3xl font-bold tracking-tight sm:text-4xl text-foreground">
                Como o PRISMA ONE protege sua operação
              </p>
              <p className="text-base text-muted-foreground">
                Fluxo contínuo de 3 etapas para eliminar vulnerabilidades de dados e riscos de IA.
              </p>
            </div>

            <div className="grid gap-8 md:grid-cols-3">
              {howItWorks.map((step) => (
                <div
                  key={step.step}
                  className="surface-card rounded-2xl border border-border p-6 relative text-left space-y-3"
                >
                  <span className="text-3xl font-extrabold text-primary/40 font-mono">
                    {step.step}
                  </span>
                  <h3 className="text-lg font-semibold text-foreground">{step.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
                </div>
              ))}
            </div>

            {/* Features Grid */}
            <div className="pt-8">
              <div className="text-center max-w-3xl mx-auto space-y-2 mb-10">
                <h3 className="text-2xl font-bold text-foreground">Arquitetura Corporativa Robusta</h3>
                <p className="text-sm text-muted-foreground">
                  Desenhado para DPOs, engenheiros de segurança da informação e gestores de tecnologia.
                </p>
              </div>

              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {features.map((item) => (
                  <div
                    key={item.title}
                    className="surface-card rounded-2xl border border-border/80 p-6 transition-all hover:border-primary/50 hover:shadow-lg space-y-3 text-left"
                  >
                    <div className="flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      <item.icon className="size-5" />
                    </div>
                    <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="text-center pt-4">
              <Button onClick={() => handleTabChange("planos")} size="lg" className="font-semibold shadow-md">
                Ver Planos para Contratar
              </Button>
            </div>
          </section>
        )}

        {/* ABA: PLANOS (POR PORTE, VOLUME DE DADOS E PERÍODO) */}
        {activeTab === "planos" && (
          <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 space-y-10">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <div className="inline-flex items-center gap-1.5 rounded-full border border-primary/30 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
                <Crown className="size-3.5 text-warning" />
                Planos Personalizados por Porte e Volume de Dados
              </div>
              <h2 className="text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl text-foreground">
                Planos Sob Medida Para Sua Empresa
              </h2>
              <p className="text-base text-muted-foreground">
                Selecione o porte da sua organização e o volume de dados para visualizar planos otimizados para sua escala.
              </p>
            </div>

            {/* SELETOR 1: PORTE DA EMPRESA & VOLUME DE DADOS */}
            <div className="rounded-2xl border border-border/80 bg-secondary/20 p-6 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-border/60 pb-3 text-left">
                <div>
                  <h3 className="text-sm font-bold text-foreground flex items-center gap-2">
                    <Building2 className="size-4 text-primary" />
                    Qual é o porte e volume de dados da sua empresa?
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Os limites de fontes conectadas, armazenamento e SLAs se ajustam em tempo real.
                  </p>
                </div>
                <span className="text-xs font-semibold text-primary bg-primary/10 rounded-full px-3 py-1">
                  {currentTierData.volume}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {(
                  [
                    {
                      id: "pequeno",
                      title: "Pequeno Porte / PME",
                      colabs: "Até 50 colaboradores",
                      volume: "Até 500 GB de dados",
                      icon: Users,
                    },
                    {
                      id: "medio",
                      title: "Médio Porte",
                      colabs: "51 a 250 colaboradores",
                      volume: "500 GB a 5 TB de dados",
                      icon: Layers,
                    },
                    {
                      id: "grande",
                      title: "Grande Porte / Enterprise",
                      colabs: "Mais de 250 colaboradores",
                      volume: "Mais de 5 TB (Big Data)",
                      icon: HardDrive,
                    },
                  ] as const
                ).map((item) => {
                  const isSelected = companyTier === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCompanyTier(item.id)}
                      className={`p-4 rounded-xl border text-left transition-all relative ${
                        isSelected
                          ? "border-primary bg-primary/10 shadow-sm ring-2 ring-primary/20"
                          : "border-border/80 bg-card hover:border-primary/40 hover:bg-secondary/40"
                      }`}
                    >
                      {isSelected && (
                        <span className="absolute top-2.5 right-2.5 flex size-2 rounded-full bg-primary" />
                      )}
                      <div className="flex items-center gap-2 mb-1">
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
                      <p className="text-[11px] text-muted-foreground">{item.colabs}</p>
                      <p className="text-[10px] font-semibold text-foreground/80 mt-1 flex items-center gap-1">
                        <Database className="size-3 text-primary" />
                        {item.volume}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SELETOR 2: PERÍODO DE COBRANÇA (MENSAL, ANUAL, VIP) */}
            <div className="flex flex-col items-center justify-center space-y-4">
              <div className="inline-flex rounded-xl border border-border/80 bg-secondary/40 p-1.5 shadow-xs">
                <button
                  type="button"
                  onClick={() => setBillingPeriod("monthly")}
                  className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    billingPeriod === "monthly"
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-muted-foreground hover:text-foreground hover:bg-secondary/60"
                  }`}
                >
                  <CreditCard className="size-4" />
                  Planos Mensais
                </button>
                <button
                  type="button"
                  onClick={() => setBillingPeriod("yearly")}
                  className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    billingPeriod === "yearly"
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
                  onClick={() => setBillingPeriod("vip")}
                  className={`flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg transition-all ${
                    billingPeriod === "vip"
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

              {/* Informative Messages per Period & Tier */}
              {billingPeriod === "yearly" && (
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-success/10 border border-success/30 px-3.5 py-1 text-xs font-semibold text-success">
                    <Check className="size-3.5" />
                    Economize 20% ao contratar anualmente com suporte corporativo prioritário.
                  </span>
                </div>
              )}
              {billingPeriod === "vip" && (
                <div className="text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3.5 py-1 text-xs font-semibold text-amber-600 dark:text-amber-300">
                    <Sparkles className="size-3.5 text-amber-500" />
                    Experiência Executiva VIP para {currentTierData.label} com DPO dedicado, canal direto WhatsApp e sala de crise prioritária.
                  </span>
                </div>
              )}
            </div>

            {/* Plan Cards Grid */}
            <div className="grid gap-8 md:grid-cols-3 items-stretch text-left">
              {activePlans.map((plan) => (
                <div
                  key={plan.name}
                  className={`surface-card rounded-2xl border p-7 flex flex-col justify-between relative transition-all ${
                    plan.isVip
                      ? "border-amber-500/60 shadow-xl shadow-amber-500/5 hover:border-amber-500"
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
                      <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{plan.desc}</p>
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

                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-extrabold text-foreground">{plan.price}</span>
                      <span className="text-xs text-muted-foreground font-medium">{plan.period}</span>
                    </div>

                    <hr className="border-border/60" />

                    <ul className="space-y-2.5 text-xs text-muted-foreground">
                      {plan.features.map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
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

                  <div className="pt-8">
                    <Button
                      asChild
                      variant={plan.isVip ? "default" : plan.popular ? "default" : "outline"}
                      className={`w-full font-semibold ${
                        plan.isVip
                          ? "bg-gradient-to-r from-amber-500 to-yellow-500 hover:from-amber-600 hover:to-yellow-600 text-black shadow-md"
                          : ""
                      }`}
                    >
                      <Link to="/auth">{plan.cta}</Link>
                    </Button>
                  </div>
                </div>
              ))}
            </div>

            {/* Comparison Matrix Table */}
            <div className="pt-8">
              <div className="text-center max-w-2xl mx-auto space-y-2 mb-8">
                <h3 className="text-2xl font-bold text-foreground">
                  Comparativo de Recursos para {currentTierData.label}
                </h3>
                <p className="text-xs text-muted-foreground">
                  Limites e capacidades técnicas dimensionados para {currentTierData.volume}.
                </p>
              </div>

              <div className="rounded-2xl border border-border/80 bg-card overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="border-b border-border/80 bg-secondary/40 text-muted-foreground font-semibold uppercase tracking-wider">
                        <th className="py-3.5 px-4">Capacidade / Recurso</th>
                        <th className="py-3.5 px-4 text-center">Starter</th>
                        <th className="py-3.5 px-4 text-center text-primary font-bold">Professional</th>
                        <th className="py-3.5 px-4 text-center text-amber-500 font-bold">VIP Concierge</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border/60">
                      {dynamicComparison.map((row, idx) => (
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
              </div>
            </div>

            {/* Guarantees Box */}
            <div className="rounded-2xl border border-border bg-secondary/30 p-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3">
                <div className="flex size-11 items-center justify-center rounded-xl bg-success/15 text-success shrink-0">
                  <ShieldCheck className="size-6" />
                </div>
                <div>
                  <h4 className="font-bold text-foreground text-sm">Garantia de Adequação por Porte</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Todos os planos contam com período de teste, migração assistida de fontes de dados e cancelamento sem multa.
                  </p>
                </div>
              </div>
              <Button asChild className="shrink-0 font-semibold shadow-xs">
                <Link to="/auth">Cadastrar Empresa Agora</Link>
              </Button>
            </div>
          </section>
        )}

        {/* ABA: DÚVIDAS */}
        {activeTab === "faq" && (
          <section className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8 space-y-12">
            <div className="text-center space-y-3">
              <h2 className="text-xs font-bold uppercase tracking-widest text-primary">
                Dúvidas Frequentes
              </h2>
              <p className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
                Perguntas e Respostas sobre o PRISMA ONE
              </p>
              <p className="text-sm text-muted-foreground">
                Tire suas dúvidas sobre implantação, conformidade LGPD, auditoria de IA e planos por porte.
              </p>
            </div>

            <div className="space-y-3 text-left">
              {faqs.map((faq, index) => (
                <div
                  key={faq.question}
                  className="surface-card rounded-xl border border-border overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="flex w-full items-center justify-between p-5 text-left font-semibold text-sm hover:bg-secondary/40 transition-colors"
                    aria-expanded={openFaq === index}
                  >
                    <span>{faq.question}</span>
                    <ChevronRight
                      className={`size-4 text-muted-foreground transition-transform ${
                        openFaq === index ? "rotate-90" : ""
                      }`}
                    />
                  </button>
                  {openFaq === index && (
                    <div className="p-5 pt-0 text-sm text-muted-foreground leading-relaxed border-t border-border/40">
                      {faq.answer}
                    </div>
                  )}
                </div>
              ))}
            </div>

            <div className="rounded-2xl border border-border/80 bg-secondary/30 p-6 text-center space-y-3">
              <h4 className="font-bold text-foreground text-base">Ainda precisa de ajuda?</h4>
              <p className="text-xs text-muted-foreground max-w-md mx-auto">
                Nossos especialistas em LGPD e Governança de IA estão disponíveis para reuniões técnicas e apresentações sob medida.
              </p>
              <Button asChild variant="outline" className="font-semibold">
                <Link to="/auth">Falar com um Especialista</Link>
              </Button>
            </div>
          </section>
        )}

        {/* CTA BANNER */}
        <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div
            className="rounded-3xl p-10 sm:p-14 text-center text-primary-foreground space-y-6 shadow-2xl relative overflow-hidden"
            style={{ backgroundImage: "var(--gradient-primary)" }}
          >
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Pronto para elevar a privacidade e segurança da sua empresa?
            </h2>
            <p className="max-w-2xl mx-auto text-sm sm:text-base opacity-90">
              Cadastre sua organização no <strong>PRISMA ONE</strong> e tenha visibilidade total de
              riscos, conformidade LGPD e governança de IA em minutos.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button asChild size="lg" variant="secondary" className="h-12 px-8 font-bold shadow-md">
                <Link to="/auth">Começar agora — É gratuito</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-8 font-bold bg-transparent border-white/30 text-white hover:bg-white/10">
                <Link to="/auth">Entrar na plataforma</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-border bg-card/60">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4 text-left">
            <div className="space-y-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="flex size-9 items-center justify-center rounded-xl"
                  style={{ backgroundImage: "var(--gradient-primary)" }}
                >
                  <BarChart3 className="size-4 text-primary-foreground" />
                </div>
                <span className="text-lg font-bold text-foreground">PRISMA ONE</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                Plataforma corporativa de privacidade, conformidade LGPD, monitoramento de riscos e
                auditoria de Inteligência Artificial.
              </p>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">
                Plataforma
              </h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <button
                    type="button"
                    onClick={() => handleTabChange("problema")}
                    className="hover:text-foreground text-left"
                  >
                    O Problema
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleTabChange("modulos")}
                    className="hover:text-foreground text-left"
                  >
                    Módulos
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleTabChange("como-funciona")}
                    className="hover:text-foreground text-left"
                  >
                    Como Funciona
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleTabChange("planos")}
                    className="hover:text-foreground font-semibold text-primary text-left"
                  >
                    Planos por Porte e Dados
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">
                Segurança & Legal
              </h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link to="/politicas" className="hover:text-foreground">
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link to="/politicas" className="hover:text-foreground">
                    Termos de Uso
                  </Link>
                </li>
                <li>
                  <span className="text-muted-foreground/60">Segurança e Criptografia</span>
                </li>
                <li>
                  <span className="text-muted-foreground/60">Relatório de Transparência</span>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground mb-3">
                Acesso Rápido
              </h3>
              <ul className="space-y-2 text-xs text-muted-foreground">
                <li>
                  <Link to="/auth" className="hover:text-foreground font-semibold text-primary">
                    Acessar Painel
                  </Link>
                </li>
                <li>
                  <Link to="/auth" className="hover:text-foreground">
                    Cadastrar Empresa
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-border/60 pt-6 text-center text-xs text-muted-foreground flex flex-col sm:flex-row items-center justify-between gap-3">
            <p>© {new Date().getFullYear()} PRISMA ONE. Todos os direitos reservados.</p>
            <p>Desenvolvido para segurança, privacidade e governança de IA.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
