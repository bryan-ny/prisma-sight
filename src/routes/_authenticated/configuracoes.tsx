import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Check,
  Shield,
  Bell,
  Save,
  Lock,
  Sliders,
  Building2,
  User,
  Mail,
  Phone,
  ArrowRight,
  ExternalLink,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell, Panel } from "@/components/prisma/PageShell";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/_authenticated/configuracoes")({
  head: () => ({
    meta: [
      { title: "Configurações — PRISMA ONE" },
      {
        name: "description",
        content:
          "Ajuste permissões de acesso, perfil da empresa, segurança da organização e preferências de monitoramento.",
      },
      { property: "og:title", content: "Configurações — PRISMA ONE" },
      {
        property: "og:description",
        content: "Controle de preferências de monitoramento, notificações e perfil do tenant.",
      },
    ],
  }),
  component: ConfiguracoesPage,
});

const permissions = [
  { role: "Administrador", scope: "Acesso total e gestão de faturamento", people: 2 },
  { role: "DPO (Encarregado de Dados)", scope: "Alertas, políticas, RIPD e laudos", people: 3 },
  {
    role: "Segurança da Informação",
    scope: "Monitoramento contínuo e resposta a incidentes",
    people: 6,
  },
  { role: "Auditoria", scope: "Somente leitura e logs de conformidade", people: 4 },
];

const preferences = [
  {
    id: "tempo-real",
    label: "Monitoramento Contínuo em Tempo Real",
    desc: "Análise ininterrupta de requisições e tráfego de dados sensíveis.",
  },
  {
    id: "ia",
    label: "Auditoria Automática de Modelos de IA",
    desc: "Verificações automáticas diárias de viés algorítmico e vazamento.",
  },
  {
    id: "email",
    label: "Alertas Críticos Imediatos por E-mail",
    desc: "Notificação instantânea para o DPO e equipe de segurança.",
  },
  {
    id: "retencao",
    label: "Aplicação Automática de Prazos de Retenção",
    desc: "Notificar quando dados pessoais ultrapassarem o tempo legal de expurgo.",
  },
  {
    id: "mfa",
    label: "Exigência de Autenticação em Duas Etapas (2FA)",
    desc: "Obrigar 2FA para todos os membros da organização.",
  },
];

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

type SettingsTab = "perfil" | "monitoramento" | "permissoes";

