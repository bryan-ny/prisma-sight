import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  UserCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Plus,
  FileDown,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Send,
  Eye,
  FileText,
  UserX,
  RefreshCw,
  Lock,
  Database,
  ArrowRight,
  AlertCircle,
} from "lucide-react";
import { toast } from "sonner";

import { PageShell, Panel } from "@/components/prisma/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_authenticated/titulares")({
  head: () => ({
    meta: [
      { title: "Portal de Titulares (DSAR) — PRISMA ONE" },
      {
        name: "description",
        content:
          "Gerenciamento de solicitações de titulares de dados com cronômetro de prazo legal de 15 dias da ANPD.",
      },
      { property: "og:title", content: "Portal de Titulares (DSAR) — PRISMA ONE" },
    ],
  }),
  component: TitularesPage,
});

export type DsarType =
  | "acesso"
  | "exclusao"
  | "portabilidade"
  | "correcao"
  | "revogacao"
  | "oposicao";

export type DsarStatus = "pendente" | "em_analise" | "concluido" | "recusado";

export interface DsarRequest {
  id: string;
  protocol: string;
  applicantName: string;
  applicantEmail: string;
  applicantCpf: string;
  requestType: DsarType;
  status: DsarStatus;
  createdAt: string; // ISO date string
  deadlineDate: string; // createdAt + 15 days
  completedAt?: string;
  description: string;
  channel: "Portal Web" | "E-mail DPO" | "SAC" | "Ofício";
  systemsInvolved: string[];
  responseNotes?: string;
}

const typeLabels: Record<DsarType, { label: string; article: string; color: string }> = {
  acesso: { label: "Acesso aos Dados", article: "Art. 18, II", color: "bg-primary/10 text-primary border-primary/30" },
  exclusao: { label: "Eliminação / Esquecimento", article: "Art. 18, IV", color: "bg-destructive/10 text-destructive border-destructive/30" },
  portabilidade: { label: "Portabilidade de Dados", article: "Art. 18, V", color: "bg-info/10 text-info border-info/30" },
  correcao: { label: "Correção de Dados", article: "Art. 18, III", color: "bg-warning/10 text-warning border-warning/30" },
  revogacao: { label: "Revogação de Consentimento", article: "Art. 18, IX", color: "bg-purple-500/10 text-purple-600 border-purple-500/30" },
  oposicao: { label: "Oposição ao Tratamento", article: "Art. 18, § 2º", color: "bg-amber-500/10 text-amber-600 border-amber-500/30" },
};

// Gera data relativa ao dia atual para manter o cronômetro dinâmico
const getRelativeDate = (daysAgo: number) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toISOString();
};

const getDeadline = (createdAtIso: string) => {
  const d = new Date(createdAtIso);
  d.setDate(d.getDate() + 15);
  return d.toISOString();
};

