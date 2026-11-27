import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Building2,
  Save,
  RotateCcw,
  Shield,
  ShieldCheck,
  User,
  Mail,
  Phone,
  Globe,
  MapPin,
  Briefcase,
  FileText,
  Bot,
  CheckCircle2,
  Sparkles,
  Crown,
  ArrowRight,
  Layers,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell, Panel } from "@/components/prisma/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/perfil-empresa")({
  head: () => ({
    meta: [
      { title: "Perfil da Empresa — PRISMA ONE" },
      {
        name: "description",
        content:
          "Gerencie e edite as informações corporativas, dados do DPO e enquadramento LGPD da sua empresa.",
      },
      { property: "og:title", content: "Perfil da Empresa — PRISMA ONE" },
    ],
  }),
  component: PerfilEmpresaPage,
});

export interface CompanyProfile {
  corporateName: string; // Razão Social
  tradeName: string; // Nome Fantasia
  cnpj: string;
  stateRegistration: string;
  industry: string;
  companySize: string;
  employeesCount: string;
  dataVolume: string;
  foundationYear: string;

  // Contato & Endereço
  email: string;
  phone: string;
  website: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  zipCode: string;

  // DPO / Encarregado
  dpoName: string;
  dpoEmail: string;
  dpoPhone: string;
  dpoType: string;
  dpoCertifications: string;

  // Governança & IA
  dataProcessingActivities: string;
  privacyNoticeUrl: string;
  usesAI: boolean;
  aiDescription: string;
}

const defaultProfile: CompanyProfile = {
  corporateName: "TechCorp Soluções Tecnológicas S.A.",
  tradeName: "TechCorp Solutions",
  cnpj: "12.345.678/0001-90",
  stateRegistration: "148.920.311.002",
  industry: "Tecnologia",
  companySize: "Médio Porte",
  employeesCount: "250",
  dataVolume: "2.45 TB",
  foundationYear: "2018",

  email: "contato@techcorp.com.br",
  phone: "(11) 3456-7890",
  website: "https://www.techcorp.com.br",
  address: "Av. Paulista, 1842 - 12º andar",
  neighborhood: "Bela Vista",
  city: "São Paulo",
  state: "SP",
  zipCode: "01310-200",

  dpoName: "Ana Rodrigues",
  dpoEmail: "dpo@techcorp.com.br",
  dpoPhone: "(11) 98765-4321",
  dpoType: "DPO Interno",
  dpoCertifications: "EXIN CDPO, CIPP/E, CIPM",

  dataProcessingActivities:
    "Tratamento de dados cadastrais de clientes corporativos, colaboradores internos e leads para prestação de serviços SaaS e emissão de cobranças.",
  privacyNoticeUrl: "https://www.techcorp.com.br/privacidade",
  usesAI: true,
  aiDescription:
    "Utilização de modelos generativos e preditivos para análise de telemetria de segurança e automação de atendimento ao cliente.",
};

const industries = [
  "Tecnologia e Software",
  "Serviços Financeiros / Fintech",
  "Saúde / Healthtech",
  "Educação / Edtech",
  "Varejo e E-commerce",
  "Indústria e Manufatura",
  "Consultoria e Serviços",
  "Telecomunicações",
  "Outro Setor",
];

const companySizes = [
  "Microempresa (ME)",
  "Empresa de Pequeno Porte (EPP)",
  "Médio Porte",
  "Grande Porte / Enterprise",
];

