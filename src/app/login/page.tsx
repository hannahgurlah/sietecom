'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ArrowRight, Lock, User } from 'lucide-react';
import { SieteLogo } from '@/components/SieteLogo';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password }),
      });

      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        setError(data.error || 'Invalid username or password.');
        setLoading(false);
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError('Unable to reach authentication server.');
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-[#f6f7fb] via-[#f6f7fb] to-[#e3edff] p-4">
      <div className="w-full max-w-md rounded-3xl border border-[#e6e9ef] bg-white p-8 shadow-[0_12px_40px_rgba(24,24,56,0.08)]">
        <div className="mb-5 h-1 w-16 rounded-full bg-[#0047ab]" />
        <div className="flex flex-col items-start gap-1.5">
          <SieteLogo className="h-14 w-auto" />
          <p className="text-xs font-medium text-[#676879]">
            Research Paper Progress Monitoring System
          </p>
        </div>

        <h1 className="font-display mt-6 text-2xl font-bold tracking-tight text-[#181b34]">
          Sign in to your workspace
        </h1>
        <p className="mt-1.5 text-xs text-[#676879]">
          Enter your username and password to access the research dashboard.
        </p>

        {error && (
          <div className="mt-4 rounded-xl border border-[#f9c6cf] bg-[#fde8ec] px-3.5 py-2.5 text-xs font-semibold text-[#c81e3a]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
              Username
            </label>
            <div className="relative">
              <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9699a6]" />
              <input
                type="text"
                required
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g., habasa"
                className="w-full rounded-xl border border-[#e6e9ef] py-2.5 pl-10 pr-3.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none focus:ring-2 focus:ring-[#0047ab]/15"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-[#323338]">
              Password
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9699a6]" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-xl border border-[#e6e9ef] py-2.5 pl-10 pr-3.5 text-sm text-[#181b34] focus:border-[#0047ab] focus:outline-none focus:ring-2 focus:ring-[#0047ab]/15"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0047ab] py-3 text-sm font-semibold text-white shadow-[0_6px_18px_rgba(0,71,171,0.3)] transition-all hover:bg-[#003888] disabled:opacity-50"
          >
            {loading ? 'Signing in...' : 'Get Started'}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
