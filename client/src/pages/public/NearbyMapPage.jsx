import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Compass, MapPin, Navigation, Search, ShieldCheck, Store } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import InteractiveMap from '../../components/InteractiveMap';
import { Badge, Card } from '../../components/ui/Primitives';
import { DEFAULT_PRODUCT_IMAGE } from '../../lib/assets';

const HUBS = [
  { label: 'All India', lat: null, lng: null },
  { label: 'Madurai / Manamadurai (TN)', lat: 9.9252, lng: 78.1198 },
  { label: 'Chennai / Kanchipuram (TN)', lat: 12.8342, lng: 79.7036 },
  { label: 'Thanjavur (TN)', lat: 10.787, lng: 79.1378 },
  { label: 'Jaipur / Udaipur', lat: 25.2138, lng: 74.6326 },
  { label: 'Kolkata / Bolpur', lat: 23.2, lng: 87.85 },
  { label: 'Bhuj (Kutch)', lat: 23.242, lng: 69.6669 },
  { label: 'Bengaluru', lat: 12.9716, lng: 77.5946 },
];

export default function NearbyMapPage() {
  const [artisans, setArtisans] = useState([]);
  const [selected, setSelected] = useState(null);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [q, setQ] = useState('');
  const [craft, setCraft] = useState('All');
  const [hub, setHub] = useState(HUBS[0]);
  const [radiusKm, setRadiusKm] = useState(300);
  const [loading, setLoading] = useState(true);

  const loadNearby = async (customHub = hub) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set('q', q.trim());
      if (craft !== 'All') params.set('craft', craft);
      if (customHub.lat !== null && customHub.lng !== null) {
        params.set('lat', String(customHub.lat));
        params.set('lng', String(customHub.lng));
        params.set('radiusKm', String(radiusKm));
      }
      const data = await apiFetch(`/api/artisans/nearby?${params.toString()}`);
      setArtisans(data.artisans || []);
      if (data.artisans?.length > 0 && !selected) {
        setSelected(data.artisans[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNearby();
  }, [craft, hub, radiusKm]);

  useEffect(() => {
    if (!selected?.id) {
      setSelectedProducts([]);
      return;
    }
    apiFetch(`/api/artisans/${selected.id}`)
      .then((d) => setSelectedProducts(d.products || []))
      .catch(() => setSelectedProducts([]));
  }, [selected?.id]);

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setHub({
          label: 'My Location',
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
        });
      },
      () => alert('Could not access browser location.')
    );
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-3.5 py-5 sm:space-y-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-end justify-between gap-3 sm:gap-4">
        <div>
          <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-terracotta">
            <Compass className="h-3.5 w-3.5" />
            PostGIS Geospatial Discovery
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold text-stone-900 sm:text-3xl">
            Nearby Verified Artisans &amp; Public Workshops
          </h1>
        </div>
        <button
          type="button"
          onClick={handleUseMyLocation}
          className="inline-flex items-center gap-2 rounded-xl border border-indigoCraft/30 bg-white px-4 py-2 text-xs font-semibold text-indigoCraft hover:bg-indigoCraft hover:text-white"
        >
          <Navigation className="h-4 w-4" />
          <span>Use My Location</span>
        </button>
      </div>

      <Card className="grid grid-cols-1 gap-3 p-4 md:grid-cols-12">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            loadNearby();
          }}
          className="flex gap-2 md:col-span-5"
        >
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search village, town, district, state..."
              className="w-full rounded-xl border border-stone-300 py-2 pl-9 pr-3 text-xs"
            />
          </div>
          <button
            type="submit"
            className="rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white"
          >
            Search
          </button>
        </form>

        <select
          value={craft}
          onChange={(e) => setCraft(e.target.value)}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs md:col-span-3"
        >
          <option value="All">All Craft Types</option>
          <option value="Pottery">Pottery</option>
          <option value="Textiles">Handloom Textiles</option>
          <option value="Wood">Woodcraft &amp; Toys</option>
          <option value="Jewellery">Jewellery</option>
          <option value="Metal">Bell Metal &amp; Brass</option>
          <option value="Bamboo">Bamboo &amp; Cane</option>
        </select>

        <select
          value={hub.label}
          onChange={(e) => {
            const found = HUBS.find((h) => h.label === e.target.value);
            if (found) setHub(found);
          }}
          className="rounded-xl border border-stone-300 bg-white px-3 py-2 text-xs md:col-span-2"
        >
          {HUBS.map((h) => (
            <option key={h.label} value={h.label}>
              Near: {h.label}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2 md:col-span-2">
          <span className="text-xs font-medium text-stone-500">{radiusKm} km</span>
          <input
            type="range"
            min="50"
            max="1000"
            step="50"
            disabled={hub.lat === null}
            value={radiusKm}
            onChange={(e) => setRadiusKm(Number(e.target.value))}
            className="w-full accent-terracotta"
          />
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-5 sm:gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <InteractiveMap
            artisans={artisans}
            selectedId={selected?.id}
            onSelectArtisan={setSelected}
            heightClass="h-[290px] sm:h-[380px] lg:h-[500px]"
          />
        </div>

        <div className="flex flex-col gap-3 lg:col-span-5 lg:h-[500px] lg:overflow-y-auto lg:pr-1">
          {loading ? (
            <div className="h-36 animate-pulse rounded-2xl bg-sand" />
          ) : artisans.length === 0 ? (
            <Card className="p-8 text-center text-sm text-stone-500">
              No verified artisans found in this radius. Try &ldquo;All India&rdquo;.
            </Card>
          ) : (
            artisans.map((a) => (
              <div
                key={a.id}
                onClick={() => setSelected(a)}
                className={`cursor-pointer rounded-2xl border p-4 transition ${
                  selected?.id === a.id
                    ? 'border-terracotta bg-white shadow-md'
                    : 'border-stone-200 bg-white/90 hover:border-stone-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-base font-bold text-stone-900">
                      {a.full_name}
                    </h3>
                    <p className="text-xs font-medium text-terracotta">{a.craft_specialization}</p>
                  </div>
                  <Badge variant="success">
                    <ShieldCheck className="h-3 w-3" />
                    Verified
                  </Badge>
                </div>
                <p className="mt-2 flex items-center gap-1 text-xs text-stone-500">
                  <MapPin className="h-3.5 w-3.5 text-terracotta" />
                  {[a.village, a.district, a.state].filter(Boolean).join(', ')}
                  {a.distance_km !== null && a.distance_km !== undefined && (
                    <span className="ml-2 font-semibold text-indigoCraft">{a.distance_km} km</span>
                  )}
                </p>
                <p className="mt-1 text-[11px] text-stone-500">
                  {a.is_location_public
                    ? `Public Workshop: ${a.visiting_hours}`
                    : 'Private workshop address (enquire online)'}
                </p>
              </div>
            ))
          )}
        </div>
      </div>

      {selected && (
        <Card className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-100 pb-4">
            <div>
              <h2 className="font-serif text-2xl font-bold text-stone-900">
                {selected.full_name}&apos;s Shop
              </h2>
              <p className="text-xs text-stone-500">
                {selected.is_location_public && selected.workshop_address
                  ? selected.workshop_address
                  : [selected.village, selected.district, selected.state].filter(Boolean).join(', ')}
              </p>
            </div>
            <Link
              to={`/artisans/${selected.id}`}
              className="inline-flex items-center gap-2 rounded-xl bg-terracotta px-4 py-2 text-xs font-semibold text-white"
            >
              <Store className="h-4 w-4" />
              <span>Visit Artisan Shop</span>
            </Link>
          </div>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {selectedProducts.map((p) => {
              const img = p.product_images?.[0]?.image_url || DEFAULT_PRODUCT_IMAGE;
              return (
                <Link
                  key={p.id}
                  to={`/products/${p.id}`}
                  className="flex items-center gap-3 rounded-xl border border-stone-200 p-2.5 hover:border-terracotta"
                >
                  <img src={img} alt={p.translated_name} className="h-12 w-12 rounded-lg object-cover" />
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-stone-900">{p.translated_name}</p>
                    <p className="text-xs font-semibold text-terracotta">
                      ₹{Number(p.price).toLocaleString('en-IN')}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}
