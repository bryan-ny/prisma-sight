import { useState, useEffect } from "react";
import { createFileRoute, Outlet, redirect, useNavigate, Link } from "@tanstack/react-router";
import { Bell, HelpCircle, LogOut, ShieldCheck } from "lucide-react";

import { AppSidebar } from "@/components/prisma/AppSidebar";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { alerts } from "@/lib/prisma-data";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: () => {
    if (typeof window !== "undefined") {
      const hasToken = Boolean(localStorage.getItem("prisma_sight_auth_token"));
      const isLegacyAuth = localStorage.getItem("isAuthenticated") === "true";
      const hasUser = Boolean(localStorage.getItem("prisma_sight_auth_user"));
      if (!hasToken && !isLegacyAuth && !hasUser) {
        throw redirect({ to: "/login", replace: true });
      }
    }
    return {};
  },
  component: AuthenticatedLayout,
});

function AuthenticatedLayout() {
  const navigate = useNavigate();
  const [helpOpen, setHelpOpen] = useState(false);
  const [userCompany, setUserCompany] = useState<string>("Empresa Corporativa");
  const [userEmail, setUserEmail] = useState<string>("dpo@empresa.com.br");

  useEffect(() => {
    const loadProfile = () => {
      if (typeof window !== "undefined") {
        try {
          const profile = localStorage.getItem("prisma_sight_company_profile");
          if (profile) {
            const parsed = JSON.parse(profile);
            if (parsed.tradeName) setUserCompany(parsed.tradeName);
            if (parsed.dpoEmail) setUserEmail(parsed.dpoEmail);
            return;
          }
          const u = localStorage.getItem("prisma_sight_auth_user");
          if (u) {
            const parsed = JSON.parse(u);
            if (parsed.user_metadata?.company_name) {
              setUserCompany(parsed.user_metadata.company_name);
            }
            if (parsed.email) setUserEmail(parsed.email);
            return;
          }
        } catch {}
        const storedCompany = localStorage.getItem("userCompany");
        if (storedCompany) setUserCompany(storedCompany);
        const storedEmail = localStorage.getItem("userEmail");
        if (storedEmail) setUserEmail(storedEmail);
      }
    };

    loadProfile();
    window.addEventListener("companyProfileUpdated", loadProfile);
    window.addEventListener("storage", loadProfile);
    return () => {
      window.removeEventListener("companyProfileUpdated", loadProfile);
      window.removeEventListener("storage", loadProfile);
    };
  }, []);

  const initials = userCompany.slice(0, 2).toUpperCase();
  const pendingAlerts = alerts.filter((a) => a.status === "pendente");

  function handleSignOut() {
    if (typeof window !== "undefined") {
      localStorage.removeItem("isAuthenticated");
      localStorage.removeItem("userCompany");
      localStorage.removeItem("userEmail");
      localStorage.removeItem("prisma_sight_auth_token");
      localStorage.removeItem("prisma_sight_auth_user");
    }
    navigate({ to: "/login", replace: true });
  }


  return (
    <SidebarProvider>
      <div className="flex min-h-screen w-full bg-background">
        <AppSidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Header */}
          <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b border-border bg-background/85 px-4 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <SidebarTrigger aria-label="Alternar menu lateral" />
              <span className="hidden md:inline-block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Painel Corporativo
              </span>
            </div>

            <div className="flex items-center gap-3 sm:gap-4">
              {/* Notifications Popover */}
              <Popover>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label={`Alertas e Notificações — ${pendingAlerts.length} pendentes`}
                    className="relative grid size-9 place-items-center rounded-lg border border-border/60 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
                  >
                    <Bell className="size-4" />
                    {pendingAlerts.length > 0 && (
                      <span className="absolute -right-1 -top-1 flex size-4 items-center justify-center rounded-full bg-destructive text-[9px] font-bold text-destructive-foreground">
                        {pendingAlerts.length}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
                <PopoverContent align="end" className="w-80 p-0 shadow-lg">
                  <div className="flex items-center justify-between border-b border-border p-3">
                    <p className="text-xs font-semibold uppercase tracking-wide">
                      Alertas Recentes ({pendingAlerts.length})
                    </p>
                    <Link
                      to="/alertas"
                      className="text-xs font-medium text-primary hover:underline"
                    >
                      Ver todos
                    </Link>
                  </div>
                  <ul className="divide-y divide-border/60 max-h-64 overflow-y-auto">
                    {pendingAlerts.length === 0 ? (
                      <li className="p-4 text-xs text-center text-muted-foreground">
                        Nenhum alerta pendente no momento.
                      </li>
                    ) : (
                      pendingAlerts.slice(0, 3).map((alert) => (
                        <li key={alert.id} className="p-3 text-xs hover:bg-secondary/40">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-foreground truncate">
                              {alert.title}
                            </span>
                            <span
                              className={`text-[9px] font-bold uppercase rounded px-1.5 py-0.5 ${
                                alert.severity === "alto"
                                  ? "bg-destructive/20 text-destructive"
                                  : "bg-warning/20 text-warning"
                              }`}
                            >
                              {alert.severity}
                            </span>
                          </div>
                          <p className="mt-1 text-muted-foreground">{alert.context}</p>
                        </li>
                      ))
                    )}
                  </ul>
                </PopoverContent>
              </Popover>

              {/* Help Dialog Button */}
              <button
                type="button"
                onClick={() => setHelpOpen(true)}
                aria-label="Central de Ajuda e Suporte LGPD"
                className="grid size-9 place-items-center rounded-lg border border-border/60 text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
              >
                <HelpCircle className="size-4" />
              </button>

              {/* Company Info */}
              <Link
                to="/perfil-empresa"
                className="flex items-center gap-2.5 pl-1 rounded-lg p-1 transition-colors hover:bg-secondary/70 group"
                title="Editar Perfil da Empresa"
              >
                <div
                  className="flex size-8 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-primary-foreground shadow-xs group-hover:scale-105 transition-transform"
                  style={{ backgroundImage: "var(--gradient-primary)" }}
                  aria-hidden="true"
                >
                  {initials}
                </div>
                <div className="hidden leading-tight sm:block text-left">
                  <p className="max-w-[160px] truncate text-xs font-semibold text-foreground group-hover:text-primary transition-colors">
                    {userCompany}
                  </p>
                  <p className="text-[10px] text-muted-foreground">Responsável LGPD / DPO</p>
                </div>
              </Link>

              {/* Logout Button */}
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-destructive hover:border-destructive/40"
                aria-label="Sair da plataforma"
              >
                <LogOut className="size-3.5" />
                <span className="hidden sm:inline">Sair</span>
              </Button>
            </div>
          </header>

          {/* Page Content */}
          <main className="flex-1 pb-10">
            <Outlet />
          </main>
        </div>
      </div>

      {/* Help Dialog Modal */}
      <Dialog open={helpOpen} onOpenChange={setHelpOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-primary" />
              Suporte & Governança — PRISMA ONE
            </DialogTitle>
            <DialogDescription>
              Centro de assistência técnica e suporte para DPOs e equipes de compliance.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-sm text-muted-foreground">
            <div className="rounded-xl border border-border p-3.5 bg-secondary/40 space-y-1">
              <p className="font-semibold text-foreground text-xs uppercase tracking-wide">
                Conformidade com a LGPD (Lei 13.709/2018)
              </p>
              <p className="text-xs">
                O PRISMA ONE audita fluxos de dados, bases legais, consentimentos e direitos de
                titulares em tempo real.
              </p>
            </div>

            <div className="space-y-2 text-xs">
              <p className="font-semibold text-foreground">Canais de Atendimento:</p>
              <ul className="space-y-1">
                <li>• E-mail: suporte@prismaone.com.br</li>
                <li>• Suporte DPO: atendimento em até 4h úteis</li>
                <li>• Base de Conhecimento e Modelos de Políticas inclusos</li>
              </ul>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </SidebarProvider>
  );
}
