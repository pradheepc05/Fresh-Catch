import React, { useState } from 'react';
import { Lock, Mail, ShieldCheck, ArrowRight, AlertCircle, RefreshCw, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@client/hooks/AuthContext';
import { apiService } from '@fresh-catch/api-client/apiService';

const IS_DEV = Boolean((import.meta as any).env?.DEV);

export const AdminLoginView: React.FC = () => {
  const { setUserAndToken } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email.trim() || !password.trim()) {
      setErrorMessage('Please enter both Admin email and password.');
      return;
    }

    setIsLoading(true);
    try {
      apiService.setScope('admin');
      const res = await apiService.adminLogin({ email: email.trim(), password });
      if (res.success && res.user && String(res.user.role).toUpperCase() === 'ADMIN') {
        setSuccessMessage('Authenticated as ADMIN. Loading control panel...');
        setUserAndToken(res.user, res.token, res.refreshToken);
      } else {
        setErrorMessage('Access denied. This portal is restricted strictly to ADMIN accounts.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Authentication failed. Verify your Admin credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-slate-950 bg-[radial-gradient(ellipse_80%_80%_at_50%_-20%,rgba(231,24,11,0.28),rgba(255,255,255,0))] p-4">
      <div className="w-full max-w-md bg-slate-900/95 backdrop-blur-xl border border-slate-800 rounded-3xl p-7 sm:p-8 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-white p-1 shadow-lg shadow-[#E7180B]/20 overflow-hidden">
            <img
              src="/fresh-catch-logo.webp"
              alt="Fresh Catch Seafood"
              className="w-full h-full object-contain"
            />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-white">
            FRESH CATCH <span className="text-[#E7180B]">ADMIN</span>
          </h1>
          <p className="text-xs font-semibold text-slate-400">
            Executive Administration Portal • Port 1000
          </p>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E7180B]/15 border border-[#E7180B]/30 text-[#ff6b61] text-[10px] font-black uppercase tracking-wider">
            <ShieldCheck className="w-3.5 h-3.5" />
            ADMIN Role Required
          </span>
        </div>

        {errorMessage && (
          <div className="bg-rose-950/80 border border-rose-500/50 p-3 rounded-2xl flex items-start gap-2.5 text-xs text-rose-200">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-950/80 border border-emerald-500/50 p-3 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-200">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{successMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-slate-300 mb-1.5">Admin Email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@freshcatch.com"
                autoComplete="username"
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#E7180B]/60 font-medium"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                className="w-full pl-9 pr-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#E7180B]/60 font-medium"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full py-3.5 rounded-xl bg-[#E7180B] hover:bg-[#c01308] text-white font-extrabold text-xs shadow-lg shadow-[#E7180B]/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Verifying Admin Credentials...</span>
              </>
            ) : (
              <>
                <span>Sign In to Admin Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        {IS_DEV && (
          <div className="bg-slate-950/90 border border-slate-800 rounded-2xl p-3.5 text-[11px] space-y-1.5">
            <p className="font-black text-amber-400 uppercase tracking-wider text-[10px]">
              Local Development Demo Credentials
            </p>
            <p className="text-slate-300 font-mono">Email: admin@freshcatch.com</p>
            <p className="text-slate-300 font-mono">Password: configured in backend .env (DEMO_ADMIN_PASSWORD)</p>
            <button
              type="button"
              onClick={() => setEmail('admin@freshcatch.com')}
              className="text-[10px] font-bold text-[#ff6b61] hover:underline cursor-pointer pt-0.5"
            >
              Fill demo email
            </button>
          </div>
        )}

        <p className="text-center text-[10px] text-slate-500 font-mono">
          Audience: fresh-catch-admin • scrypt • Role-Enforced JWT
        </p>
      </div>
    </div>
  );
};
