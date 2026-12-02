import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Button, Card, Input, Select } from '../../components/ui/Primitives';
import InteractiveMap from '../../components/InteractiveMap';

const LANGS = [
  { code: 'en', label: 'English' },
  { code: 'ta', label: 'Tamil (தமிழ்)' },
  { code: 'hi', label: 'Hindi (हिन्दी)' },
  { code: 'te', label: 'Telugu (తెలుగు)' },
  { code: 'kn', label: 'Kannada (ಕನ್ನಡ)' },
  { code: 'ml', label: 'Malayalam (മലയാളം)' },
  { code: 'bn', label: 'Bengali (বাংলা)' },
  { code: 'mr', label: 'Marathi (मराठी)' },
  { code: 'gu', label: 'Gujarati (ગુજરાતી)' },
];

export default function RegisterPage() {
  const { setAuthSession, notify } = useApp();
  const navigate = useNavigate();

  const [role, setRole] = useState('customer');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');

  // Artisan-only fields
  const [craftSpecialization, setCraftSpecialization] = useState('');
  const [yearsOfExperience, setYearsOfExperience] = useState(5);
  const [village, setVillage] = useState('');
  const [town, setTown] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [workshopAddress, setWorkshopAddress] = useState('');
  const [isLocationPublic, setIsLocationPublic] = useState(true);
  const [coords, setCoords] = useState([20.5937, 78.9629]);
  const [cardScheme, setCardScheme] = useState('PAHCHAN');
  const [cardNumber, setCardNumber] = useState('');
  const [cardDoc, setCardDoc] = useState(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const form = new FormData();
      form.append('role', role);
      form.append('fullName', fullName);
      form.append('email', email);
      form.append('phone', phone);
      form.append('password', password);
      form.append('preferredLanguage', preferredLanguage);

      if (role === 'artisan') {
        form.append('craftSpecialization', craftSpecialization);
        form.append('yearsOfExperience', String(yearsOfExperience));
        form.append('village', village);
        form.append('town', town);
        form.append('district', district);
        form.append('state', state);
        form.append('pincode', pincode);
        form.append('workshopAddress', workshopAddress);
        form.append('isLocationPublic', String(isLocationPublic));
        form.append('latitude', String(coords[0]));
        form.append('longitude', String(coords[1]));
        form.append('cardScheme', cardScheme);
        form.append('cardNumber', cardNumber);
        if (cardDoc) form.append('cardDocument', cardDoc);
      }

      const data = await apiFetch('/api/auth/register', { method: 'POST', body: form });
      if (data.session) {
        await setAuthSession(data.session, data.profile, data.artisanProfile);
        notify('Welcome to nammaMarabu!', 'success');
        navigate('/profile');
      } else {
        notify('Account created! Please sign in.', 'success');
        navigate('/login');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <Card className="p-6 sm:p-8">
        <h1 className="font-serif text-3xl font-bold text-stone-900">Create Your Account</h1>
        <p className="mt-1 text-xs text-stone-500">
          Join as a Customer to shop handmade crafts, or as a Rural Artisan using your existing government artisan card.
        </p>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('customer')}
            className={`rounded-xl border py-3 text-sm font-semibold transition ${
              role === 'customer'
                ? 'border-stone-900 bg-stone-900 text-white'
                : 'border-stone-200 bg-parchment text-stone-700'
            }`}
          >
            Customer Account
          </button>
          <button
            type="button"
            onClick={() => setRole('artisan')}
            className={`rounded-xl border py-3 text-sm font-semibold transition ${
              role === 'artisan'
                ? 'border-terracotta bg-terracotta text-white'
                : 'border-stone-200 bg-parchment text-stone-700'
            }`}
          >
            Rural Artisan Account
          </button>
        </div>

        {error && (
          <div className="mt-4 rounded-xl bg-rose-50 px-4 py-3 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Full Name *"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your full name"
            />
            <Input
              label="Email Address *"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
            <Input
              label="Mobile Number *"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+91 9876543210"
            />
            <Input
              label="Password (min 6 chars) *"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
            />
          </div>

          <Select
            label="Preferred Language"
            value={preferredLanguage}
            onChange={(e) => setPreferredLanguage(e.target.value)}
          >
            {LANGS.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </Select>

          {role === 'artisan' && (
            <div className="space-y-5 border-t border-stone-200 pt-5">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <Input
                    label="Craft Specialization *"
                    required
                    value={craftSpecialization}
                    onChange={(e) => setCraftSpecialization(e.target.value)}
                    placeholder="e.g. Terracotta Pottery, Handloom Silk"
                  />
                </div>
                <Input
                  label="Years of Experience"
                  type="number"
                  min="1"
                  value={yearsOfExperience}
                  onChange={(e) => setYearsOfExperience(e.target.value)}
                />
              </div>

              {/* Existing Government Artisan ID */}
              <div className="space-y-3 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-900">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  <span>Existing Government Artisan Identity Card</span>
                </div>
                <p className="text-[11px] text-stone-600">
                  nammaMarabu does not issue government cards. Submit your existing PAHCHAN/PEHCHAN or state artisan ID for Admin verification. Only verified artisans can publish products.
                </p>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <Select
                    label="Card Scheme *"
                    value={cardScheme}
                    onChange={(e) => setCardScheme(e.target.value)}
                  >
                    <option value="PAHCHAN">PAHCHAN / PEHCHAN Artisan Card</option>
                    <option value="INDIA_HANDLOOM">India Handloom / Weaver ID</option>
                    <option value="KVIC">KVIC / Khadi Registration</option>
                    <option value="STATE_ARTISAN_CARD">State Artisan Card</option>
                    <option value="OTHER">Other Gov Craft Credential</option>
                  </Select>
                  <Input
                    label="Card Number *"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="e.g. PAH-TN-2024-88102"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-stone-700">
                    Supporting Card Document / Photo (Private in Supabase Storage)
                  </label>
                  <input
                    type="file"
                    accept="image/*,.pdf"
                    onChange={(e) => setCardDoc(e.target.files?.[0] || null)}
                    className="mt-1 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <Input label="Village" value={village} onChange={(e) => setVillage(e.target.value)} />
                <Input label="Town" value={town} onChange={(e) => setTown(e.target.value)} />
                <Input label="District *" required value={district} onChange={(e) => setDistrict(e.target.value)} />
                <Input label="State *" required value={state} onChange={(e) => setState(e.target.value)} />
                <Input label="Pincode" value={pincode} onChange={(e) => setPincode(e.target.value)} />
                <Input
                  label="Workshop Address"
                  value={workshopAddress}
                  onChange={(e) => setWorkshopAddress(e.target.value)}
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-stone-700">
                <input
                  type="checkbox"
                  checked={isLocationPublic}
                  onChange={(e) => setIsLocationPublic(e.target.checked)}
                  className="accent-terracotta"
                />
                <span>Display my public workshop address on the Nearby Artisan Map (uncheck to keep exact address private)</span>
              </label>

              <div>
                <p className="mb-1.5 text-xs font-semibold text-stone-700">
                  Pin Workshop Area on Map ({coords[0]}, {coords[1]}):
                </p>
                <InteractiveMap
                  pickMode
                  pickedCoords={coords}
                  onPickCoords={setCoords}
                  center={coords}
                  zoom={5}
                  heightClass="h-44"
                />
              </div>
            </div>
          )}

          <Button type="submit" disabled={busy} className="w-full py-3">
            {busy ? 'Creating Account...' : `Register as ${role === 'artisan' ? 'Artisan' : 'Customer'}`}
          </Button>
        </form>

        <p className="mt-5 text-center text-xs text-stone-500">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-terracotta hover:underline">
            Sign in here
          </Link>
        </p>
      </Card>
    </div>
  );
}