function ConfiguracoesPage() {
  const [activeTab, setActiveTab] = useState<SettingsTab>("perfil");

  // Company Profile State
  const [companyProfile, setCompanyProfile] = useState({
    tradeName: "TechCorp Solutions",
    corporateName: "TechCorp Soluções Tecnológicas S.A.",
    cnpj: "12.345.678/0001-90",
    industry: "Tecnologia e Software",
    companySize: "Médio Porte",
    email: "contato@techcorp.com.br",
    phone: "(11) 3456-7890",
    dpoName: "Ana Rodrigues",
    dpoEmail: "dpo@techcorp.com.br",
    dpoPhone: "(11) 98765-4321",
  });

  // Preferences State
  const [preferencesState, setPreferencesState] = useState<Record<string, boolean>>({
    "tempo-real": true,
    ia: true,
    email: true,
    retencao: true,
    mfa: true,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("prisma_sight_company_profile");
        if (stored) {
          const parsed = JSON.parse(stored);
          setCompanyProfile((prev) => ({ ...prev, ...parsed }));
        } else {
          const userCompany = localStorage.getItem("userCompany");
          if (userCompany) {
            setCompanyProfile((prev) => ({
              ...prev,
              tradeName: userCompany,
              corporateName: `${userCompany} S.A.`,
            }));
          }
        }
      } catch {}
    }
  }, []);

  const handleProfileFieldChange = (field: string, value: string) => {
    setCompanyProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handleSaveProfile = () => {
    if (!companyProfile.tradeName.trim()) {
      toast.error("O Nome Fantasia da empresa é obrigatório.");
      return;
    }
    if (!companyProfile.cnpj.trim()) {
      toast.error("O CNPJ da empresa é obrigatório.");
      return;
    }

    if (typeof window !== "undefined") {
      try {
        const existing = localStorage.getItem("prisma_sight_company_profile");
        const base = existing ? JSON.parse(existing) : {};
        const updated = { ...base, ...companyProfile };
        localStorage.setItem("prisma_sight_company_profile", JSON.stringify(updated));
        localStorage.setItem("userCompany", companyProfile.tradeName.trim());
        if (companyProfile.dpoEmail) {
          localStorage.setItem("userEmail", companyProfile.dpoEmail.trim());
        }
        window.dispatchEvent(new Event("companyProfileUpdated"));
      } catch {}
    }

    toast.success("Perfil da empresa salvo com sucesso!", {
      description: "O nome corporativo e os dados do DPO foram sincronizados.",
    });
  };

  const handlePreferenceChange = (id: string, checked: boolean) => {
    setPreferencesState((prev) => ({ ...prev, [id]: checked }));
    const pref = preferences.find((p) => p.id === id);
    if (pref) {
      toast.success(`${pref.label} ${checked ? "ativado" : "desativado"}.`);
    }
  };

  const handleSaveAll = () => {
    handleSaveProfile();
    toast.success("Todas as configurações foram salvas com sucesso!");
  };

  return (
    <PageShell
      title="Configurações do Sistema"
      subtitle="Gerencie o perfil corporativo da empresa, preferências de monitoramento e perfis de permissão."
      actions={
        <div className="flex items-center gap-2">
          <Button asChild variant="outline" size="sm" className="gap-1.5 text-xs">
            <Link to="/perfil-empresa">
              <ExternalLink className="size-3.5" /> Ficha Cadastral Completa
            </Link>
          </Button>
          <Button onClick={handleSaveAll} size="sm" className="gap-2 font-semibold shadow-xs">
            <Save className="size-4" /> Salvar Tudo
          </Button>
        </div>
      }
    >
      {/* Settings Navigation Tabs */}
      <div className="flex justify-start mb-6">
        <div className="inline-flex rounded-xl border border-border/80 bg-secondary/30 p-1 shadow-xs">
          <button
            type="button"
            onClick={() => setActiveTab("perfil")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "perfil"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Building2 className="size-3.5" />
            Perfil da Empresa
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("monitoramento")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "monitoramento"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Sliders className="size-3.5" />
            Monitoramento & Segurança
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("permissoes")}
            className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition-all ${
              activeTab === "permissoes"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <Lock className="size-3.5" />
            Matriz de Permissões (RBAC)
          </button>
        </div>
      </div>

      {/* ABA: PERFIL DA EMPRESA */}
      {activeTab === "perfil" && (
        <div className="space-y-6 text-left">
          <Panel
            title="Editar Perfil da Empresa"
            description="Informações cadastrais e dados do DPO exibidos no cabeçalho e relatórios da plataforma."
            action={
              <Button onClick={handleSaveProfile} size="sm" className="gap-1.5 font-semibold text-xs">
                <Save className="size-3.5" /> Salvar Perfil
              </Button>
            }
          >
            <div className="space-y-6">
              {/* Informações da Organização */}
              <div className="grid gap-4 sm:grid-cols-2 text-xs">
                <div className="space-y-1.5">
                  <Label htmlFor="cfgTradeName">Nome Fantasia (Exibido no Cabeçalho) *</Label>
                  <Input
                    id="cfgTradeName"
                    value={companyProfile.tradeName}
                    onChange={(e) => handleProfileFieldChange("tradeName", e.target.value)}
                    placeholder="Ex: TechCorp Solutions"
                    className="font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cfgCorporateName">Razão Social</Label>
                  <Input
                    id="cfgCorporateName"
                    value={companyProfile.corporateName}
                    onChange={(e) => handleProfileFieldChange("corporateName", e.target.value)}
                    placeholder="Ex: TechCorp Soluções Tecnológicas S.A."
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cfgCnpj">CNPJ *</Label>
                  <Input
                    id="cfgCnpj"
                    value={companyProfile.cnpj}
                    onChange={(e) => handleProfileFieldChange("cnpj", e.target.value)}
                    placeholder="00.000.000/0000-00"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="cfgIndustry">Setor de Atuação</Label>
                  <Select
                    value={companyProfile.industry}
                    onValueChange={(val) => handleProfileFieldChange("industry", val)}
                  >
                    <SelectTrigger id="cfgIndustry">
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
                  <Label htmlFor="cfgSize">Porte da Empresa</Label>
                  <Select
                    value={companyProfile.companySize}
                    onValueChange={(val) => handleProfileFieldChange("companySize", val)}
                  >
                    <SelectTrigger id="cfgSize">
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
                  <Label htmlFor="cfgEmail">E-mail Corporativo Oficial</Label>
                  <Input
                    id="cfgEmail"
                    type="email"
                    value={companyProfile.email}
                    onChange={(e) => handleProfileFieldChange("email", e.target.value)}
                    placeholder="contato@empresa.com.br"
                  />
                </div>
              </div>

              {/* Informações do Encarregado (DPO) */}
              <div className="border-t border-border/60 pt-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-foreground uppercase tracking-wider">
                      Encarregado pelo Tratamento de Dados (DPO)
                    </h4>
                    <p className="text-[11px] text-muted-foreground mt-0.5">
                      Responsável formal pela comunicação com a ANPD e requisições de titulares (Art. 41 LGPD).
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3 text-xs">
                  <div className="space-y-1.5">
                    <Label htmlFor="cfgDpoName">Nome do DPO Responsável</Label>
                    <Input
                      id="cfgDpoName"
                      value={companyProfile.dpoName}
                      onChange={(e) => handleProfileFieldChange("dpoName", e.target.value)}
                      placeholder="Ex: Ana Rodrigues"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="cfgDpoEmail">E-mail Direto do DPO</Label>
                    <Input
                      id="cfgDpoEmail"
                      type="email"
                      value={companyProfile.dpoEmail}
                      onChange={(e) => handleProfileFieldChange("dpoEmail", e.target.value)}
                      placeholder="dpo@empresa.com.br"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="cfgDpoPhone">Telefone de Contato</Label>
                    <Input
                      id="cfgDpoPhone"
                      value={companyProfile.dpoPhone}
                      onChange={(e) => handleProfileFieldChange("dpoPhone", e.target.value)}
                      placeholder="(11) 98765-4321"
                    />
                  </div>
                </div>
              </div>

              {/* Quick Link Banner */}
              <div className="rounded-xl border border-border/80 bg-secondary/40 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="space-y-0.5 text-xs">
                  <p className="font-semibold text-foreground">
                    Deseja preencher a ficha cadastral completa com endereço da sede e governança de IA?
                  </p>
                  <p className="text-[11px] text-muted-foreground">
                    Acesse a página dedicada de Perfil da Empresa para editar logradouro, aviso de privacidade e casos de IA.
                  </p>
                </div>
                <Button asChild variant="outline" size="sm" className="shrink-0 gap-1.5 text-xs font-medium">
                  <Link to="/perfil-empresa">
                    Abrir Perfil Completo <ArrowRight className="size-3.5" />
                  </Link>
                </Button>
              </div>
            </div>
          </Panel>
        </div>
      )}

      {/* ABA: MONITORAMENTO & SEGURANÇA */}
      {activeTab === "monitoramento" && (
        <div className="grid gap-5 lg:grid-cols-2 text-left">
          <Panel
            title="Preferências de Monitoramento & Segurança"
            description="Ajuste como o motor do PRISMA ONE opera no seu ambiente."
          >
            <ul className="space-y-4">
              {preferences.map((p) => (
                <li
                  key={p.id}
                  className="flex items-start justify-between gap-4 border-b border-border/50 pb-3 last:border-0 last:pb-0"
                >
                  <div>
                    <Label
                      htmlFor={p.id}
                      className="text-xs font-semibold text-foreground cursor-pointer"
                    >
                      {p.label}
                    </Label>
                    <p className="mt-0.5 text-[11px] text-muted-foreground">{p.desc}</p>
                  </div>
                  <Switch
                    id={p.id}
                    checked={preferencesState[p.id] ?? false}
                    onCheckedChange={(checked) => handlePreferenceChange(p.id, checked)}
                  />
                </li>
              ))}
            </ul>
          </Panel>

          <div className="space-y-5">
            <Panel
              title="Isolamento & Criptografia"
              description="Parâmetros de proteção técnica e auditoria contínua."
            >
              <div className="space-y-3 text-xs">
                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/50 p-3">
                  <div>
                    <p className="font-semibold text-foreground">Multi-Tenancy RLS</p>
                    <p className="text-[11px] text-muted-foreground">Isolamento rigoroso em nível de linha</p>
                  </div>
                  <span className="font-bold text-success text-[11px]">Ativo</span>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/50 p-3">
                  <div>
                    <p className="font-semibold text-foreground">Criptografia em Repouso</p>
                    <p className="text-[11px] text-muted-foreground">AES-256 bits com rotação de chaves</p>
                  </div>
                  <span className="font-bold text-success text-[11px]">Conforme</span>
                </div>

                <div className="flex items-center justify-between rounded-lg border border-border/60 bg-background/50 p-3">
                  <div>
                    <p className="font-semibold text-foreground">Trilha de Auditoria Imutável</p>
                    <p className="text-[11px] text-muted-foreground">Logs de requisições retidos por 5 anos</p>
                  </div>
                  <span className="font-bold text-primary text-[11px]">Habilitado</span>
                </div>
              </div>
            </Panel>
          </div>
        </div>
      )}

      {/* ABA: MATRIZ DE PERMISSÕES (RBAC) */}
      {activeTab === "permissoes" && (
        <div className="text-left space-y-6">
          <Panel
            title="Matriz de Permissões (RBAC)"
            description="Escopos de acesso corporativo por função no PRISMA ONE."
          >
            <ul className="grid gap-3 sm:grid-cols-2">
              {permissions.map((p) => (
                <li
                  key={p.role}
                  className="flex items-center justify-between rounded-xl border border-border/80 bg-background/50 p-4"
                >
                  <div>
                    <p className="text-xs font-bold text-foreground">{p.role}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{p.scope}</p>
                  </div>
                  <span className="text-[11px] font-medium text-primary bg-primary/10 rounded px-2.5 py-1 shrink-0">
                    {p.people} ativos
                  </span>
                </li>
              ))}
            </ul>
          </Panel>

          <div className="rounded-2xl border border-border bg-secondary/30 p-5 text-left text-xs space-y-1">
            <p className="font-semibold text-foreground">Isolamento de Dados e Conformidade:</p>
            <p className="text-muted-foreground">
              Todas as alterações nas configurações de segurança geram registros imutáveis nos logs de
              auditoria do <strong>PRISMA ONE</strong>.
            </p>
          </div>
        </div>
      )}
    </PageShell>
  );
}
