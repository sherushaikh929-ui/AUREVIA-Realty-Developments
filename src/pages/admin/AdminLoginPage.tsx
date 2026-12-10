import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Database, ExternalLink, Lock, ShieldCheck } from 'lucide-react';
import { dataService, type BackendMode } from '../../services/dataService';
import { SEOHead } from '../../components/common/SEOHead';

export function AdminLoginPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<BackendMode>(() => dataService.getBackendMode());
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [operatorName, setOperatorName] = useState('Aurevia Advisory Director');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    dataService.detectBackendMode().then(setMode);
    dataService.getAdminSession().then((session) => {
      if (session) navigate('/admin', { replace: true });
    });
  }, [navigate]);

  const handleAuthSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const res =
      mode === 'supabase'
        ? await dataService.signInWithSupabase(email.trim(), password)
        : await dataService.signInWithRestApi(email.trim(), password);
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

  const modeLabel =
    mode === 'supabase'
      ? 'Supabase PostgreSQL + Auth Connected'
      : mode === 'rest-api'
        ? 'Live Express REST API + Database Connected'
        : 'Local Demo Sandbox (Backend API Offline)';

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#101216] px-5 py-12">
      <SEOHead
        title="Staff CRM Portal Login"
        description="Protected administrative login for AUREVIA Realty & Developments."
        canonicalPath="/admin/login"
      />

      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#A5A5A5] hover:text-[#C8A96E]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Return to Public Site</span>
          </Link>

          {mode === 'rest-api' && (
            <a
              href="/api/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-xs uppercase tracking-[0.16em] text-[#C8A96E] hover:underline"
            >
              <span>API Docs</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          )}
        </div>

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
              Backend Mode: <strong className="text-[#F5F1E8]">{modeLabel}</strong>
            </span>
          </div>

          {mode === 'supabase' || mode === 'rest-api' ? (
            <form onSubmit={handleAuthSubmit} className="mt-6 space-y-4">
              {mode === 'rest-api' && (
                <p className="text-[11px] leading-relaxed text-[#A5A5A5]">
                  Sign in with your seeded staff account configured in{' '}
                  <code className="text-[#C8A96E]">server/.env</code> (or{' '}
                  <code className="text-[#C8A96E]">server/.env.example</code> for local dev).
                </p>
              )}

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
                {loading
                  ? 'Authenticating...'
                  : mode === 'supabase'
                    ? 'Sign In via Supabase Auth'
                    : 'Sign In to Backend API'}
              </button>
            </form>
          ) : (
            <div className="mt-6 space-y-4">
              <p className="text-xs leading-relaxed text-[#A5A5A5]">
                Neither the Express REST API nor Supabase environment credentials were detected.
                You can evaluate the CRM in isolated browser sandbox mode or start the backend
                server with <code className="text-[#C8A96E]">npm run dev</code> inside{' '}
                <code className="text-[#C8A96E]">server/</code>.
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
