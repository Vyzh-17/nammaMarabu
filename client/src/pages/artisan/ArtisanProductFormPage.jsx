import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { CheckCircle2, Languages } from 'lucide-react';
import { apiFetch } from '../../lib/api';
import { useApp } from '../../context/AppContext';
import { Badge, Button, Card, Input, Select, Textarea } from '../../components/ui/Primitives';

export default function ArtisanProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { artisanProfile, notify } = useApp();

  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState('');
  const [originalName, setOriginalName] = useState('');
  const [originalDescription, setOriginalDescription] = useState('');
  const [originalLanguage, setOriginalLanguage] = useState('auto');
  const [detectedLanguage, setDetectedLanguage] = useState('en');

  const [translatedName, setTranslatedName] = useState('');
  const [translatedDescription, setTranslatedDescription] = useState('');
  const [translationReviewed, setTranslationReviewed] = useState(false);
  const [translationProvider, setTranslationProvider] = useState('artisanconnect-nlp');

  const [price, setPrice] = useState('');
  const [stockQuantity, setStockQuantity] = useState(5);
  const [dimensions, setDimensions] = useState('');
  const [material, setMaterial] = useState('');
  const [isAvailable, setIsAvailable] = useState(true);
  const [imageFiles, setImageFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const [translating, setTranslating] = useState(false);

  useEffect(() => {
    apiFetch('/api/products/categories').then((d) => {
      setCategories(d.categories || []);
      if (!isEdit && d.categories?.[0]) setCategoryId(d.categories[0].id);
    });

    if (isEdit) {
      apiFetch(`/api/products/${id}`).then((d) => {
        const p = d.product;
        setCategoryId(p.category_id || '');
        setOriginalName(p.original_name || '');
        setOriginalDescription(p.original_description || '');
        setOriginalLanguage(p.original_language || 'en');
        setDetectedLanguage(p.original_language || 'en');
        setTranslatedName(p.translated_name || '');
        setTranslatedDescription(p.translated_description || '');
        setTranslationReviewed(Boolean(p.translation_reviewed));
        setPrice(String(p.price || ''));
        setStockQuantity(p.stock_quantity || 1);
        setDimensions(p.dimensions || '');
        setMaterial(p.material || '');
        setIsAvailable(Boolean(p.is_available));
      });
    }
  }, [id, isEdit]);

  const handleRunTranslation = async () => {
    if (!originalName.trim() || !originalDescription.trim()) {
      notify('Enter product name and description first.', 'error');
      return;
    }
    setTranslating(true);
    try {
      const data = await apiFetch('/api/products/translate-preview', {
        method: 'POST',
        body: JSON.stringify({
          name: originalName,
          description: originalDescription,
          sourceLanguage: originalLanguage,
        }),
      });
      setDetectedLanguage(data.detectedLanguage);
      setTranslatedName(data.translatedName);
      setTranslatedDescription(data.translatedDescription);
      setTranslationProvider(data.provider);
      setTranslationReviewed(false);
      notify(`Detected ${data.detectedLanguageName}. Please review the English translation below before publishing.`, 'info');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setTranslating(false);
    }
  };

  const handleSave = async (publish) => {
    if (publish && artisanProfile?.verification_status !== 'verified') {
      notify('Only verified artisans can publish products.', 'error');
      return;
    }
    if (publish && !translationReviewed) {
      notify('Please translate and check the review confirmation box before publishing.', 'error');
      return;
    }

    setBusy(true);
    try {
      const payload = {
        categoryId,
        originalLanguage: detectedLanguage || (originalLanguage === 'auto' ? 'en' : originalLanguage),
        originalName,
        originalDescription,
        translatedName: translatedName || originalName,
        translatedDescription: translatedDescription || originalDescription,
        translationReviewed,
        translationProvider,
        price: Number(price),
        stockQuantity: Number(stockQuantity),
        dimensions,
        material,
        isAvailable,
        isPublished: publish,
      };

      let savedProduct;
      if (isEdit) {
        const res = await apiFetch(`/api/products/${id}`, {
          method: 'PUT',
          body: JSON.stringify(payload),
        });
        savedProduct = res.product;
      } else {
        const res = await apiFetch('/api/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        savedProduct = res.product;
      }

      if (imageFiles.length > 0 && savedProduct?.id) {
        const fd = new FormData();
        imageFiles.forEach((f) => fd.append('images', f));
        await apiFetch(`/api/products/${savedProduct.id}/images`, {
          method: 'POST',
          body: fd,
        });
      }

      notify(publish ? 'Product published to marketplace!' : 'Product saved as draft.', 'success');
      navigate('/profile?tab=products');
    } catch (err) {
      notify(err.message, 'error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h2 className="font-serif text-2xl font-bold text-stone-900">
          {isEdit ? 'Edit Craft Product' : 'Add Multilingual Craft Product'}
        </h2>
        <p className="text-xs text-stone-500">
          Enter details in your native language or English. AI detects the language and translates to
          English for your mandatory review before publishing.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Card className="p-6 space-y-4 lg:col-span-7">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Select label="Category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </Select>
            <Select
              label="Input Language"
              value={originalLanguage}
              onChange={(e) => setOriginalLanguage(e.target.value)}
            >
              <option value="auto">Auto-Detect Language</option>
              <option value="en">English</option>
              <option value="ta">Tamil (தமிழ்)</option>
              <option value="hi">Hindi (हिन्दी)</option>
              <option value="te">Telugu (తెలుగు)</option>
              <option value="kn">Kannada (ಕನ್ನಡ)</option>
              <option value="ml">Malayalam (മലയാളം)</option>
              <option value="bn">Bengali (বাংলা)</option>
              <option value="mr">Marathi (मराठी)</option>
              <option value="gu">Gujarati (ગુજરાતી)</option>
            </Select>
          </div>

          <Input
            label="Original Product Name *"
            value={originalName}
            onChange={(e) => {
              setOriginalName(e.target.value);
              setTranslationReviewed(false);
            }}
            placeholder="Enter in your native language or English"
          />

          <Textarea
            label="Original Product Description *"
            rows={4}
            value={originalDescription}
            onChange={(e) => {
              setOriginalDescription(e.target.value);
              setTranslationReviewed(false);
            }}
            placeholder="Describe craft method, story, and usage..."
          />

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Input label="Price (₹) *" type="number" min="1" value={price} onChange={(e) => setPrice(e.target.value)} />
            <Input label="Stock Qty *" type="number" min="0" value={stockQuantity} onChange={(e) => setStockQuantity(e.target.value)} />
            <Input label="Material" value={material} onChange={(e) => setMaterial(e.target.value)} placeholder="Clay / Silk" />
            <Input label="Dimensions" value={dimensions} onChange={(e) => setDimensions(e.target.value)} placeholder="12 inch" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-700">
              Upload Multiple Product Photos (Supabase Storage)
            </label>
            <input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setImageFiles(Array.from(e.target.files || []))}
              className="mt-1 text-xs"
            />
          </div>

          <Button type="button" variant="secondary" onClick={handleRunTranslation} disabled={translating} className="w-full">
            <Languages className="h-4 w-4" />
            <span>{translating ? 'Detecting & Translating...' : '1. Detect Language & Translate to English'}</span>
          </Button>
        </Card>

        <Card className="p-6 space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-lg font-bold text-stone-900">2. Review Translation</h3>
            <Badge variant="info">Detected: {detectedLanguage?.toUpperCase()}</Badge>
          </div>
          <p className="text-xs text-stone-500">
            Both your original listing and this English translation are stored in Supabase. Review and edit if needed.
          </p>

          <Input
            label="English Title (Editable)"
            value={translatedName}
            onChange={(e) => setTranslatedName(e.target.value)}
          />
          <Textarea
            label="English Description (Editable)"
            rows={4}
            value={translatedDescription}
            onChange={(e) => setTranslatedDescription(e.target.value)}
          />

          <label className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 text-xs font-medium text-emerald-900">
            <input
              type="checkbox"
              checked={translationReviewed}
              onChange={(e) => setTranslationReviewed(e.target.checked)}
              className="mt-0.5 accent-emerald-600"
            />
            <span>I have reviewed and approved the English translation for publishing.</span>
          </label>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <Button type="button" variant="outline" disabled={busy} onClick={() => handleSave(false)}>
              Save Draft
            </Button>
            <Button type="button" disabled={busy || !translationReviewed} onClick={() => handleSave(true)}>
              <CheckCircle2 className="h-4 w-4" />
              <span>Publish</span>
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
