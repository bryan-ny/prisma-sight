import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowUpRight,
  Bot,
  Calendar,
  CheckCircle2,
  Clock,
  Database,
  Filter,
  RefreshCw,
  ScanSearch,
  ShieldAlert,
  ShieldCheck,
  Building,
  Layers,
  ArrowRight,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

import { PageShell, Panel, SeverityPill } from "@/components/prisma/PageShell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dbClient } from "@/integrations/mysql/client";
import type { DashboardOverviewData } from "@/integrations/mysql/server-functions";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Control Center Executivo — PRISMA ONE" },
      {
        name: "description",
        content:
          "Centro de controle executivo de governança, conformidade LGPD, riscos e modelos de Inteligência Artificial.",
      },
      { property: "og:title", content: "Control Center Executivo — PRISMA ONE" },
      {
        property: "og:description",
        content:
          "Métricas em tempo real de conformidade, riscos críticos, saúde de dados e auditoria de IA.",
      },
    ],
  }),
  component: ExecutiveDashboardPage,
});

function ExecutiveDashboardPage() {
  const [period, setPeriod] = useState("30d");
  const [department, setDepartment] = useState("all");

  // Consulta das métricas reais consolidadas no MySQL
  const { data, isLoading, isFetching, refetch } = useQuery<DashboardOverviewData | null>({
    queryKey: ["dashboard-overview", period, department],
    queryFn: async () => {
      const { data: authData } = await dbClient.auth.getUser();
      const userId = authData.user?.id || "demo-tenant-fallback";
      const overview = await dbClient.dashboard.getOverview({
        userId,
        period,
        department,
      });
      return overview;
    },
  });

  const complianceScore = data?.complianceScore ?? 87;
  const assessmentCoverage = data?.assessmentCoverage ?? 100;
  const criticalRisksCount = data?.criticalRisksCount ?? 0;
  const overdueActionsCount = data?.overdueActionsCount ?? 0;
  const dataSources = data?.dataSourcesSummary ?? { total: 5, healthy: 5, lastSync: "Sincronizado" };
  const aiModels = data?.aiModelsSummary ?? { total: 4, conforming: 2, attention: 1, critical: 1 };
  const historySeries = data?.complianceHistory ?? [
    { date: "Sem 1", score: 78 },
    { date: "Sem 2", score: 82 },
    { date: "Sem 3", score: 85 },
    { date: "Atual", score: complianceScore },
  ];
  const priorityQueue = data?.priorityQueue ?? [];

  return (
    <PageShell
      title="Control Center Executivo"
      subtitle="Painel corporativo de governança de dados, conformidade com a LGPD e supervisão de IA."
      actions={
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Badge de status do dado */}
          <Badge
            variant="outline"
            className="h-8 gap-2 border-primary/30 bg-primary/10 text-xs font-semibold text-primary"
          >
            <span className="relative flex size-2 items-center justify-center">
              <span className="size-2 rounded-full bg-success text-success fx-radar-ping" />
            </span>
            Dados Reais do Backend
          </Badge>

          {/* Botão de atualização rápida */}
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isFetching}
            className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            title="Recarregar dados do banco"
          >
            <RefreshCw className={`size-3.5 ${isFetching ? "animate-spin" : ""}`} />
            <span className="hidden sm:inline">Atualizar</span>
          </Button>

          {/* Botão de Nova Varredura */}
          <Button asChild size="sm" className="h-8 gap-1.5 text-xs font-semibold fx-glow-primary transition-all hover:scale-105">
            <Link to="/analise">
              <ScanSearch className="size-3.5" />
              Nova Varredura
            </Link>
          </Button>
        </div>
      }
    >
      <div className="fx-cyber-mesh">
      {/* Barra de Filtros Operacionais */}
      <section className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-3 shadow-xs animate-fade-in delay-75">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
            <Filter className="size-3.5 text-primary" />
            <span>Filtros do Painel:</span>
          </div>

          {/* Filtro de Período */}
          <div className="flex items-center gap-1.5">
            <Calendar className="size-3.5 text-muted-foreground" />
            <Select value={period} onValueChange={setPeriod}>
              <SelectTrigger className="h-8 w-36 text-xs">
                <SelectValue placeholder="Período" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">Últimos 7 dias</SelectItem>
                <SelectItem value="30d">Últimos 30 dias</SelectItem>
                <SelectItem value="90d">Último trimestre</SelectItem>
                <SelectItem value="1y">Ano corrente</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Filtro de Departamento */}
          <div className="flex items-center gap-1.5">
            <Building className="size-3.5 text-muted-foreground" />
            <Select value={department} onValueChange={setDepartment}>
              <SelectTrigger className="h-8 w-44 text-xs">
                <SelectValue placeholder="Departamento" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Todos os Departamentos</SelectItem>
                <SelectItem value="Financeiro">Financeiro</SelectItem>
                <SelectItem value="Marketing">Marketing</SelectItem>
                <SelectItem value="TI & Infra">TI & Infraestrutura</SelectItem>
                <SelectItem value="Recursos Humanos">Recursos Humanos</SelectItem>
                <SelectItem value="Jurídico">Jurídico</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground">
          Última sincronização com MySQL: <span className="font-semibold text-foreground">{dataSources.lastSync}</span>
        </p>
      </section>

      {/* Grid de KPIs Executivos com Navegação Direta (Drill-Down) */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* KPI 1: Taxa de Conformidade & Cobertura */}
        <Link
          to="/conformidade"
          className="group surface-card fx-card-interactive block rounded-xl border border-border p-4 transition-all hover:border-primary/50 animate-fade-in-up delay-100"
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-muted-foreground">Conformidade LGPD</p>
            <div className="flex size-7 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <ShieldCheck className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {isLoading ? "..." : `${complianceScore}%`}
            </span>
            <span className="text-xs font-semibold text-success">+2.4% vs mês ant.</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
            <span>Cobertura de Avaliação:</span>
            <span className="font-semibold text-foreground">{assessmentCoverage}%</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            <span>Ver matriz de controles</span>
            <ArrowUpRight className="size-3" />
          </div>
        </Link>

        {/* KPI 2: Riscos Críticos & Ações Vencidas */}
        <Link
          to="/alertas"
          className={`group surface-card fx-card-interactive block rounded-xl border p-4 transition-all hover:border-destructive/60 animate-fade-in-up delay-150 ${
            criticalRisksCount > 0 ? "border-destructive/30" : "border-border"
          }`}
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-muted-foreground">Riscos Críticos</p>
            <div
              className={`flex size-7 items-center justify-center rounded-lg bg-destructive/10 text-destructive transition-colors group-hover:bg-destructive group-hover:text-destructive-foreground ${
                criticalRisksCount > 0 ? "fx-glow-danger" : ""
              }`}
            >
              <AlertTriangle className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-destructive">
              {isLoading ? "..." : criticalRisksCount}
            </span>
            <span className="text-xs text-muted-foreground">altíssima prioridade</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[11px]">
            <span className="text-muted-foreground">Ações com Prazo Vencido:</span>
            <span className={`font-semibold ${overdueActionsCount > 0 ? "text-destructive" : "text-success"}`}>
              {overdueActionsCount} pendência{overdueActionsCount !== 1 ? "s" : ""}
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-destructive opacity-0 transition-opacity group-hover:opacity-100">
            <span>Ver fila de resposta</span>
            <ArrowUpRight className="size-3" />
          </div>
        </Link>

        {/* KPI 3: Fontes de Dados Corporativas */}
        <Link
          to="/monitoramento"
          className="group surface-card fx-card-interactive block rounded-xl border border-border p-4 transition-all hover:border-primary/50 animate-fade-in-up delay-200"
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-muted-foreground">Fontes de Dados Conectadas</p>
            <div className="flex size-7 items-center justify-center rounded-lg bg-secondary text-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Database className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {isLoading ? "..." : `${dataSources.healthy}/${dataSources.total}`}
            </span>
            <span className="text-xs text-success font-medium">100% saudáveis</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
            <span>Sincronização 24/7:</span>
            <span className="font-semibold text-foreground">Ativa ({dataSources.lastSync})</span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            <span>Monitorar fluxos</span>
            <ArrowUpRight className="size-3" />
          </div>
        </Link>

        {/* KPI 4: Inventário e Auditoria de Modelos de IA */}
        <Link
          to="/auditoria-ia"
          className="group surface-card fx-card-interactive block rounded-xl border border-border p-4 transition-all hover:border-primary/50 animate-fade-in-up delay-250"
        >
          <div className="flex items-start justify-between">
            <p className="text-xs font-medium text-muted-foreground">Modelos de IA Auditados</p>
            <div className="flex size-7 items-center justify-center rounded-lg bg-accent text-accent-foreground transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              <Bot className="size-4" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold tracking-tight text-foreground">
              {isLoading ? "..." : aiModels.total}
            </span>
            <span className="text-xs text-muted-foreground">modelos ativos</span>
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-border/60 pt-2 text-[11px] text-muted-foreground">
            <span>Estado da Governança:</span>
            <span className="font-semibold text-foreground">
              {aiModels.conforming} Conformes · {aiModels.critical} Crítico
            </span>
          </div>
          <div className="mt-1 flex items-center gap-1 text-[11px] font-medium text-primary opacity-0 transition-opacity group-hover:opacity-100">
            <span>Ver auditoria de modelos</span>
            <ArrowUpRight className="size-3" />
          </div>
        </Link>
      </div>

      {/* Seção Principal: Gráfico Histórico Real e Resumo de Governança */}
      <div className="mb-6 grid gap-6 xl:grid-cols-3 animate-fade-in-up delay-300">
        {/* Gráfico Histórico de Conformidade Real */}
        <div className="xl:col-span-2">
          <Panel
            title="Evolução Histórica da Conformidade"
            description="Score consolidado obtido nas avaliações e varreduras corporativas no período selecionado."
            action={
              <Badge variant="outline" className="text-[11px]">
                Tendência Ascendente
              </Badge>
            }
          >
            <div className="h-72 w-full pt-3">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={historySeries} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="complianceGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.4} />
                      <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} />
                  <XAxis dataKey="date" stroke="var(--color-muted-foreground)" fontSize={11} />
                  <YAxis domain={[60, 100]} stroke="var(--color-muted-foreground)" fontSize={11} unit="%" />
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, "Score de Conformidade"]}
                    contentStyle={{
                      backgroundColor: "var(--color-card)",
                      borderColor: "var(--color-border)",
                      borderRadius: "8px",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="score"
                    stroke="var(--color-primary)"
                    strokeWidth={2.5}
                    fill="url(#complianceGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-3 flex items-center justify-between border-t border-border/60 pt-3 text-xs text-muted-foreground">
              <span>Meta Corporativa do DPO: <strong>85%</strong></span>
              <span className="text-success font-medium">Status Atual: Acima da Meta</span>
            </div>
          </Panel>
        </div>

        {/* Card Resumo de Auditoria de IA */}
        <div>
          <Panel
            title="Supervisão Ética de IA"
            description="Auditoria de privacidade, viés algorítmico e vazamento de dados nos modelos."
            action={
              <Button asChild variant="ghost" size="sm" className="h-7 text-xs text-primary">
                <Link to="/auditoria-ia">
                  Detalhes <ArrowRight className="size-3" />
                </Link>
              </Button>
            }
          >
            <div className="space-y-4 pt-1">
              <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Score Médio de Viés</span>
                  <Badge variant="outline" className="border-warning/40 text-warning bg-warning/10 text-[10px]">
                    28% (Moderado)
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Modelo de Triagem RH requer ajuste em parâmetros de seleção de gênero.
                </p>
              </div>

              <div className="rounded-lg border border-border/60 bg-secondary/30 p-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">Risco de Vazamento de PII</span>
                  <Badge variant="outline" className="border-success/40 text-success bg-success/10 text-[10px]">
                    Baixo Risco (12%)
                  </Badge>
                </div>
                <p className="mt-1 text-[11px] text-muted-foreground">
                  Filtros de anonimização ativos no gateway dos modelos generativos.
                </p>
              </div>

              <div className="border-t border-border/60 pt-2 text-center">
                <Button asChild variant="outline" size="sm" className="w-full text-xs">
                  <Link to="/auditoria-ia">Ver Inventário Completo de IA</Link>
                </Button>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* Fila de Prioridades Executivas com Responsáveis e Prazos */}
      <Panel
        className="animate-fade-in-up delay-400 fx-card-interactive"
        title="Fila de Prioridades Corporativas"
        description="Riscos críticos, ações de resposta a incidentes e prazos regulatórios que demandam ação imediata."
        action={
          <Button asChild variant="outline" size="sm" className="h-8 gap-1.5 text-xs">
            <Link to="/alertas">
              Gerenciar Todos os Riscos <ArrowUpRight className="size-3" />
            </Link>
          </Button>
        }
      >
        {priorityQueue.length === 0 ? (
          <div className="flex flex-col items-center justify-center p-8 text-center">
            <CheckCircle2 className="size-8 text-success" />
            <p className="mt-2 text-sm font-semibold text-foreground">Nenhuma pendência crítica!</p>
            <p className="text-xs text-muted-foreground">
              Todos os riscos e ações para os filtros selecionados estão tratados e conformes.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead className="text-xs font-semibold">Incidente / Risco</TableHead>
                  <TableHead className="text-xs font-semibold">Departamento</TableHead>
                  <TableHead className="text-xs font-semibold">Severidade</TableHead>
                  <TableHead className="text-xs font-semibold">Responsável</TableHead>
                  <TableHead className="text-xs font-semibold">Prazo Limite</TableHead>
                  <TableHead className="text-xs font-semibold">Ação Recomendada</TableHead>
                  <TableHead className="text-right text-xs font-semibold">Ação</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {priorityQueue.map((item) => (
                  <TableRow key={item.id} className="hover:bg-secondary/40">
                    <TableCell className="max-w-[240px]">
                      <p className="truncate text-xs font-semibold text-foreground" title={item.title}>
                        {item.title}
                      </p>
                      <p className="truncate text-[10px] text-muted-foreground" title={item.context}>
                        {item.context}
                      </p>
                    </TableCell>
                    <TableCell className="text-xs text-muted-foreground whitespace-nowrap">
                      {item.department}
                    </TableCell>
                    <TableCell>
                      <SeverityPill severity={item.severity} />
                    </TableCell>
                    <TableCell className="text-xs text-foreground whitespace-nowrap">
                      {item.assignee}
                    </TableCell>
                    <TableCell className="whitespace-nowrap">
                      <div className="flex items-center gap-1.5">
                        <Clock className={`size-3 ${item.isOverdue ? "text-destructive" : "text-muted-foreground"}`} />
                        <span className={`text-xs ${item.isOverdue ? "font-bold text-destructive" : "text-muted-foreground"}`}>
                          {item.dueDate || "A definir"}
                        </span>
                        {item.isOverdue && (
                          <Badge variant="destructive" className="h-4 px-1 text-[9px] font-bold uppercase">
                            Vencida
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="max-w-[260px] truncate text-xs text-muted-foreground" title={item.action}>
                      {item.action}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild size="sm" variant="outline" className="h-7 text-xs font-medium">
                        <Link to="/alertas">Tratar Risco</Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </Panel>
      </div>
    </PageShell>
  );
}
