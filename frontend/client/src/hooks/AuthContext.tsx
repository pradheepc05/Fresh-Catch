import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { User, AdminRole, UserRole, Supervisor, SupervisorModule } from '@fresh-catch/shared/types';
import { apiService, type AppScope, getTokenStorageKeys } from '@fresh-catch/api-client/apiService';

interface AuthContextType {
  user: User | null;
  role: UserRole;
  isAuthenticated: boolean;
  isInitializing: boolean;
  theme: 'light' | 'dark';
  supervisors: Supervisor[];
  activeSupervisor: Supervisor | null;
  toggleTheme: () => void;
  setUserAndToken: (userData: User, token: string, refreshToken?: string) => void;
  logout: () => void;
  hasPermission: (allowedRoles: AdminRole[]) => boolean;
  hasModulePermission: (moduleKey: SupervisorModule) => boolean;
  refreshProfile: () => Promise<void>;
  // Legacy no-op signatures kept for component compatibility
  login: (email: string, role: UserRole, supervisorId?: string) => void;
  switchRole: (newRole: AdminRole) => void;
  addSupervisor: (sup: Omit<Supervisor, 'id' | 'createdDate'>) => Supervisor;
  updateSupervisor: (sup: Supervisor) => void;
  deleteSupervisor: (id: string) => void;
  switchSupervisorSession: (supId: string | null) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function isCanonicalRoleAllowed(role: unknown, allowed?: Array<'ADMIN' | 'SUPERVISOR' | 'CUSTOMER'>): boolean {
  if (!allowed || allowed.length === 0) return true;
  const r = String(role || '').toUpperCase();
  return allowed.includes(r as any);
}

export const AuthProvider: React.FC<{
  children: React.ReactNode;
  scope?: AppScope;
  allowedRoles?: Array<'ADMIN' | 'SUPERVISOR' | 'CUSTOMER'>;
}> = ({ children, scope = 'client', allowedRoles }) => {
  const appScope: AppScope = scope === 'admin' || scope === 'supervisor' ? scope : 'client';
  const keys = getTokenStorageKeys(appScope);
  apiService.setScope(appScope);

  const [user, setUser] = useState<User | null>(null);
  const [isInitializing, setIsInitializing] = useState<boolean>(true);
  const [supervisors, setSupervisors] = useState<Supervisor[]>([]);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'dark';
    return (localStorage.getItem(`fc_${scope}_theme`) as 'light' | 'dark') || (scope === 'client' ? 'light' : 'dark');
  });

  const clearSession = useCallback(() => {
    setUser(null);
    apiService.clearTokens();
  }, []);

  const refreshProfile = useCallback(async () => {
    apiService.setScope(appScope);
    const token = apiService.getAccessToken();
    if (!token) {
      setUser(null);
      return;
    }
    try {
      const res = await apiService.getProfile();
      if (res.success && res.user && isCanonicalRoleAllowed(res.user.role, allowedRoles)) {
        setUser(res.user);
        localStorage.setItem(keys.user, JSON.stringify(res.user));
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    }
  }, [scope, allowedRoles, keys.user, clearSession]);

  // Verify existing JWT against backend on mount — NEVER auto-login without a valid token
  useEffect(() => {
    let active = true;
    const init = async () => {
      apiService.setScope(appScope);
      const token = apiService.getAccessToken();
      if (!token) {
        if (active) setIsInitializing(false);
        return;
      }
      try {
        const res = await apiService.getProfile();
        if (!active) return;
        if (res.success && res.user && isCanonicalRoleAllowed(res.user.role, allowedRoles)) {
          setUser(res.user);
          localStorage.setItem(keys.user, JSON.stringify(res.user));
        } else {
          clearSession();
        }
      } catch {
        if (active) clearSession();
      } finally {
        if (active) setIsInitializing(false);
      }
    };
    void init();
    return () => {
      active = false;
    };
  }, [scope, keys.user, clearSession]);

  // Listen for session expiration events dispatched by apiService on 401
  useEffect(() => {
    const onExpired = (event: Event) => {
      const detail = (event as CustomEvent).detail;
      if (!detail || detail.scope === scope) {
        setUser(null);
      }
    };
    window.addEventListener('fc:session-expired', onExpired);
    return () => window.removeEventListener('fc:session-expired', onExpired);
  }, [scope]);

  useEffect(() => {
    localStorage.setItem(`fc_${scope}_theme`, theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme, scope]);

  const role: UserRole = (user?.role as UserRole) || 'User';

  const toggleTheme = () => setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));

  const setUserAndToken = (userData: User, token: string, refreshToken?: string) => {
    apiService.setScope(appScope);
    apiService.setTokens(token, refreshToken);
    setUser(userData);
    localStorage.setItem(keys.user, JSON.stringify(userData));
  };

  const logout = () => {
    apiService.setScope(appScope);
    void apiService.logout();
    setUser(null);
    localStorage.removeItem(keys.user);
  };

  const hasPermission = (allowed: AdminRole[]) => {
    const r = String(user?.role || '').toUpperCase();
    if (r === 'ADMIN') return true;
    return allowed.map((x) => x.toUpperCase()).includes(r);
  };

  const hasModulePermission = (moduleKey: SupervisorModule): boolean => {
    const r = String(user?.role || '').toUpperCase();
    if (r === 'ADMIN') return true;
    if (r === 'SUPERVISOR') {
      return ['dashboard', 'orders', 'inventory', 'reports', 'notifications'].includes(moduleKey);
    }
    return false;
  };

  // Disabled client-side role impersonation for security
  const login = () => {
    console.warn('Direct client-side login() without backend verification is disabled.');
  };
  const switchRole = () => {
    console.warn('Client-side role switching is disabled. Authenticate via the appropriate portal.');
  };
  const addSupervisor = (supData: Omit<Supervisor, 'id' | 'createdDate'>): Supervisor => {
    const newSup: Supervisor = {
      ...supData,
      id: `SUP-FC-${Date.now().toString().slice(-4)}`,
      createdDate: new Date().toISOString().split('T')[0],
    };
    setSupervisors((prev) => [newSup, ...prev]);
    return newSup;
  };
  const updateSupervisor = (updated: Supervisor) => {
    setSupervisors((prev) => prev.map((s) => (s.id === updated.id ? updated : s)));
  };
  const deleteSupervisor = (id: string) => {
    setSupervisors((prev) => prev.filter((s) => s.id !== id));
  };
  const switchSupervisorSession = () => {
    console.warn('Supervisor session impersonation is disabled.');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role,
        isAuthenticated: Boolean(user),
        isInitializing,
        theme,
        supervisors,
        activeSupervisor: null,
        toggleTheme,
        setUserAndToken,
        logout,
        hasPermission,
        hasModulePermission,
        refreshProfile,
        login,
        switchRole,
        addSupervisor,
        updateSupervisor,
        deleteSupervisor,
        switchSupervisorSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