const initialRequests: DsarRequest[] = [
  {
    id: "dsar-1",
    protocol: "DSAR-2026-0891",
    applicantName: "Mariana Alencar Guimarães",
    applicantEmail: "mariana.alencar@gmail.com",
    applicantCpf: "***.482.910-**",
    requestType: "exclusao",
    status: "pendente",
    createdAt: getRelativeDate(13), // 2 dias restantes!
    deadlineDate: getDeadline(getRelativeDate(13)),
    description: "Solicito a exclusão completa de todos os meus dados cadastrais, histórico de compras e cookies de rastreamento da sua plataforma.",
    channel: "Portal Web",
    systemsInvolved: ["Banco de Dados Principal", "HubSpot CRM", "AWS S3"],
  },
  {
    id: "dsar-2",
    protocol: "DSAR-2026-0890",
    applicantName: "Fernando Bastos Silva",
    applicantEmail: "fernando.bastos@outlook.com",
    applicantCpf: "***.129.844-**",
    requestType: "acesso",
    status: "em_analise",
    createdAt: getRelativeDate(8), // 7 dias restantes
    deadlineDate: getDeadline(getRelativeDate(8)),
    description: "Quero uma cópia em formato digital de todos os dados pessoais que sua empresa possui a meu respeito, incluindo histórico de acessos.",
    channel: "E-mail DPO",
    systemsInvolved: ["Salesforce CRM", "SAP ERP", "Logs de Autenticação"],
  },
  {
    id: "dsar-3",
    protocol: "DSAR-2026-0889",
    applicantName: "Camila Nogueira Ferreira",
    applicantEmail: "camila.nogueira@techcorp.com",
    applicantCpf: "***.763.120-**",
    requestType: "portabilidade",
    status: "pendente",
    createdAt: getRelativeDate(5), // 10 dias restantes
    deadlineDate: getDeadline(getRelativeDate(5)),
    description: "Solicito a portabilidade dos meus dados financeiros e cadastrais para outra instituição conforme o Artigo 18, V da LGPD.",
    channel: "Portal Web",
    systemsInvolved: ["Base Financeira", "PostgreSQL Analytics"],
  },
  {
    id: "dsar-4",
    protocol: "DSAR-2026-0888",
    applicantName: "Lucas Mendes de Souza",
    applicantEmail: "lucas.mendes@uol.com.br",
    applicantCpf: "***.391.002-**",
    requestType: "revogacao",
    status: "concluido",
    createdAt: getRelativeDate(16),
    deadlineDate: getDeadline(getRelativeDate(16)),
    completedAt: getRelativeDate(4),
    description: "Revogo expressamente meu consentimento para o envio de e-mails de marketing e compartilhamento com parceiros comerciais.",
    channel: "Portal Web",
    systemsInvolved: ["Mailchimp", "Segment CDP"],
    responseNotes: "Consentimento revogado com sucesso na base de dados e sistemas de marketing em 4 dias.",
  },
  {
    id: "dsar-5",
    protocol: "DSAR-2026-0887",
    applicantName: "Beatriz Ribeiro Santos",
    applicantEmail: "beatriz.ribeiro@hotmail.com",
    applicantCpf: "***.514.887-**",
    requestType: "correcao",
    status: "concluido",
    createdAt: getRelativeDate(20),
    deadlineDate: getDeadline(getRelativeDate(20)),
    completedAt: getRelativeDate(14),
    description: "Meu sobrenome e endereço constam com erros cadastrais na fatura. Solicito atualização imediata.",
    channel: "SAC",
    systemsInvolved: ["ERP Faturamento", "CRM Suporte"],
    responseNotes: "Cadastro corrigido e comprovante emitido para a titular via e-mail.",
  },
];

// Componente do Cronômetro Regressivo ANPD (15 dias legais)
function CountdownTimer({ deadlineIso, status }: { deadlineIso: string; status: DsarStatus }) {
  const [timeLeft, setTimeLeft] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    isExpired: boolean;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: false });

  useEffect(() => {
    const calculate = () => {
      const now = new Date().getTime();
      const target = new Date(deadlineIso).getTime();
      const diff = target - now;

      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0, isExpired: true });
        return;
      }

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds, isExpired: false });
    };

    calculate();
    const interval = setInterval(calculate, 1000);
    return () => clearInterval(interval);
  }, [deadlineIso]);

  if (status === "concluido") {
    return (
      <Badge variant="outline" className="bg-success/10 text-success border-success/30 text-[10px] gap-1">
        <CheckCircle2 className="size-3" /> Atendido no Prazo
      </Badge>
    );
  }

  if (timeLeft.isExpired) {
    return (
      <Badge variant="destructive" className="animate-pulse text-[10px] gap-1 font-bold">
        <AlertTriangle className="size-3" /> Prazo ANPD Expirado!
      </Badge>
    );
  }

  // Menos de 3 dias: Crítico / Vermelho
  if (timeLeft.days < 3) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-md bg-destructive/15 border border-destructive/40 px-2 py-0.5 text-destructive font-mono font-bold text-xs animate-pulse">
        <Clock className="size-3 shrink-0" />
        <span>
          {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m {timeLeft.seconds}s
        </span>
      </div>
    );
  }

  // 3 a 7 dias: Atenção / Amarelo
  if (timeLeft.days <= 7) {
    return (
      <div className="inline-flex items-center gap-1.5 rounded-md bg-warning/15 border border-warning/40 px-2 py-0.5 text-warning font-mono font-semibold text-xs">
        <Clock className="size-3 shrink-0" />
        <span>
          {timeLeft.days}d {timeLeft.hours}h {timeLeft.minutes}m
        </span>
      </div>
    );
  }

  // Mais de 7 dias: Verde / Normal
  return (
    <div className="inline-flex items-center gap-1.5 rounded-md bg-success/10 border border-success/30 px-2 py-0.5 text-success font-mono font-medium text-xs">
      <Clock className="size-3 shrink-0" />
      <span>{timeLeft.days} dias restantes</span>
    </div>
  );
}

