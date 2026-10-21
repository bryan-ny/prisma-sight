import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Activity, ArrowUpRight, Database, Eye, ShieldCheck, RefreshCw } from "lucide-react";

import { dbClient } from "@/integrations/mysql/client";
import { PageShell, Panel, SeverityPill } from "@/components/prisma/PageShell";
import { trafficSeries } from "@/lib/prisma-data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const Route = createFileRoute("/_authenticated/monitoramento")({
  head: () => ({
    meta: [
      { title: "Monitoramento Contínuo — PRISMA ONE" },
      {
        name: "description",
        content:
          "Acompanhe 24h por dia o fluxo de dados, acessos e movimentações em sistemas e modelos de IA.",
      },
      { property: "og:title", content: "Monitoramento Contínuo — PRISMA ONE" },
      {
        property: "og:description",
        content: "Fluxo de dados, acessos e comportamentos suspeitos monitorados em tempo real.",
      },
    ],
  }),
  component: MonitoramentoPage,
});

function MonitoramentoPage() {
  const { data: dataSources = [], isLoading: loadingSources, refetch: refetchSources } = useQuery({
    queryKey: ["data-sources"],
    queryFn: async () => {
      const { data: authData } = await dbClient.auth.getUser();
      const userId = authData.user?.id || "demo-tenant-fallback";
      const rows = await dbClient.dataSources.list(userId);
      return rows;
    },
  });

  const { data: recentRisks = [] } = useQuery({
    queryKey: ["recent-risks"],
    queryFn: async () => {
      const { data: authData } = await dbClient.auth.getUser();
      const userId = authData.user?.id || "demo-tenant-fallback";
      const rows = await dbClient.risks.list({ userId, status: "pendente" });
      return rows.slice(0, 4);
    },
  });

  return (
    <PageShell
      title="Monitoramento Contínuo 24/7"
      subtitle="O PRISMA ONE observa o tráfego de dados pessoais e transações de IA em tempo real."
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetchSources()}
            className="gap-1.5 text-xs text-muted-foreground"
          >
            <RefreshCw className="size-3.5" /> Atualizar
          </Button>
          <Button asChild variant="default" size="sm" className="gap-1.5">
            <Link to="/alertas">
              Ver Fila de Alertas <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        </div>
      }
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <Panel
          className="lg:col-span-2 text-left"
          title="Fluxo de Dados nas Últimas 24 Horas"
          description="Volume trafegado e analisado hora a hora em busca de anomalias."
        >
          <div className="h-72 pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trafficSeries}>
                <defs>
                  <linearGradient id="flowGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.45} />
                    <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="var(--color-border)" vertical={false} />
                <XAxis
                  dataKey="hora"
                  stroke="var(--color-muted-foreground)"
                  fontSize={11}
                  interval={2}
                />
                <YAxis stroke="var(--color-muted-foreground)" fontSize={11} unit=" TB" width={52} />
                <Tooltip
                  contentStyle={{
                    background: "var(--color-popover)",
                    border: "1px solid var(--color-border)",
                    borderRadius: 10,
                    color: "var(--color-foreground)",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="var(--color-primary)"
                  strokeWidth={2.5}
                  fill="url(#flowGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Panel>

        <Panel
          className="text-left"
          title="Eventos Fora do Padrão"
          description="Detecções geradas pelo motor analítico e gravadas no MySQL."
        >
          {recentRisks.length === 0 ? (
            <p className="p-4 text-xs text-muted-foreground text-center">
              Nenhuma anomalia não tratada no momento.
            </p>
          ) : (
            <ul className="space-y-3">
              {recentRisks.map((a) => (
                <li
                  key={a.id}
                  className="rounded-xl border border-border/80 bg-background/50 p-3 space-y-1"
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs font-semibold text-foreground leading-snug">{a.title}</p>
                    <SeverityPill severity={a.severity} />
                  </div>
                  <p className="text-[11px] text-muted-foreground">
                    {a.context} · Responsável: {a.assignee}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      </div>

      <Panel
        className="mt-5 text-left"
        title="Fontes de Dados Monitoradas no MySQL"
        description="Conexão com ERPs, CRMs e bancos corporativos com status de integridade."
      >
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="border-b border-border/80 uppercase tracking-wider text-muted-foreground font-semibold">
                <th className="pb-3 pr-4">Fonte de Dados</th>
                <th className="pb-3 px-4">Categoria de Dados</th>
                <th className="pb-3 px-4 text-center">Volume</th>
                <th className="pb-3 px-4 text-center">Saúde</th>
                <th className="pb-3 pl-4 text-right">Status da Conexão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {dataSources.map((f) => (
                <tr key={f.id} className="hover:bg-secondary/30 transition-colors">
                  <td className="py-3.5 pr-4 font-semibold text-foreground">{f.name}</td>
                  <td className="py-3.5 px-4 text-muted-foreground">{f.category}</td>
                  <td className="py-3.5 px-4 text-center font-mono">{f.data_volume}</td>
                  <td className="py-3.5 px-4 text-center">
                    <Badge variant="outline" className="border-success/30 text-success bg-success/10 text-[10px]">
                      {f.health_score}% Íntegro
                    </Badge>
                  </td>
                  <td className="py-3.5 pl-4 text-right">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-success/30 bg-success/15 px-2.5 py-0.5 text-[10px] font-semibold text-success">
                      <span className="size-1.5 rounded-full bg-success animate-pulse" />
                      Ativo
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </PageShell>
  );
}
