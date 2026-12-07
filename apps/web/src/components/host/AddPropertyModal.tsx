import { useState } from 'react';
import { X } from 'lucide-react';
import { Button, Input, Select } from '../ui';
import { INDIAN_CITIES, PROPERTY_TYPES, STAY_PURPOSES } from '../../constants';
import { getApiErrorMessage, propertyApi } from '../../services/api';

interface AddPropertyModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: () => Promise<void> | void;
}

const DEFAULT_PHOTO = 'https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=900&q=70';

export const AddPropertyModal = ({ open, onClose, onCreated }: AddPropertyModalProps) => {
  const [title, setTitle] = useState('');
  const [city, setCity] = useState('Rohtak');
  const [locality, setLocality] = useState('');
  const [address, setAddress] = useState('');
  const [propertyType, setPropertyType] = useState('PRIVATE_ROOM');
  const [pricePerNight, setPricePerNight] = useState('850');
  const [maxGuests, setMaxGuests] = useState('2');
  const [mealsAvailable, setMealsAvailable] = useState(true);
  const [stayPurposes, setStayPurposes] = useState<string[]>(['HOSPITAL_VISIT', 'EXAM']);
  const [description, setDescription] = useState('');
  const [imageUrls, setImageUrls] = useState(DEFAULT_PHOTO);
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!open) return null;

  const togglePurpose = (value: string) => {
    setStayPurposes((prev) =>
      prev.includes(value) ? prev.filter((item) => item !== value) : [...prev, value]
    );
  };

  const resetForm = () => {
    setTitle('');
    setCity('Rohtak');
    setLocality('');
    setAddress('');
    setPropertyType('PRIVATE_ROOM');
    setPricePerNight('850');
    setMaxGuests('2');
    setMealsAvailable(true);
    setStayPurposes(['HOSPITAL_VISIT', 'EXAM']);
    setDescription('');
    setImageUrls(DEFAULT_PHOTO);
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const trimmedTitle = title.trim();
    const trimmedCity = city.trim();
    const trimmedLocality = locality.trim();
    const trimmedAddress = address.trim();
    const trimmedDescription = description.trim();
    const price = Number(pricePerNight);
    const guests = Number(maxGuests);
    const images = imageUrls
      .split(/[\n,]+/)
      .map((u) => u.trim())
      .filter(Boolean);

    if (trimmedTitle.length < 5) {
      setError('Title must be at least 5 characters.');
      return;
    }
    if (trimmedLocality.length < 2) {
      setError('Please enter the locality or nearby landmark.');
      return;
    }
    if (trimmedAddress.length < 10) {
      setError('Full address must be at least 10 characters.');
      return;
    }
    if (!Number.isInteger(price) || price < 100 || price > 100000) {
      setError('Price per night must be a whole number between ₹100 and ₹1,00,000.');
      return;
    }
    if (trimmedDescription.length < 20) {
      setError('Description must be at least 20 characters.');
      return;
    }
    if (images.length === 0 || images.some((u) => !/^https?:\/\/.+/i.test(u))) {
      setError('Please provide at least 1 valid http(s) image URL.');
      return;
    }

    setIsSubmitting(true);
    try {
      await propertyApi.create({
        title: trimmedTitle,
        city: trimmedCity,
        locality: trimmedLocality,
        address: trimmedAddress,
        propertyType,
        pricePerNight: price,
        maxGuests: guests,
        mealsAvailable,
        stayPurposes,
        description: trimmedDescription,
        images: images.slice(0, 10),
      });
      resetForm();
      await onCreated();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Could not submit property listing.'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral-950/60 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-property-title"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-neutral-100 pb-4">
          <div>
            <h2 id="add-property-title" className="h3">List a new stay</h2>
            <p className="mt-1 text-sm text-neutral-500">
              New listings start in pending review until verified by the GharStay team.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-neutral-400 hover:bg-neutral-100 hover:text-neutral-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          {error && (
            <div className="rounded-xl border border-terracotta-200 bg-terracotta-50 px-4 py-3 text-sm text-terracotta-700" role="alert">
              {error}
            </div>
          )}

          <Input
            id="np-title"
            label="Listing title"
            placeholder="e.g. Quiet Family Room near PGIMS Gate 2"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            requiredMark
          />

          <div className="grid gap-4 sm:grid-cols-2">
            <Select
              id="np-city"
              label="City"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              options={INDIAN_CITIES.map((c) => ({ value: c, label: c }))}
            />
            <Input
              id="np-locality"
              label="Locality / landmark"
              placeholder="e.g. Model Town"
              value={locality}
              onChange={(e) => setLocality(e.target.value)}
              requiredMark
            />
          </div>

          <Input
            id="np-address"
            label="Full street address"
            placeholder="e.g. House 42, Sector 14, Rohtak, Haryana"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            helperText="Exact address is shared with guests only after booking confirmation."
            requiredMark
          />

          <div className="grid gap-4 sm:grid-cols-3">
            <Select
              id="np-type"
              label="Stay type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
              options={PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.label }))}
            />
            <Input
              id="np-price"
              type="number"
              min={100}
              max={100000}
              label="Price / night (₹)"
              value={pricePerNight}
              onChange={(e) => setPricePerNight(e.target.value)}
              requiredMark
            />
            <Select
              id="np-guests"
              label="Max guests"
              value={maxGuests}
              onChange={(e) => setMaxGuests(e.target.value)}
              options={Array.from({ length: 10 }, (_, i) => ({
                value: String(i + 1),
                label: `${i + 1} guest${i === 0 ? '' : 's'}`,
              }))}
            />
          </div>

          <div>
            <span className="label">Suitable visit purposes</span>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {STAY_PURPOSES.map((p) => {
                const active = stayPurposes.includes(p.value);
                return (
                  <button
                    key={p.value}
                    type="button"
                    onClick={() => togglePurpose(p.value)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? 'bg-primary-600 text-white'
                        : 'bg-neutral-100 text-neutral-600 hover:bg-neutral-200'
                    }`}
                  >
                    {p.label}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 text-sm text-neutral-700">
            <input
              type="checkbox"
              checked={mealsAvailable}
              onChange={(e) => setMealsAvailable(e.target.checked)}
              className="h-4 w-4 rounded border-neutral-300 text-primary-600 focus:ring-primary-500"
            />
            Home-cooked meals available on request
          </label>

          <div>
            <label htmlFor="np-desc" className="label">
              Description <span className="text-terracotta-500">*</span>
            </label>
            <textarea
              id="np-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the room, cleanliness, distance to hospitals/colleges, and house rules (min 20 characters)…"
              className="input min-h-[88px] resize-y"
            />
          </div>

          <div>
            <label htmlFor="np-images" className="label">
              Photo URLs <span className="font-normal text-neutral-400">(one per line or comma-separated)</span>
            </label>
            <textarea
              id="np-images"
              rows={2}
              value={imageUrls}
              onChange={(e) => setImageUrls(e.target.value)}
              placeholder="https://images.unsplash.com/..."
              className="input min-h-[68px] resize-y font-mono text-xs"
            />
          </div>

          <div className="flex flex-wrap justify-end gap-3 border-t border-neutral-100 pt-4">
            <Button type="button" variant="ghost" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" loading={isSubmitting}>
              Submit listing
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
