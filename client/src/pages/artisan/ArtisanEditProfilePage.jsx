import React, { useEffect, useState } from 'react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_AVATAR_IMAGE } from '../../lib/assets';
import { Button, Card, Input, Textarea } from '../../components/ui/Primitives';
import InteractiveMap from '../../components/InteractiveMap';

export default function ArtisanEditProfilePage() {
  const { profile, artisanProfile, refreshMe, notify } = useApp();
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile && artisanProfile) {
      setForm({
        fullName: profile.full_name || '',
        phone: profile.phone || '',
        preferredLanguage: profile.preferred_language || 'hi',
        craftSpecialization: artisanProfile.craft_specialization || '',
        yearsOfExperience: artisanProfile.years_of_experience || 1,
        generationsInCraft: artisanProfile.generations_in_craft || 1,
        bio: artisanProfile.bio || '',
        storyHowLearned: artisanProfile.story_how_learned || '',
        storyFamilyHistory: artisanProfile.story_family_history || '',
        storyTraditionalTechniques: artisanProfile.story_traditional_techniques || '',
        storyCulturalSignificance: artisanProfile.story_cultural_significance || '',
        storyPersonalJourney: artisanProfile.story_personal_journey || '',
        storyChallenges: artisanProfile.story_challenges || '',
        village: artisanProfile.village || '',
        town: artisanProfile.town || '',
        district: artisanProfile.district || '',
        state: artisanProfile.state || '',
        pincode: artisanProfile.pincode || '',
        workshopAddress: artisanProfile.workshop_address || '',
        isLocationPublic: Boolean(artisanProfile.is_location_public),
        visitingHours: artisanProfile.visiting_hours || '',
        latitude: artisanProfile.latitude || 20.5937,
        longitude: artisanProfile.longitude || 78.9629,
      });
    }
  }, [profile, artisanProfile]);

  const handleAvatarUpload = async (e) => {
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

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiFetch('/api/artisans/me', {
        method: 'PUT',
        body: JSON.stringify(form),
      });
      await refreshMe();
      notify('Artisan profile & craft story saved!', 'success');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setSaving(false);
    }
  };

  if (!form) return null;

  return (
    <form onSubmit={handleSave} className="max-w-4xl space-y-6">
      <Card className="p-6 space-y-4">
        <div className="flex flex-wrap items-center gap-4">
          <img
            src={profile?.avatar_url || DEFAULT_AVATAR_IMAGE}
            alt={profile?.full_name}
            className="h-16 w-16 rounded-2xl object-cover"
          />
          <div>
            <h2 className="font-serif text-xl font-bold text-stone-900">Profile &amp; Craft Identity</h2>
            <input type="file" accept="image/*" onChange={handleAvatarUpload} className="mt-1 text-xs" />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Artisan Name"
            value={form.fullName}
            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
          />
          <Input
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            label="Craft Specialization"
            value={form.craftSpecialization}
            onChange={(e) => setForm({ ...form, craftSpecialization: e.target.value })}
          />
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Years Experience"
              type="number"
              value={form.yearsOfExperience}
              onChange={(e) => setForm({ ...form, yearsOfExperience: Number(e.target.value) })}
            />
            <Input
              label="Generations"
              type="number"
              value={form.generationsInCraft}
              onChange={(e) => setForm({ ...form, generationsInCraft: Number(e.target.value) })}
            />
          </div>
        </div>

        <Textarea
          label="Short Biography"
          rows={2}
          value={form.bio}
          onChange={(e) => setForm({ ...form, bio: e.target.value })}
        />
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-stone-900">Artisan Stories &amp; Cultural Heritage</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Textarea
            label="How You Learned Your Craft"
            rows={3}
            value={form.storyHowLearned}
            onChange={(e) => setForm({ ...form, storyHowLearned: e.target.value })}
          />
          <Textarea
            label="Family Craft History"
            rows={3}
            value={form.storyFamilyHistory}
            onChange={(e) => setForm({ ...form, storyFamilyHistory: e.target.value })}
          />
          <Textarea
            label="Traditional Techniques & Materials"
            rows={3}
            value={form.storyTraditionalTechniques}
            onChange={(e) => setForm({ ...form, storyTraditionalTechniques: e.target.value })}
          />
          <Textarea
            label="Cultural Significance"
            rows={3}
            value={form.storyCulturalSignificance}
            onChange={(e) => setForm({ ...form, storyCulturalSignificance: e.target.value })}
          />
          <Textarea
            label="Personal Journey"
            rows={3}
            value={form.storyPersonalJourney}
            onChange={(e) => setForm({ ...form, storyPersonalJourney: e.target.value })}
          />
          <Textarea
            label="Challenges Faced by Rural Artisans"
            rows={3}
            value={form.storyChallenges}
            onChange={(e) => setForm({ ...form, storyChallenges: e.target.value })}
          />
        </div>
      </Card>

      <Card className="p-6 space-y-4">
        <h2 className="font-serif text-xl font-bold text-stone-900">Location &amp; Workshop Privacy</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <Input label="Village" value={form.village} onChange={(e) => setForm({ ...form, village: e.target.value })} />
          <Input label="Town" value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })} />
          <Input label="District" value={form.district} onChange={(e) => setForm({ ...form, district: e.target.value })} />
          <Input label="State" value={form.state} onChange={(e) => setForm({ ...form, state: e.target.value })} />
          <Input label="Pincode" value={form.pincode} onChange={(e) => setForm({ ...form, pincode: e.target.value })} />
          <Input label="Visiting Hours" value={form.visitingHours} onChange={(e) => setForm({ ...form, visitingHours: e.target.value })} />
        </div>
        <Input
          label="Workshop / Shop Address"
          value={form.workshopAddress}
          onChange={(e) => setForm({ ...form, workshopAddress: e.target.value })}
        />
        <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
          <input
            type="checkbox"
            checked={form.isLocationPublic}
            onChange={(e) => setForm({ ...form, isLocationPublic: e.target.checked })}
            className="accent-terracotta"
          />
          <span>Make exact workshop address visible on Nearby Artisan Map</span>
        </label>
        <InteractiveMap
          pickMode
          pickedCoords={[form.latitude, form.longitude]}
          onPickCoords={([lat, lng]) => setForm({ ...form, latitude: lat, longitude: lng })}
          center={[form.latitude, form.longitude]}
          zoom={6}
          heightClass="h-48"
        />
      </Card>

      <Button type="submit" disabled={saving} size="lg">
        {saving ? 'Saving Changes...' : 'Save Profile & Craft Story'}
      </Button>
    </form>
  );
}