function TitularesPage() {
  const [requests, setRequests] = useState<DsarRequest[]>(initialRequests);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<string>("all");

  // Modal Atender / Responder
  const [selectedReq, setSelectedReq] = useState<DsarRequest | null>(null);
  const [isRespondOpen, setIsRespondOpen] = useState(false);
  const [responseText, setResponseText] = useState("");
  const [exportFormat, setExportFormat] = useState("json");

  // Modal Novo Chamado
  const [isNewOpen, setIsNewOpen] = useState(false);
  const [newForm, setNewForm] = useState({
    name: "",
    email: "",
    cpf: "",
    type: "acesso" as DsarType,
    channel: "Portal Web" as DsarRequest["channel"],
    description: "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      try {
        const stored = localStorage.getItem("prisma_sight_dsar_requests");
        if (stored) {
          setRequests(JSON.parse(stored));
        }
      } catch {}
    }
  }, []);

  const saveRequests = (updated: DsarRequest[]) => {
    setRequests(updated);
    if (typeof window !== "undefined") {
      localStorage.setItem("prisma_sight_dsar_requests", JSON.stringify(updated));
    }
  };

  const handleOpenRespond = (req: DsarRequest) => {
    setSelectedReq(req);
    setResponseText(req.responseNotes || "");
    setIsRespondOpen(true);
  };

  const handleConfirmResponse = () => {
    if (!selectedReq) return;
    if (!responseText.trim()) {
      toast.error("Insira as notas da resposta formal ao titular.");
      return;
    }

    const updated = requests.map((r) => {
      if (r.id === selectedReq.id) {
        return {
          ...r,
          status: "concluido" as DsarStatus,
          completedAt: new Date().toISOString(),
          responseNotes: responseText.trim(),
        };
      }
      return r;
    });

    saveRequests(updated);
    setIsRespondOpen(false);
    toast.success(`Solicitação ${selectedReq.protocol} respondida com sucesso!`, {
      description: "Notificação oficial enviada e registrada na trilha de conformidade ANPD.",
    });
  };

  const handleCreateNew = () => {
    if (!newForm.name.trim() || !newForm.email.trim()) {
      toast.error("Preencha o nome e e-mail do titular.");
      return;
    }

    const now = new Date().toISOString();
    const newReq: DsarRequest = {
      id: `dsar-${Date.now()}`,
      protocol: `DSAR-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      applicantName: newForm.name.trim(),
      applicantEmail: newForm.email.trim(),
      applicantCpf: newForm.cpf.trim() || "***.***.***-**",
      requestType: newForm.type,
      status: "pendente",
      createdAt: now,
      deadlineDate: getDeadline(now),
      description: newForm.description.trim() || "Solicitação registrada pelo operador do sistema.",
      channel: newForm.channel,
      systemsInvolved: ["Banco de Dados Principal", "CRM"],
    };

    const updated = [newReq, ...requests];
    saveRequests(updated);
    setIsNewOpen(false);
    setNewForm({
      name: "",
      email: "",
      cpf: "",
      type: "acesso",
      channel: "Portal Web",
      description: "",
    });

    toast.success(`Protocolo ${newReq.protocol} aberto!`, {
      description: "Cronômetro legal de 15 dias iniciado para cumprimento do Art. 19 da LGPD.",
    });
  };

  const handleExportDataPackage = () => {
    if (!selectedReq) return;
    const dummyPackage = {
      protocolo: selectedReq.protocol,
      titular: selectedReq.applicantName,
      email: selectedReq.applicantEmail,
      cpf: selectedReq.applicantCpf,
      data_extracao: new Date().toISOString(),
      bases_legais: ["Art. 7, V - Execução de Contrato", "Art. 7, I - Consentimento"],
      sistemas_consultados: selectedReq.systemsInvolved,
      dados_cadastrais: {
        nome_completo: selectedReq.applicantName,
        email_principal: selectedReq.applicantEmail,
        status_cliente: "Ativo",
        data_cadastro: "12/03/2024",
      },
      seguranca_hash: "SHA-256-verified-prisma-one",
    };

    const blob = new Blob([JSON.stringify(dummyPackage, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Dossie_Titular_${selectedReq.protocol}.json`;
    a.click();
    toast.success("Dossiê de dados pessoais exportado com sucesso.");
  };

  const filteredRequests = requests.filter((r) => {
    const matchesSearch =
      r.applicantName.toLowerCase().includes(search.toLowerCase()) ||
      r.applicantEmail.toLowerCase().includes(search.toLowerCase()) ||
      r.protocol.toLowerCase().includes(search.toLowerCase());
    const matchesType = filterType === "all" || r.requestType === filterType;
    const matchesStatus = filterStatus === "all" || r.status === filterStatus;
    return matchesSearch && matchesType && matchesStatus;
  });

  // Métricas
  const totalCount = requests.length;
  const pendingCount = requests.filter((r) => r.status === "pendente" || r.status === "em_analise").length;
  const completedCount = requests.filter((r) => r.status === "concluido").length;
  const slaCompliance = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 100;

  return (
    <PageShell
      title="Portal de Atendimento ao Titular (DSAR)"
      subtitle="Gerencie solicitações de direitos dos titulares (Art. 18 LGPD) com controle rigoroso do prazo legal de 15 dias da ANPD."
      actions={
        <div className="flex items-center gap-2">
          <Button onClick={() => setIsNewOpen(true)} className="gap-1.5 font-semibold text-xs shadow-xs">
            <Plus className="size-4" /> Registrar Solicitação
          </Button>
        </div>
      }
    >
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8 text-left">
        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Total de Solicitações</span>
            <UserCheck className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-extrabold text-foreground">{totalCount}</p>
          <p className="text-[11px] text-muted-foreground">Registros históricos acumulados</p>
        </div>

        <div className="rounded-2xl border border-destructive/30 bg-destructive/5 p-5 space-y-2">
          <div className="flex items-center justify-between text-destructive">
            <span className="text-xs font-bold">Pendentes no Prazo</span>
            <Clock className="size-4" />
          </div>
          <p className="text-2xl font-extrabold text-destructive">{pendingCount}</p>
          <p className="text-[11px] text-muted-foreground">Cronômetros ativos em contagem</p>
        </div>

        <div className="rounded-2xl border border-success/30 bg-success/5 p-5 space-y-2">
          <div className="flex items-center justify-between text-success">
            <span className="text-xs font-bold">Atendidas no Prazo</span>
            <CheckCircle2 className="size-4" />
          </div>
          <p className="text-2xl font-extrabold text-success">{slaCompliance}%</p>
          <p className="text-[11px] text-muted-foreground">SLA Legal ANPD (15 dias corridos)</p>
        </div>

        <div className="rounded-2xl border border-border/80 bg-card p-5 space-y-2">
          <div className="flex items-center justify-between text-muted-foreground">
            <span className="text-xs font-semibold">Tempo Médio de Resposta</span>
            <ShieldCheck className="size-4 text-primary" />
          </div>
          <p className="text-2xl font-extrabold text-primary">4.2 dias</p>
          <p className="text-[11px] text-success">Bem abaixo do teto de 15 dias</p>
        </div>
      </div>

      {/* ANPD Legal Warning Banner */}
      <div className="mb-6 rounded-2xl border border-primary/30 bg-primary/5 p-4 text-left flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <Clock className="size-5" />
          </div>
          <div className="space-y-0.5">
            <p className="text-xs font-bold text-foreground">
              Prazo Legal Mandatório: 15 dias corridos (Art. 19, II da LGPD)
            </p>
            <p className="text-[11px] text-muted-foreground">
              O não atendimento tempestivo a requisições de titulares sujeita a organização a sanções administrativas e denúncias formais na ANPD.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <Badge variant="outline" className="text-[10px] bg-background">
            Art. 18 & 19 Lei 13.709
          </Badge>
        </div>
      </div>

      {/* Filters and Search Bar */}
      <div className="surface-card rounded-2xl border border-border/80 p-5 space-y-4 text-left mb-6">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-2.5 size-4 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por titular, CPF ou protocolo..."
              className="pl-9 text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
            <div className="w-44">
              <Select value={filterType} onValueChange={setFilterType}>
                <SelectTrigger className="text-xs h-9">
                  <SelectValue placeholder="Direito Solicitado" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Direitos</SelectItem>
                  <SelectItem value="acesso">Acesso aos Dados</SelectItem>
                  <SelectItem value="exclusao">Eliminação / Esquecimento</SelectItem>
                  <SelectItem value="portabilidade">Portabilidade</SelectItem>
                  <SelectItem value="correcao">Correção de Dados</SelectItem>
                  <SelectItem value="revogacao">Revogação de Consentimento</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="w-36">
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="text-xs h-9">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todos os Status</SelectItem>
                  <SelectItem value="pendente">Pendentes</SelectItem>
                  <SelectItem value="em_analise">Em Análise</SelectItem>
                  <SelectItem value="concluido">Concluídos</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="overflow-x-auto rounded-xl border border-border/80">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border/80 bg-secondary/40 text-muted-foreground font-semibold uppercase tracking-wider">
                <th className="py-3 px-4">Protocolo</th>
                <th className="py-3 px-4">Titular do Dado</th>
                <th className="py-3 px-4">Direito Requisitado</th>
                <th className="py-3 px-4">Canal</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-center">Cronômetro ANPD</th>
                <th className="py-3 px-4 text-right">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredRequests.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-muted-foreground">
                    Nenhuma solicitação encontrada com os filtros selecionados.
                  </td>
                </tr>
              ) : (
                filteredRequests.map((req) => {
                  const typeInfo = typeLabels[req.requestType];
                  return (
                    <tr key={req.id} className="hover:bg-secondary/30 transition-colors">
                      <td className="py-3.5 px-4 font-mono font-bold text-foreground">
                        {req.protocol}
                      </td>
                      <td className="py-3.5 px-4">
                        <p className="font-semibold text-foreground">{req.applicantName}</p>
                        <p className="text-[11px] text-muted-foreground">{req.applicantEmail}</p>
                      </td>
                      <td className="py-3.5 px-4">
                        <Badge variant="outline" className={`text-[10px] font-semibold ${typeInfo.color}`}>
                          {typeInfo.label}
                        </Badge>
                        <span className="block text-[10px] text-muted-foreground mt-0.5">
                          {typeInfo.article}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-muted-foreground">{req.channel}</td>
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            req.status === "concluido"
                              ? "bg-success/20 text-success"
                              : req.status === "em_analise"
                                ? "bg-warning/20 text-warning"
                                : "bg-destructive/20 text-destructive"
                          }`}
                        >
                          {req.status === "concluido"
                            ? "Concluído"
                            : req.status === "em_analise"
                              ? "Em Análise"
                              : "Pendente"}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <CountdownTimer deadlineIso={req.deadlineDate} status={req.status} />
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <Button
                          size="sm"
                          variant={req.status === "concluido" ? "outline" : "default"}
                          onClick={() => handleOpenRespond(req)}
                          className="h-7 text-xs font-semibold gap-1"
                        >
                          {req.status === "concluido" ? "Ver Detalhes" : "Atender"}
                          <ArrowRight className="size-3" />
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Atender / Responder Solicitação */}
      <Dialog open={isRespondOpen} onOpenChange={setIsRespondOpen}>
        <DialogContent className="max-w-xl text-left">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <UserCheck className="size-5 text-primary" />
              Atender Solicitação de Titular · {selectedReq?.protocol}
            </DialogTitle>
            <DialogDescription>
              Responda formalmente à requisição do titular, consulte dados mapeados e comprove o cumprimento da LGPD.
            </DialogDescription>
          </DialogHeader>

          {selectedReq && (
            <div className="space-y-4 py-2 text-xs">
              {/* Resumo do Titular */}
              <div className="rounded-xl border border-border bg-secondary/30 p-3.5 space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="font-bold text-foreground text-sm">{selectedReq.applicantName}</p>
                    <p className="text-muted-foreground">{selectedReq.applicantEmail} · CPF: {selectedReq.applicantCpf}</p>
                  </div>
                  <Badge variant="outline" className={typeLabels[selectedReq.requestType].color}>
                    {typeLabels[selectedReq.requestType].label}
                  </Badge>
                </div>
                <div className="border-t border-border/40 pt-2">
                  <p className="text-[11px] font-semibold text-muted-foreground">Descrição do Pedido:</p>
                  <p className="text-foreground/90 mt-0.5 leading-relaxed">{selectedReq.description}</p>
                </div>
              </div>

              {/* Prazo e Sistemas Envolvidos */}
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-border p-3 space-y-1">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Data de Abertura:</p>
                  <p className="font-medium text-foreground">
                    {new Date(selectedReq.createdAt).toLocaleDateString("pt-BR")}
                  </p>
                  <CountdownTimer deadlineIso={selectedReq.deadlineDate} status={selectedReq.status} />
                </div>
                <div className="rounded-xl border border-border p-3 space-y-1">
                  <p className="text-[10px] font-semibold text-muted-foreground uppercase">Sistemas Envolvidos:</p>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {selectedReq.systemsInvolved.map((sys) => (
                      <Badge key={sys} variant="secondary" className="text-[9px]">
                        {sys}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>

              {/* Botão de Exportar Dossiê do Titular */}
              <div className="rounded-xl border border-primary/20 bg-primary/5 p-3 flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="font-semibold text-foreground">Dossiê de Dados Pessoais (Data Package)</p>
                  <p className="text-[11px] text-muted-foreground">
                    Compilado de todas as bases onde o titular possui registros indexados.
                  </p>
                </div>
                <Button size="sm" variant="outline" onClick={handleExportDataPackage} className="gap-1.5 text-xs">
                  <FileDown className="size-3.5" /> Baixar Dossiê (.JSON)
                </Button>
              </div>

              {/* Campo de Resposta Formal */}
              <div className="space-y-1.5">
                <Label htmlFor="responseNotes">Parecer Formal do DPO / Resposta ao Titular *</Label>
                <Textarea
                  id="responseNotes"
                  rows={3}
                  value={responseText}
                  onChange={(e) => setResponseText(e.target.value)}
                  placeholder="Descreva as medidas adotadas (ex: dados eliminados dos bancos X e Y, comprovante emitido e e-mail formal enviado ao titular)..."
                />
              </div>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsRespondOpen(false)}>
              Fechar
            </Button>
            {selectedReq?.status !== "concluido" && (
              <Button onClick={handleConfirmResponse} className="gap-1.5 font-semibold">
                <Send className="size-3.5" /> Concluir e Notificar Titular
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Modal: Registrar Nova Solicitação de Titular */}
      <Dialog open={isNewOpen} onOpenChange={setIsNewOpen}>
        <DialogContent className="max-w-md text-left">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="size-5 text-primary" />
              Registrar Solicitação de Titular
            </DialogTitle>
            <DialogDescription>
              Cadastre uma requisição recebida via SAC, e-mail do DPO ou correspondência física para iniciar o cronômetro legal de 15 dias.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div className="space-y-1.5">
              <Label htmlFor="newName">Nome Completo do Titular *</Label>
              <Input
                id="newName"
                value={newForm.name}
                onChange={(e) => setNewForm({ ...newForm, name: e.target.value })}
                placeholder="Ex: Carlos Eduardo de Oliveira"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="newEmail">E-mail de Contato *</Label>
                <Input
                  id="newEmail"
                  type="email"
                  value={newForm.email}
                  onChange={(e) => setNewForm({ ...newForm, email: e.target.value })}
                  placeholder="titular@email.com"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="newCpf">CPF do Titular</Label>
                <Input
                  id="newCpf"
                  value={newForm.cpf}
                  onChange={(e) => setNewForm({ ...newForm, cpf: e.target.value })}
                  placeholder="000.000.000-00"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="newType">Direito Solicitado (Art. 18)</Label>
                <Select
                  value={newForm.type}
                  onValueChange={(val) => setNewForm({ ...newForm, type: val as DsarType })}
                >
                  <SelectTrigger id="newType">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="acesso">Acesso aos Dados (Art. 18, II)</SelectItem>
                    <SelectItem value="exclusao">Eliminação / Esquecimento (Art. 18, IV)</SelectItem>
                    <SelectItem value="portabilidade">Portabilidade (Art. 18, V)</SelectItem>
                    <SelectItem value="correcao">Correção de Dados (Art. 18, III)</SelectItem>
                    <SelectItem value="revogacao">Revogação Consentimento (Art. 18, IX)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="newChannel">Canal de Entrada</Label>
                <Select
                  value={newForm.channel}
                  onValueChange={(val) => setNewForm({ ...newForm, channel: val as DsarRequest["channel"] })}
                >
                  <SelectTrigger id="newChannel">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Portal Web">Portal Web de Privacidade</SelectItem>
                    <SelectItem value="E-mail DPO">E-mail Direto do DPO</SelectItem>
                    <SelectItem value="SAC">SAC / Central de Atendimento</SelectItem>
                    <SelectItem value="Ofício">Ofício / Notificação Formal</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="newDesc">Descrição da Solicitação</Label>
              <Textarea
                id="newDesc"
                rows={3}
                value={newForm.description}
                onChange={(e) => setNewForm({ ...newForm, description: e.target.value })}
                placeholder="Detalhe o pedido feito pelo titular..."
              />
            </div>
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" onClick={() => setIsNewOpen(false)}>
              Cancelar
            </Button>
            <Button onClick={handleCreateNew} className="gap-1.5 font-semibold">
              <Plus className="size-4" /> Abrir Protocolo e Iniciar Prazo
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </PageShell>
  );
}
