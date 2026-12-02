import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { Award, MapPin, Send, ShieldCheck, Star } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { DEFAULT_AVATAR_IMAGE } from '../../lib/assets';
import { Badge, Button, Card } from '../../components/ui/Primitives';
import MarketplaceProductCard from '../../components/MarketplaceProductCard';
import InteractiveMap from '../../components/InteractiveMap';

export default function ArtisanProfilePage() {
  const { id } = useParams();
  const { profile, notify } = useApp();
  const [artisan, setArtisan] = useState(null);
  const [verification, setVerification] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [customerName, setCustomerName] = useState(profile?.full_name || '');
  const [customerEmail, setCustomerEmail] = useState(profile?.email || '');
  const [message, setMessage] = useState('');

  useEffect(() => {
    apiFetch(`/api/artisans/${id}`)
      .then((d) => {
        setArtisan(d.artisan);
        setVerification(d.verification);
        setProducts(d.products || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  const handleEnquiry = async (e) => {
    e.preventDefault();
    try {
      await apiFetch('/api/enquiries', {
        method: 'POST',
        body: JSON.stringify({
          artisanId: artisan.id,
          customerName,
          customerEmail,
          message,
        }),
      });
      notify('Enquiry sent and translated for the artisan!', 'success');
      setMessage('');
    } catch (err) {
      notify(err.message, 'error');
    }
  };

  if (loading) return <div className="mx-auto max-w-6xl p-8"><div className="h-64 animate-pulse rounded-3xl bg-sand" /></div>;
  if (!artisan) return <div className="p-12 text-center font-serif text-2xl">Artisan not found.</div>;

  const user = artisan.profiles || {};
  const storyBlocks = [
    { title: 'How I Learned My Craft', text: artisan.story_how_learned },
    { title: 'Family Craft History', text: artisan.story_family_history },
    { title: 'Traditional Techniques', text: artisan.story_traditional_techniques },
    { title: 'Cultural Significance', text: artisan.story_cultural_significance },
    { title: 'Personal Journey', text: artisan.story_personal_journey },
    { title: 'Challenges Faced by Rural Artisans', text: artisan.story_challenges },
  ].filter((b) => b.text && b.text.trim());

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-3.5 py-5 sm:space-y-8 sm:px-6 sm:py-8">
      <Card className="p-4 sm:p-8">
        <div className="grid grid-cols-1 gap-6 sm:gap-8 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <div className="flex flex-wrap items-start gap-3.5 sm:gap-4">
              <img
                src={user.avatar_url || DEFAULT_AVATAR_IMAGE}
                alt={user.full_name}
                className="h-16 w-16 shrink-0 rounded-2xl border border-stone-200 object-cover sm:h-20 sm:w-20"
              />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                  <h1 className="font-serif text-2xl font-bold text-stone-900 sm:text-3xl">{user.full_name}</h1>
                  <Badge variant={artisan.verification_status === 'verified' ? 'success' : 'warning'}>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    {artisan.verification_status === 'verified' ? 'Verified Artisan' : artisan.verification_status}
                  </Badge>
                </div>
                <p className="mt-1 text-sm font-semibold text-terracotta sm:text-base">{artisan.craft_specialization}</p>
                <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-stone-600">
                  <span className="flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5 text-terracotta" />
                    {[artisan.village, artisan.town, artisan.district, artisan.state].filter(Boolean).join(', ')}
                  </span>
                  <span className="flex items-center gap-1">
                    <Award className="h-3.5 w-3.5 text-sindoor" />
                    {artisan.years_of_experience} yrs exp · {artisan.generations_in_craft} generations
                  </span>
                  <span className="flex items-center gap-1 font-semibold text-amber-900">
                    <Star className="h-3.5 w-3.5 fill-amber-600 text-amber-800" />
                    {Number(artisan.average_rating || 0).toFixed(1)} ({artisan.total_reviews || 0} reviews)
                  </span>
                </div>
              </div>
            </div>

            {artisan.bio && <p className="text-sm leading-relaxed text-stone-700">{artisan.bio}</p>}

            {storyBlocks.length > 0 && (
              <div className="space-y-4 pt-2">
                <h2 className="font-serif text-2xl font-bold text-stone-900">Artisan Story &amp; Heritage</h2>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {storyBlocks.map((b) => (
                    <div key={b.title} className="rounded-2xl border border-stone-200 bg-parchment p-4">
                      <h3 className="text-xs font-bold uppercase tracking-wider text-terracotta">{b.title}</h3>
                      <p className="mt-1.5 text-xs leading-relaxed text-stone-700">{b.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4 lg:col-span-4">
            {verification && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs">
                <p className="font-bold text-emerald-900">Government Artisan Credential</p>
                <p className="mt-1 text-stone-700">Scheme: <strong>{verification.card_scheme}</strong></p>
                <p className="text-stone-700">Card: <span className="font-mono">{verification.card_number_masked}</span></p>
                <p className="mt-1 text-[11px] text-stone-500">
                  ArtisanConnect verifies existing government cards; it does not issue cards.
                </p>
              </div>
            )}

            {artisan.is_location_public && artisan.latitude && artisan.longitude ? (
              <Card className="p-3">
                <p className="mb-2 text-xs font-bold text-stone-800">
                  Public Workshop · {artisan.visiting_hours}
                </p>
                <InteractiveMap
                  artisans={[{ ...artisan, full_name: user.full_name }]}
                  selectedId={artisan.id}
                  center={[artisan.latitude, artisan.longitude]}
                  zoom={10}
                  heightClass="h-44"
                />
                {artisan.workshop_address && (
                  <p className="mt-2 text-xs text-stone-600">{artisan.workshop_address}</p>
                )}
              </Card>
            ) : (
              <Card className="p-4 text-xs text-stone-500">
                Workshop address is kept private by the artisan. Reach out via enquiry below.
              </Card>
            )}

            <Card className="p-4">
              <h3 className="font-serif text-base font-bold text-stone-900">Send Craft Enquiry</h3>
              <form onSubmit={handleEnquiry} className="mt-3 space-y-2.5">
                <input
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="email"
                  required
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Your Email"
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <textarea
                  required
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ask about custom crafts or bulk orders..."
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-xs"
                />
                <Button type="submit" size="sm" className="w-full">
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Message</span>
                </Button>
              </form>
            </Card>
          </div>
        </div>
      </Card>

      <section className="space-y-4">
        <h2 className="font-serif text-2xl font-bold text-stone-900">
          Shop Crafts by {user.full_name} ({products.length})
        </h2>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <MarketplaceProductCard key={p.id} product={{ ...p, artisan_profiles: artisan }} />
          ))}
        </div>
      </section>
    </div>
  );
}
