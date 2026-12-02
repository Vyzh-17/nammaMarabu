import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiFetch } from '../../lib/api';
import { Button, Card, Input } from '../../components/ui/Primitives';

export default function ResetPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');
    setBusy(true);
    try {
      const data = await apiFetch('/api/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <Card className="p-8">
        <h1 className="font-serif text-2xl font-bold text-stone-900">Reset Password</h1>
        <p className="mt-1 text-xs text-stone-500">
          Enter your email to receive a password reset link via Supabase Auth.
        </p>

        {message && <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-800">{message}</div>}
        {error && <div className="mt-4 rounded-xl bg-rose-50 p-3 text-xs text-rose-700">{error}</div>}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <Input
            label="Email Address"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Button type="submit" disabled={busy} className="w-full">
            {busy ? 'Sending...' : 'Send Reset Link'}
          </Button>
        </form>
        <Link to="/login" className="mt-4 block text-center text-xs font-semibold text-terracotta hover:underline">
          ← Back to Sign In
        </Link>
      </Card>
    </div>
  );
}
