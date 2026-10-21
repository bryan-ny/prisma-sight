import {
  registerUserFn,
  loginUserFn,
  getCurrentUserFn,
  getProfileFn,
  updateProfileFn,
  getAnalysesFn,
  createAnalysisFn,
  resetPasswordForEmailFn,
  getDashboardOverviewFn,
  getRisksFn,
  updateRiskStatusFn,
  getDataSourcesFn,
  getComplianceControlsFn,
  updateControlProgressFn,
  getAiModelsFn,
  type AuthUser,
  type ProfileData,
  type AnalysisItem,
  type DashboardOverviewData,
  type RiskIncidentItem,
  type DataSourceItem,
  type ComplianceControlItem,
  type AiModelItem,
} from "./server-functions";

const TOKEN_STORAGE_KEY = "prisma_sight_auth_token";
const USER_STORAGE_KEY = "prisma_sight_auth_user";

type AuthListener = (event: "SIGNED_IN" | "SIGNED_OUT" | "INITIAL_SESSION", session: { user: AuthUser; token: string } | null) => void;
const authListeners = new Set<AuthListener>();

function notifyAuthListeners(event: "SIGNED_IN" | "SIGNED_OUT" | "INITIAL_SESSION", session: { user: AuthUser; token: string } | null) {
  authListeners.forEach((listener) => {
    try {
      listener(event, session);
    } catch (e) {
      console.error("[AuthListener] Erro ao notificar:", e);
    }
  });
}

function getStoredToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

function getStoredUser(): AuthUser | null {
  if (typeof window === "undefined") return null;
  const raw = localStorage.getItem(USER_STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function setStoredSession(token: string | null, user: AuthUser | null) {
  if (typeof window === "undefined") return;
  if (token && user) {
    localStorage.setItem(TOKEN_STORAGE_KEY, token);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(user));
  } else {
    localStorage.removeItem(TOKEN_STORAGE_KEY);
    localStorage.removeItem(USER_STORAGE_KEY);
  }
}

/**
 * Cliente unificado da integração MySQL para a aplicação
 */
export const dbClient = {
  auth: {
    async signInWithPassword({ email, password }: { email: string; password: string }) {
      try {
        const result = await loginUserFn({ data: { email, password } });
        setStoredSession(result.token, result.user);
        notifyAuthListeners("SIGNED_IN", { user: result.user, token: result.token });
        return { data: { user: result.user, session: result }, error: null };
      } catch (err) {
        return { data: { user: null, session: null }, error: err };
      }
    },

    async signUp({
      email,
      password,
      options,
    }: {
      email: string;
      password: string;
      options?: {
        data?: {
          company_name?: string;
          cnpj?: string | null;
          sector?: string | null;
        };
      };
    }) {
      try {
        const company_name = options?.data?.company_name || "";
        const cnpj = options?.data?.cnpj || null;
        const sector = options?.data?.sector || null;

        const result = await registerUserFn({
          data: {
            email,
            password,
            company_name,
            cnpj,
            sector,
          },
        });

        setStoredSession(result.token, result.user);
        notifyAuthListeners("SIGNED_IN", { user: result.user, token: result.token });
        return { data: { user: result.user, session: result }, error: null };
      } catch (err) {
        return { data: { user: null, session: null }, error: err };
      }
    },

    async signOut() {
      setStoredSession(null, null);
      notifyAuthListeners("SIGNED_OUT", null);
      return { error: null };
    },

    async getSession() {
      const token = getStoredToken();
      const cachedUser = getStoredUser();

      if (!token) {
        return { data: { session: null }, error: null };
      }

      try {
        const { user } = await getCurrentUserFn({ data: { token } });
        if (user) {
          setStoredSession(token, user);
          return { data: { session: { token, user } }, error: null };
        } else {
          setStoredSession(null, null);
          return { data: { session: null }, error: null };
        }
      } catch {
        if (cachedUser) {
          return { data: { session: { token, user: cachedUser } }, error: null };
        }
        return { data: { session: null }, error: null };
      }
    },

    async getUser() {
      const { data } = await this.getSession();
      return {
        data: { user: data.session?.user ?? null },
        error: data.session?.user ? null : new Error("Não autenticado"),
      };
    },

    async resetPasswordForEmail(email: string) {
      try {
        await resetPasswordForEmailFn({ data: { email } });
        return { data: { success: true }, error: null };
      } catch (err) {
        return { data: null, error: err };
      }
    },

    async signInWithOAuth({ provider }: { provider: string }) {
      console.log(`[Auth] Login OAuth solicitado para provedor: ${provider}`);
      return { data: null, error: new Error(`Autenticação ${provider} via MySQL requer configuração de chaves OAuth corporativas. Utilize o login padrão por e-mail e senha corporativos.`) };
    },

    onAuthStateChange(callback: AuthListener) {
      authListeners.add(callback);
      const token = getStoredToken();
      const user = getStoredUser();
      if (token && user) {
        callback("INITIAL_SESSION", { token, user });
      }

      return {
        data: {
          subscription: {
            unsubscribe: () => {
              authListeners.delete(callback);
            },
          },
        },
      };
    },
  },

  profiles: {
    async get(userId: string): Promise<ProfileData | null> {
      if (!userId) return null;
      return await getProfileFn({ data: { userId } });
    },

    async update(userId: string, data: { company_name: string; cnpj?: string | null; sector?: string | null }) {
      return await updateProfileFn({
        data: {
          userId,
          company_name: data.company_name,
          cnpj: data.cnpj || null,
          sector: data.sector || null,
        },
      });
    },
  },

  analyses: {
    async list(userId: string, limit = 50): Promise<AnalysisItem[]> {
      if (!userId) return [];
      return await getAnalysesFn({ data: { userId, limit } });
    },

    async create(data: {
      userId: string;
      source: string;
      scope: string;
      status?: string;
      records_scanned: number;
      compliance_score: number;
      risks_found: number;
      findings: any[];
    }) {
      return await createAnalysisFn({ data });
    },
  },

  dashboard: {
    async getOverview(params: { userId?: string; period?: string; department?: string }): Promise<DashboardOverviewData | null> {
      return await getDashboardOverviewFn({ data: params });
    },
  },

  risks: {
    async list(params: { userId?: string; status?: string; severity?: string; department?: string }): Promise<RiskIncidentItem[]> {
      return await getRisksFn({ data: params });
    },

    async updateStatus(params: { userId: string; riskId: string; status: "pendente" | "reconhecido" | "resolvido" }) {
      return await updateRiskStatusFn({ data: params });
    },
  },

  dataSources: {
    async list(userId?: string): Promise<DataSourceItem[]> {
      return await getDataSourcesFn({ data: userId ? { userId } : {} });
    },
  },

  compliance: {
    async list(userId?: string): Promise<ComplianceControlItem[]> {
      return await getComplianceControlsFn({ data: userId ? { userId } : {} });
    },

    async updateProgress(params: { userId: string; controlId: string; progress: number; status?: string }) {
      return await updateControlProgressFn({ data: params });
    },
  },

  aiModels: {
    async list(userId?: string): Promise<AiModelItem[]> {
      return await getAiModelsFn({ data: userId ? { userId } : {} });
    },
  },
};

