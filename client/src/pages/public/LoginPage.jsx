import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button, Card, Input } from '../../components/ui/Primitives';

export default function LoginPage() {
  const { setAuthSession, notify } = useApp();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const data = await apiFetch('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      await setAuthSession(data.session, data.profile, data.artisanProfile);
      notify(`Welcome back, ${data.profile.full_name}`, 'success');

      if (data.profile.role === 'admin') navigate('/admin');
      else navigate('/profile');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Sign In</h1>
        <p className="mt-1 text-xs text-stone-500">
          Access your Customer, Artisan, or Admin dashboard via Supabase Auth.
        </p>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
          />
          <Input
            label="Password"
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />

          <div className="flex items-center justify-between text-xs">
            <Link to="/reset-password" className="font-semibold text-indigoCraft hover:underline">
              Forgot password?
            </Link>
            <Link to="/register" className="font-semibold text-terracotta hover:underline">
              Create an account
            </Link>
          </div>

          <Button type="submit" disabled={busy} className="w-full py-2.5">
            {busy ? 'Signing In...' : 'Sign In'}
          </Button>
        </form>
      </Card>
    </div>
  );
}
