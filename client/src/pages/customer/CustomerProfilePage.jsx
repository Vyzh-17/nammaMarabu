import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_AVATAR_IMAGE } from '../../lib/assets';
import { Button, Card, Input, Select } from '../../components/ui/Primitives';

export default function CustomerProfilePage() {
  const { profile, refreshMe, notify } = useApp();
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || '');
      setPhone(profile.phone || '');
      setPreferredLanguage(profile.preferred_language || 'en');
    }
  }, [profile]);

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const fd = new FormData();
    fd.append('avatar', file);
    try {
      await apiFetch('/api/auth/avatar', { method: 'POST', body: fd });
      await refreshMe();
      notify('Profile photo updated!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/auth/me', {
        method: 'PUT',
        body: JSON.stringify({ fullName, phone, preferredLanguage }),
      });
      await refreshMe();
      notify('Profile saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="max-w-xl p-6 space-y-5">
      <div className="flex items-center gap-4">
        <img
          src={profile?.avatar_url || DEFAULT_AVATAR_IMAGE}
          alt={profile?.full_name}
          className="h-16 w-16 rounded-full object-cover"
        />
        <div>
          <h2 className="font-serif text-xl font-bold text-stone-900">My Profile</h2>
          <input type="file" accept="image/*" onChange={handleAvatar} className="mt-1 text-xs" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <Input label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
        <Input label="Mobile Number" value={phone} onChange={(e) => setPhone(e.target.value)} />
        <Select label="Preferred Language" value={preferredLanguage} onChange={(e) => setPreferredLanguage(e.target.value)}>
          <option value="en">English</option>
          <option value="hi">Hindi</option>
          <option value="ta">Tamil</option>
          <option value="te">Telugu</option>
          <option value="bn">Bengali</option>
        </Select>
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving...' : 'Update Profile'}
        </Button>
      </form>
    </Card>
  );
}
