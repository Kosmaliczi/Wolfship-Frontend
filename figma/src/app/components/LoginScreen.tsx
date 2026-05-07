import { AlertCircle, Loader, LogIn, UserPlus } from 'lucide-react';
import { useState } from 'react';
import type { Role } from '../data';
import { authService } from '../services/apiClient';

interface LoginScreenProps {
  onLogin: (role: Role) => void;
}

const normalizeRole = (roles: string[] | undefined): Role => {
  const firstRole = roles?.[0]?.toUpperCase();
  if (firstRole === 'ROLE_ADMIN' || firstRole === 'ADMIN') return 'admin';
  if (firstRole === 'ROLE_COURIER' || firstRole === 'COURIER') return 'courier';
  return 'recipient';
};

const inputCls =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/35 backdrop-blur-xl transition focus:border-white/30 focus:outline-none disabled:opacity-50';

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const switchMode = (m: 'login' | 'register') => {
    setMode(m);
    setError('');
    setEmail('');
    setPassword('');
    setFirstName('');
    setLastName('');
    setConfirmPassword('');
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) { setError('Podaj email i hasło.'); return; }
    setLoading(true);
    try {
      const result = await authService.login(email, password);
      if (result) {
        onLogin(normalizeRole(result.user.roles));
      } else {
        setError('Logowanie nieudane. Sprawdź email i hasło.');
      }
    } catch {
      setError('Błąd logowania. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password || !firstName || !lastName) {
      setError('Uzupełnij wszystkie pola.');
      return;
    }
    if (password.length < 8) {
      setError('Hasło musi mieć co najmniej 8 znaków.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Hasła nie są identyczne.');
      return;
    }
    setLoading(true);
    try {
      const result = await authService.register(email, password, firstName, lastName);
      if (result) {
        onLogin(normalizeRole(result.user.roles));
      } else {
        setError('Rejestracja nieudana. Sprawdź dane lub użyj innego adresu email.');
      }
    } catch {
      setError('Błąd rejestracji. Spróbuj ponownie.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center pt-20 pb-8 px-4 sm:px-6 lg:px-8">
      <div className="w-full max-w-md">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-12">

          {/* Toggle */}
          <div className="mb-8 flex rounded-2xl border border-white/10 bg-black/40 p-1">
            {(['login', 'register'] as const).map((m) => (
              <button
                key={m}
                onClick={() => switchMode(m)}
                className={`flex-1 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                  mode === m ? 'bg-white text-black' : 'text-white/50 hover:text-white'
                }`}
              >
                {m === 'login' ? 'Logowanie' : 'Rejestracja'}
              </button>
            ))}
          </div>

          {mode === 'login' ? (
            <>
              <div className="mb-8 text-center">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <LogIn className="h-7 w-7 text-white" />
                </div>
                <h1 className="text-4xl font-semibold tracking-tight">Zaloguj się</h1>
                <p className="mt-3 text-white/60">Do systemu Wolfship</p>
              </div>

              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jan.kowalski@example.com"
                    disabled={loading}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Hasło</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={loading}
                    className={inputCls}
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-500 mt-0.5" />
                    <p className="text-xs text-red-500/80">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !email || !password}
                  className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><Loader className="h-4 w-4 animate-spin" />Logowanie…</>
                  ) : (
                    <><LogIn className="h-4 w-4" />Zaloguj się</>
                  )}
                </button>
              </form>

              <div className="mt-6 rounded-2xl border border-white/10 bg-black/40 p-4 text-center text-sm text-white/60">
                <div className="font-semibold text-white/80 mb-2">Demo credentials:</div>
                <div className="text-xs">Email: <span className="text-white/70">admin@wolfship.com</span></div>
                <div className="text-xs">Hasło: <span className="text-white/70">admin</span></div>
              </div>
            </>
          ) : (
            <>
              <div className="mb-8 text-center">
                <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <UserPlus className="h-7 w-7 text-white" />
                </div>
                <h1 className="text-4xl font-semibold tracking-tight">Zarejestruj się</h1>
                <p className="mt-3 text-white/60">Utwórz konto w systemie Wolfship</p>
              </div>

              <form onSubmit={handleRegister} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Imię</label>
                    <input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Jan"
                      disabled={loading}
                      className={inputCls}
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Nazwisko</label>
                    <input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Kowalski"
                      disabled={loading}
                      className={inputCls}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="jan.kowalski@example.com"
                    disabled={loading}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Hasło</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Minimum 8 znaków"
                    disabled={loading}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-[0.35em] text-white/45 mb-2">Potwierdź hasło</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={loading}
                    className={inputCls}
                  />
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 p-3">
                    <AlertCircle className="h-4 w-4 flex-shrink-0 text-red-500 mt-0.5" />
                    <p className="text-xs text-red-500/80">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading || !email || !password || !firstName || !lastName || !confirmPassword}
                  className="w-full rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform disabled:opacity-50 disabled:cursor-not-allowed enabled:hover:-translate-y-0.5 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <><Loader className="h-4 w-4 animate-spin" />Rejestracja…</>
                  ) : (
                    <><UserPlus className="h-4 w-4" />Utwórz konto</>
                  )}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
