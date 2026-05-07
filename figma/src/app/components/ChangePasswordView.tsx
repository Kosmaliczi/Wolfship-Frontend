import { AlertCircle, KeyRound } from 'lucide-react';
import { useState } from 'react';
import { authService } from '../services/apiClient';

interface ChangePasswordViewProps {
  email: string;
  onSuccess: () => void;
}

const inputCls =
  'w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/35 backdrop-blur-xl transition focus:border-white/30 focus:outline-none disabled:opacity-50';

export function ChangePasswordView({ email, onSuccess }: ChangePasswordViewProps) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (newPassword.length < 8) {
      setError('Nowe hasło musi mieć minimum 8 znaków.');
      return;
    }
    if (newPassword !== confirm) {
      setError('Hasła nie są identyczne.');
      return;
    }
    if (newPassword === currentPassword) {
      setError('Nowe hasło nie może być takie samo jak tymczasowe.');
      return;
    }

    setLoading(true);
    const ok = await authService.changePassword(email, currentPassword, newPassword);
    setLoading(false);

    if (ok) {
      onSuccess();
    } else {
      setError('Zmiana hasła nie powiodła się. Sprawdź hasło tymczasowe z maila.');
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-8 pt-20">
      <div className="w-full max-w-md">
        <div className="rounded-[2rem] border border-white/10 bg-white/5 p-8 shadow-2xl shadow-black/40 backdrop-blur-xl sm:p-12">
          <div className="mb-8 text-center">
            <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-500/30 bg-amber-500/15">
              <KeyRound className="h-7 w-7 text-amber-300" />
            </div>
            <h1 className="text-3xl font-semibold tracking-tight">Zmiana hasła</h1>
            <p className="mt-3 text-sm text-white/60">
              Twoje konto wymaga ustawienia własnego hasła przed pierwszym użyciem.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.35em] text-white/45">
                Email
              </label>
              <input
                type="email"
                value={email}
                disabled
                className={`${inputCls} cursor-not-allowed opacity-40`}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.35em] text-white/45">
                Hasło tymczasowe (z maila)
              </label>
              <input
                type="password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.35em] text-white/45">
                Nowe hasło
              </label>
              <input
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 8 znaków"
                disabled={loading}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-[0.35em] text-white/45">
                Potwierdź nowe hasło
              </label>
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
                className={inputCls}
              />
            </div>

            {error && (
              <div className="flex items-start gap-2 rounded-xl border border-red-500/30 bg-red-500/10 p-3">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-400" />
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !currentPassword || !newPassword || !confirm}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-black transition-transform enabled:hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? 'Zmieniam hasło…' : 'Ustaw nowe hasło'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
