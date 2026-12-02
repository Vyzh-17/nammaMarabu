import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Award, BookOpen, MapPin, ShieldCheck } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { Badge, Card } from '../../components/ui/Primitives';
import { DEFAULT_AVATAR_IMAGE } from '../../lib/assets';

export default function ArtisanStoriesPage() {
  const [stories, setStories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/artisans/stories')
      .then((d) => setStories(d.stories || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-3.5 py-6 sm:space-y-8 sm:px-6 sm:py-10">
      <div className="max-w-2xl">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-sindoor">
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-sindoor" />
          நம்ம மரபு · கலைஞர் கதைகள் · Living Cultural Heritage
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold text-earth sm:text-4xl">
          nammaMarabu Artisan Stories &amp; Lineages
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-stone-600">
          Every handmade creation carries generations of family mastery, regional techniques, and
          personal resilience.
        </p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-sand" />
      ) : stories.length === 0 ? (
        <Card className="p-10 text-center text-sm text-stone-500">
          Verified artisan stories will appear here as artisans complete their profiles.
        </Card>
      ) : (
        <div className="space-y-6">
          {stories.map((s) => (
            <Card key={s.id} className="p-4 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-stone-100 pb-4 sm:gap-4">
                <div className="flex items-center gap-3.5 sm:gap-4">
                  <img
                    src={s.profiles?.avatar_url || DEFAULT_AVATAR_IMAGE}
                    alt={s.profiles?.full_name}
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover sm:h-16 sm:w-16"
                  />
                  <div className="min-w-0">
                    <h2 className="font-serif text-xl font-bold text-stone-900 sm:text-2xl">
                      {s.profiles?.full_name}
                    </h2>
                    <p className="text-xs font-semibold text-terracotta sm:text-sm">{s.craft_specialization}</p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-terracotta" />
                        {[s.village, s.district, s.state].filter(Boolean).join(', ')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Award className="h-3.5 w-3.5 text-sindoor" />
                        {s.generations_in_craft} Generations · {s.years_of_experience} yrs
                      </span>
                    </p>
                  </div>
                </div>
                <Badge variant="success">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  Verified Artisan
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                {s.story_how_learned && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      How They Learned
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">{s.story_how_learned}</p>
                  </div>
                )}
                {s.story_traditional_techniques && (
                  <div>
                    <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                      Traditional Techniques
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-stone-700">
                      {s.story_traditional_techniques}
                    </p>
                  </div>
                )}
                {(s.story_personal_journey || s.bio) && (
                  <div className="md:col-span-2">
                    <p className="text-sm italic leading-relaxed text-stone-700">
                      &ldquo;{s.story_personal_journey || s.bio}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              <div className="mt-4 pt-2">
                <Link
                  to={`/artisans/${s.id}`}
                  className="text-xs font-bold text-terracotta hover:underline"
                >
                  Explore {s.profiles?.full_name}&apos;s Shop &amp; Full Story →
                </Link>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
