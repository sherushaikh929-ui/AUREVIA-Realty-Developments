import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Database, Lock, ShieldCheck } from 'lucide-react';
import { dataService } from '../../services/dataService';
import { SEOHead } from '../../components/common/SEOHead';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const mode = dataService.getBackendMode();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [operatorName, setOperatorName] = useState('Aurevia Advisory Director');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dataService.getAdminSession().then((session) => {
      if (session) navigate('/admin', { replace: true });
    });
  }, [navigate]);

  const handleSupabaseLogin = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res = await dataService.signInWithSupabase(email.trim(), password);
    setLoading(false);
    if (res.error) {
      setError(res.error);
      return;
    }
    navigate('/admin');
  };

  const handleDemoSandbox = async () => {
    await dataService.enterDemoAdminSession(operatorName.trim() || 'Demo Director');
    navigate('/admin');
  };

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#101216] px-5 py-12">
      <SEOHead
        title="Staff CRM Portal Login"
        description="Protected administrative login for AUREVIA Realty & Developments."
        canonicalPath="/admin/login"
      />

      <div className="mx-auto w-full max-w-md">
        <Link
          to="/"
          className="mb-8 inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A5A5A5] hover:text-[#C8A96E]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Return to Public Site</span>
        </Link>

        <div className="border border-[#C8A96E]/35 bg-[#191D24] p-8 sm:p-10">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center border border-[#C8A96E]/60 bg-[#101216]">
              <Lock className="h-4 w-4 text-[#C8A96E]" />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-[0.26em] text-[#C8A96E]">
                AUREVIA Internal CRM
              </p>
              <h1 className="font-serif text-2xl text-[#F5F1E8]">Executive Portal Sign-In</h1>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 border border-[#F5F1E8]/10 bg-[#101216] px-3.5 py-2.5 text-xs text-[#A5A5A5]">
            <Database className="h-4 w-4 shrink-0 text-[#C8A96E]" />
            <span>
              Backend Mode:{' '}
              <strong className="text-[#F5F1E8]">
                {mode === 'supabase'
                  ? 'Supabase PostgreSQL + Auth Connected'
                  : 'Local Demo Sandbox (Supabase Env Not Set)'}
              </strong>
            </span>
          </div>

          {mode === 'supabase' ? (
            <form onSubmit={handleSupabaseLogin} className="mt-6 space-y-4">
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                  Staff Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                  Password
                </label>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                />
              </div>
              {error && <p className="text-xs text-rose-400">{error}</p>}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#C8A96E] py-3 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493]"
              >
                {loading ? 'Authenticating...' : 'Sign In via Supabase Auth'}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-[#A5A5A5]">
                No Supabase project credentials (`VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`)
                are configured in `.env`. You can evaluate the full CRM, project CMS, and analytics
                in isolated local browser sandbox mode.
              </p>

              <div>
                <label className="block text-[11px] uppercase tracking-[0.16em] text-[#A5A5A5]">
                  Sandbox Operator Name
                </label>
                <input
                  type="text"
                  value={operatorName}
                  onChange={(e) => setOperatorName(e.target.value)}
                  className="mt-1.5 w-full border border-[#F5F1E8]/15 bg-[#101216] px-3.5 py-2.5 text-sm text-[#F5F1E8] focus:border-[#C8A96E] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={handleDemoSandbox}
                className="flex w-full items-center justify-center gap-2 bg-[#C8A96E] py-3.5 text-xs font-semibold uppercase tracking-[0.22em] text-[#101216] hover:bg-[#DEC493]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Enter Demo CRM Sandbox</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