function PerfilEmpresaPage() {
  const [profile, setProfile] = useState<CompanyProfile>(defaultProfile);
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("prisma_sight_company_profile");
        if (stored) {
          setProfile({ ...defaultProfile, ...JSON.parse(stored) });
        } else {
          const userCompany = localStorage.getItem("userCompany");
          if (userCompany) {
            setProfile((prev) => ({
              ...prev,
              tradeName: userCompany,
              corporateName: `${userCompany} S.A.`,
            }));
          }
        }
      } catch {}
    }
  }, []);

  const handleChange = (field: keyof CompanyProfile, value: any) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
    setIsSaved(false);
  };

  const handleSave = () => {
    if (!profile.tradeName.trim()) {
      toast.error("O Nome Fantasia da empresa é obrigatório.");
      return;
    }
    if (!profile.cnpj.trim()) {
      toast.error("O CNPJ da empresa é obrigatório.");
      return;
    }

    if (typeof window !== "undefined") {
      localStorage.setItem("prisma_sight_company_profile", JSON.stringify(profile));
      localStorage.setItem("userCompany", profile.tradeName.trim());
      if (profile.dpoEmail) {
        localStorage.setItem("userEmail", profile.dpoEmail.trim());
      }
      // Notifica o layout e demais componentes
      window.dispatchEvent(new Event("companyProfileUpdated"));
    }

    setIsSaved(true);
    toast.success("Perfil da empresa atualizado com sucesso!", {
      description: "Os dados foram sincronizados em todo o PRISMA ONE.",
    });
  };

  const handleReset = () => {
    setProfile(defaultProfile);
    if (typeof window !== "undefined") {
      localStorage.setItem("prisma_sight_company_profile", JSON.stringify(defaultProfile));
      localStorage.setItem("userCompany", defaultProfile.tradeName);
      window.dispatchEvent(new Event("companyProfileUpdated"));
    }
    toast.info("Perfil restaurado para as configurações padrão.");
  };

  const initials = (profile.tradeName || "EP").slice(0, 2).toUpperCase();

  const getRecommendedPlan = () => {
    const s = (profile.companySize || "").toLowerCase();
    const v = (profile.dataVolume || "").toLowerCase();
    if (s.includes("pequeno") || s.includes("micro") || v.includes("gb") && parseFloat(v) <= 500) {
      return {
        name: "Professional PME (Até 500 GB)",
        porte: "Pequeno Porte / PME",
        desc: "Capacidade ideal para até 5 fontes e governança ágil.",
      };
    }
    if (s.includes("grande") || s.includes("enterprise") || v.includes("tb") && parseFloat(v) > 5) {
      return {
        name: "Enterprise Sovereign (Volume Ilimitado)",
        porte: "Grande Porte / Enterprise",
        desc: "Deploy soberano em nuvem privada e DPO dedicado 24/7.",
      };
    }
    return {
      name: "Professional Corporate (Até 5 TB)",
      porte: "Médio Porte",
      desc: "Monitoramento 24/7 de até 12 fontes e auditoria contínua de IA.",
    };
  };

  const recPlan = getRecommendedPlan();

  return (
    <PageShell
      title="Perfil da Empresa"
      subtitle="Gerencie as informações cadastrais, sede corporativa, responsável DPO e enquadramento regulatório."
      actions={
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5 text-xs">
            <RotateCcw className="size-3.5" /> Restaurar Padrão
          </Button>
          <Button onClick={handleSave} size="sm" className="gap-1.5 font-semibold shadow-xs">
            <Save className="size-4" /> Salvar Alterações
          </Button>
        </div>
      }
    >
      <div className="grid gap-6 lg:grid-cols-12 text-left">
        {/* Left Column: Preview Card & Quick Info */}
        <div className="lg:col-span-4 space-y-5">
          <div className="surface-card rounded-2xl border border-border/80 p-6 shadow-sm space-y-5">
            <div className="flex items-center gap-3.5 border-b border-border/60 pb-5">
              <div
                className="flex size-14 shrink-0 items-center justify-center rounded-2xl text-xl font-bold text-primary-foreground shadow-md"
                style={{ backgroundImage: "var(--gradient-primary)" }}
              >
                {initials}
              </div>
              <div className="min-w-0">
                <h3 className="font-bold text-base text-foreground truncate">
                  {profile.tradeName || "Nome da Empresa"}
                </h3>
                <p className="text-xs text-muted-foreground truncate">{profile.corporateName}</p>
                <Badge variant="outline" className="mt-1 text-[10px] bg-primary/10 text-primary border-primary/30">
                  {profile.industry}
                </Badge>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between items-center py-1 border-b border-border/40">
                <span className="text-muted-foreground">CNPJ:</span>
                <span className="font-semibold text-foreground font-mono">{profile.cnpj}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border/40">
                <span className="text-muted-foreground">Porte:</span>
                <span className="font-semibold text-foreground">{profile.companySize}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border/40">
                <span className="text-muted-foreground">Colaboradores:</span>
                <span className="font-semibold text-foreground">{profile.employeesCount}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border/40">
                <span className="text-muted-foreground">Volume de Dados:</span>
                <span className="font-semibold text-foreground">{profile.dataVolume}</span>
              </div>
              <div className="flex justify-between items-center py-1 border-b border-border/40">
                <span className="text-muted-foreground">Score LGPD:</span>
                <span className="font-bold text-success flex items-center gap-1">
                  <CheckCircle2 className="size-3.5" /> 98% Conforme
                </span>
              </div>
              <div className="flex justify-between items-center py-1">
                <span className="text-muted-foreground">Encarregado (DPO):</span>
                <span className="font-semibold text-primary">{profile.dpoName}</span>
              </div>
            </div>

            <div className="rounded-xl border border-primary/20 bg-primary/5 p-3.5 space-y-1">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <ShieldCheck className="size-4" /> Tenant Ativo & Protegido
              </div>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                As alterações no perfil são refletidas nos laudos e relatórios regulatórios emitidos para a ANPD.
              </p>
            </div>

            {/* Recommended Plan Card by Size */}
            <div className="rounded-xl border border-primary/30 bg-primary/10 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-wider text-primary flex items-center gap-1.5">
                  <Crown className="size-3.5 text-warning" /> Plano Recomendado
                </span>
                <Badge variant="secondary" className="text-[9px] bg-primary/20 text-primary">
                  {recPlan.porte}
                </Badge>
              </div>
              <p className="text-xs font-bold text-foreground">{recPlan.name}</p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">{recPlan.desc}</p>
              <Button asChild size="sm" className="w-full text-xs font-semibold gap-1.5 mt-1 shadow-xs">
                <Link to="/planos">
                  Ver Planos Sob Medida <ArrowRight className="size-3" />
                </Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Right Column: Full Profile Edit Form */}
        <div className="lg:col-span-8 space-y-6">
          {/* Seção 1: Dados Cadastrais */}
          <Panel
            title="Dados Cadastrais da Organização"
            description="Informações jurídicas e mercadológicas registradas na plataforma."
          >
            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="tradeName">Nome Fantasia (Exibição no Painel) *</Label>
                <Input
                  id="tradeName"
                  value={profile.tradeName}
                  onChange={(e) => handleChange("tradeName", e.target.value)}
                  placeholder="Ex: TechCorp Solutions"
                  className="font-medium"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="corporateName">Razão Social Completa</Label>
                <Input
                  id="corporateName"
                  value={profile.corporateName}
                  onChange={(e) => handleChange("corporateName", e.target.value)}
                  placeholder="Ex: TechCorp Soluções Tecnológicas S.A."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="cnpj">CNPJ *</Label>
                <Input
                  id="cnpj"
                  value={profile.cnpj}
                  onChange={(e) => handleChange("cnpj", e.target.value)}
                  placeholder="00.000.000/0000-00"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="stateRegistration">Inscrição Estadual</Label>
                <Input
                  id="stateRegistration"
                  value={profile.stateRegistration}
                  onChange={(e) => handleChange("stateRegistration", e.target.value)}
                  placeholder="Isento ou número de inscrição"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="industry">Setor de Atuação</Label>
                <Select
                  value={profile.industry}
                  onValueChange={(val) => handleChange("industry", val)}
                >
                  <SelectTrigger id="industry">
                    <SelectValue placeholder="Selecione o setor" />
                  </SelectTrigger>
                  <SelectContent>
                    {industries.map((ind) => (
                      <SelectItem key={ind} value={ind}>
                        {ind}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="companySize">Porte da Organização</Label>
                <Select
                  value={profile.companySize}
                  onValueChange={(val) => handleChange("companySize", val)}
                >
                  <SelectTrigger id="companySize">
                    <SelectValue placeholder="Selecione o porte" />
                  </SelectTrigger>
                  <SelectContent>
                    {companySizes.map((size) => (
                      <SelectItem key={size} value={size}>
                        {size}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="employeesCount">Número de Funcionários</Label>
                <Input
                  id="employeesCount"
                  value={profile.employeesCount}
                  onChange={(e) => handleChange("employeesCount", e.target.value)}
                  placeholder="Ex: 250"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dataVolume">Volume de Dados Monitorados</Label>
                <Input
                  id="dataVolume"
                  value={profile.dataVolume}
                  onChange={(e) => handleChange("dataVolume", e.target.value)}
                  placeholder="Ex: 2.5 TB"
                />
              </div>
            </div>
          </Panel>

          {/* Seção 2: Contato & Sede */}
          <Panel
            title="Canais de Contato & Sede Corporativa"
            description="Endereço físico e canais corporativos oficiais de atendimento."
          >
            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="email">E-mail Institucional</Label>
                <Input
                  id="email"
                  type="email"
                  value={profile.email}
                  onChange={(e) => handleChange("email", e.target.value)}
                  placeholder="contato@suaempresa.com.br"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="phone">Telefone Comercial / WhatsApp</Label>
                <Input
                  id="phone"
                  value={profile.phone}
                  onChange={(e) => handleChange("phone", e.target.value)}
                  placeholder="(11) 3456-7890"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="website">Website Oficial</Label>
                <Input
                  id="website"
                  value={profile.website}
                  onChange={(e) => handleChange("website", e.target.value)}
                  placeholder="https://www.suaempresa.com.br"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="address">Logradouro / Endereço Completo</Label>
                <Input
                  id="address"
                  value={profile.address}
                  onChange={(e) => handleChange("address", e.target.value)}
                  placeholder="Av. Paulista, 1000 - Conjunto 101"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="city">Cidade</Label>
                <Input
                  id="city"
                  value={profile.city}
                  onChange={(e) => handleChange("city", e.target.value)}
                  placeholder="São Paulo"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div className="space-y-1.5">
                  <Label htmlFor="state">Estado (UF)</Label>
                  <Input
                    id="state"
                    value={profile.state}
                    onChange={(e) => handleChange("state", e.target.value)}
                    placeholder="SP"
                    maxLength={2}
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="zipCode">CEP</Label>
                  <Input
                    id="zipCode"
                    value={profile.zipCode}
                    onChange={(e) => handleChange("zipCode", e.target.value)}
                    placeholder="00000-000"
                  />
                </div>
              </div>
            </div>
          </Panel>

          {/* Seção 3: Encarregado de Dados (DPO - Art. 41 LGPD) */}
          <Panel
            title="Encarregado pelo Tratamento de Dados Pessoais (DPO)"
            description="Nomeação obrigatória pelo Artigo 41 da LGPD para contato com titulares e ANPD."
          >
            <div className="grid gap-4 sm:grid-cols-2 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="dpoName">Nome do Encarregado (DPO) *</Label>
                <Input
                  id="dpoName"
                  value={profile.dpoName}
                  onChange={(e) => handleChange("dpoName", e.target.value)}
                  placeholder="Ex: Ana Rodrigues"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dpoType">Modalidade de Atuação</Label>
                <Select
                  value={profile.dpoType}
                  onValueChange={(val) => handleChange("dpoType", val)}
                >
                  <SelectTrigger id="dpoType">
                    <SelectValue placeholder="Selecione a modalidade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="DPO Interno">DPO Interno (Colaborador)</SelectItem>
                    <SelectItem value="DPO as a Service">DPO as a Service (Terceirizado)</SelectItem>
                    <SelectItem value="Comitê de Privacidade">Comitê Multidisciplinar</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dpoEmail">E-mail Direto do DPO *</Label>
                <Input
                  id="dpoEmail"
                  type="email"
                  value={profile.dpoEmail}
                  onChange={(e) => handleChange("dpoEmail", e.target.value)}
                  placeholder="dpo@suaempresa.com.br"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="dpoPhone">Telefone de Contato do DPO</Label>
                <Input
                  id="dpoPhone"
                  value={profile.dpoPhone}
                  onChange={(e) => handleChange("dpoPhone", e.target.value)}
                  placeholder="(11) 98765-4321"
                />
              </div>

              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="dpoCertifications">Certificações e Qualificações do DPO</Label>
                <Input
                  id="dpoCertifications"
                  value={profile.dpoCertifications}
                  onChange={(e) => handleChange("dpoCertifications", e.target.value)}
                  placeholder="Ex: EXIN CDPO, IAPP CIPM, CIPP/E"
                />
              </div>
            </div>
          </Panel>

          {/* Seção 4: Governança de Dados & IA */}
          <Panel
            title="Governança de Dados & Inteligência Artificial"
            description="Escopo de tratamento de dados pessoais e parâmetros éticos de IA."
          >
            <div className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <Label htmlFor="dataProcessingActivities">
                  Descrição Sumária das Atividades de Tratamento (RIPD)
                </Label>
                <Textarea
                  id="dataProcessingActivities"
                  rows={3}
                  value={profile.dataProcessingActivities}
                  onChange={(e) => handleChange("dataProcessingActivities", e.target.value)}
                  placeholder="Descreva brevemente quais dados pessoais são coletados e para quais finalidades de negócio..."
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="privacyNoticeUrl">Link Público do Aviso / Política de Privacidade</Label>
                <Input
                  id="privacyNoticeUrl"
                  value={profile.privacyNoticeUrl}
                  onChange={(e) => handleChange("privacyNoticeUrl", e.target.value)}
                  placeholder="https://suaempresa.com.br/politica-de-privacidade"
                />
              </div>

              <div className="rounded-xl border border-border/80 bg-background/50 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <Label htmlFor="usesAI" className="font-semibold text-foreground cursor-pointer">
                      A empresa utiliza Modelos ou Ferramentas de Inteligência Artificial?
                    </Label>
                    <p className="text-[11px] text-muted-foreground">
                      Ativa a auditoria de viés, testes de vazamento e enquadramento no Marco Legal de IA.
                    </p>
                  </div>
                  <Switch
                    id="usesAI"
                    checked={profile.usesAI}
                    onCheckedChange={(checked) => handleChange("usesAI", checked)}
                  />
                </div>

                {profile.usesAI && (
                  <div className="pt-2 border-t border-border/50 space-y-1.5">
                    <Label htmlFor="aiDescription">Detalhamento dos Casos de Uso de IA</Label>
                    <Textarea
                      id="aiDescription"
                      rows={2}
                      value={profile.aiDescription}
                      onChange={(e) => handleChange("aiDescription", e.target.value)}
                      placeholder="Ex: LLMs para suporte ao cliente, modelos preditivos de crédito, etc."
                    />
                  </div>
                )}
              </div>
            </div>
          </Panel>

          {/* Bottom Save Button */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <Button variant="outline" onClick={handleReset}>
              Descartar Alterações
            </Button>
            <Button onClick={handleSave} className="gap-2 font-semibold shadow-xs">
              <Save className="size-4" /> Salvar Perfil da Empresa
            </Button>
          </div>
        </div>
      </div>
    </PageShell>
  );
}
