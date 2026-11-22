import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Lock,
  Mail,
  AlertCircle,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Users
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const { login, switchUser, users } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('Password@123');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const result = await login(email, password);
      if (result.success) {
        const loggedUser = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        redirectUser(loggedUser?.participantType);
      } else {
        setError(result.message || 'Login failed. Please verify credentials.');
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred during login.');
    } finally {
      setLoading(false);
    }
  };

  const handleQuickLogin = (participantId: string) => {
    const target = users.find(u => u.participantId === participantId);
    if (target) {
      switchUser(participantId);
      redirectUser(target.participantType);
    }
  };

  const redirectUser = (role?: string) => {
    if (role === 'super_admin') navigate('/admin');
    else if (role === 'manufacturer') navigate('/manufacturer');
    else if (role === 'farmer') navigate('/farmer');
    else navigate('/dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col justify-center py-6 sm:py-12 px-0 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link to="/" className="inline-flex items-center gap-2 mb-4 group">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-brand-dark flex items-center justify-center font-black text-2xl text-white shadow-md group-hover:scale-105 transition-transform">
            V
          </div>
        </Link>
        <h2 className="text-2xl sm:text-3xl font-black text-slate-900 px-4 break-words tracking-tight">
          Vanguard Supply Chain
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Sign in to your verified participant account
        </p>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-xl px-4">
        <div className="bg-white py-6 px-4 sm:py-8 sm:px-6 shadow-xl rounded-2xl sm:px-10 border border-slate-200">
          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-sm flex items-start gap-3">
              <AlertCircle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Access Notice:</p>
                <p className="text-sm mt-0.5 break-words">{error}</p>
              </div>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Email Address
              </label>
              <div className="relative">
                <input
                  type="email" autoComplete="email" inputMode="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. admin@vanfert.com"
                  className="w-full pl-10 pr-4 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                />
                <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password" autoComplete="current-password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 h-12 bg-slate-50 border border-slate-300 rounded-xl text-base sm:text-sm focus:ring-2 focus:ring-brand focus:border-brand"
                />
                <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] py-3 active:scale-[0.98] bg-brand hover:bg-brand-medium text-white font-bold text-sm rounded-xl transition-all shadow-md hover:shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {loading ? 'Authenticating...' : 'Sign In to Dashboard'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Quick Demo Login Preset Buttons */}
          <div className="mt-8 pt-6 border-t border-slate-100">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-3">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>One-Click Role Selection (Evaluation Mode):</span>
            </div>

            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2 text-xs">
              <button
                type="button"
                onClick={() => handleQuickLogin('PART-ADM-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-emerald-500 rounded-xl hover:bg-emerald-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">1. Super Admin</p>
                <p className="text-xs text-slate-500 truncate">admin@vanfert.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('PART-MAN-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-emerald-500 rounded-xl hover:bg-emerald-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">2. Manufacturer</p>
                <p className="text-xs text-slate-500 truncate">plant@vanfert.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('PART-DIS-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-blue-500 rounded-xl hover:bg-blue-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">3. Distributor</p>
                <p className="text-xs text-slate-500 truncate">distributor@greenvalley.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('PART-SUB-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-amber-500 rounded-xl hover:bg-amber-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">4. Sub-Distributor</p>
                <p className="text-xs text-slate-500 truncate">logistics@indusfarm.pk</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('PART-DEA-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-purple-500 rounded-xl hover:bg-purple-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">5. Dealer / Retailer</p>
                <p className="text-xs text-slate-500 truncate">dealer@kissansahulat.com</p>
              </button>

              <button
                type="button"
                onClick={() => handleQuickLogin('PART-FAR-001')}
                className="p-3 min-h-[56px] active:bg-slate-100 text-left border border-slate-200 hover:border-lime-500 rounded-xl hover:bg-lime-50/60 transition-colors"
              >
                <p className="font-bold text-slate-800">6. Farmer (Tariq)</p>
                <p className="text-xs text-slate-500 truncate">farmer.tariq@gmail.com</p>
              </button>
            </div>
          </div>

          {/* Registration link */}
          <div className="mt-6 text-center text-sm text-slate-600">
            <span>Don't have an account yet? </span>
            <Link to="/register" className="font-bold text-brand hover:underline">
              Register as New Participant
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
