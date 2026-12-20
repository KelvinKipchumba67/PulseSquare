import { useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate, Link } from 'react-router-dom';
import { Loader2, Check } from 'lucide-react';
import { useAuth } from '../context/authContext';

const API_BASE_URL = 'https://pulsesquarek.onrender.com/api/businesses';

const CATEGORY_SUGGESTIONS = [
  'Barber',
  'Salon',
  'Cafe',
  'Restaurant',
  'Gym',
  'Yoga Studio',
  'Mechanic',
  'Tailor',
  'Phone Repair',
  'Pharmacy',
  'Hotel',
  'Design Studio',
];

// Stored values stay '$' / '$$' / '$$$' so existing data and filters keep working
const PRICE_LEVELS = [
  { value: '$', label: 'Budget', hint: 'Affordable for most people' },
  { value: '$$', label: 'Moderate', hint: 'Mid-range pricing' },
  { value: '$$$', label: 'Premium', hint: 'Higher-end pricing' },
];

const EMPTY_FORM = {
  name: '',
  category: '',
  location: '',
  priceRange: '$',
  minPrice: '',
  maxPrice: '',
  contact: '',
};

const inputClass =
    'block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200';

const Field = ({ id, label, hint, optional, children }) => (
    <div>
      <label htmlFor={id} className="block text-sm font-semibold text-slate-900">
        {label}
        {optional && <span className="ml-1.5 font-normal text-slate-500">(optional)</span>}
      </label>
      <div className="mt-1.5">{children}</div>
      {hint && <p className="mt-1.5 text-xs text-slate-500">{hint}</p>}
    </div>
);

const SectionTitle = ({ title, subtitle }) => (
    <div className="mb-5 border-b border-slate-100 pb-3">
      <h2 className="text-base font-bold text-slate-900">{title}</h2>
      {subtitle && <p className="mt-0.5 text-sm text-slate-500">{subtitle}</p>}
    </div>
);

export default function AddBusiness() {
  const { token, user } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', text }
  const [isLoading, setIsLoading] = useState(false);
  useEffect(() => {
    if (!user) navigate('/login');
  }, [user, navigate]);

  if (!user) return null;

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus(null);

    const min = formData.minPrice === '' ? null : Number(formData.minPrice);
    const max = formData.maxPrice === '' ? null : Number(formData.maxPrice);

    if (min !== null && max !== null && max < min) {
      setStatus({ type: 'error', text: 'The maximum price must be the same as or higher than the minimum.' });
      return;
    }

    const payload = {
      name: formData.name.trim(),
      category: formData.category.trim(),
      location: formData.location.trim(),
      priceRange: formData.priceRange,
      contact: formData.contact.trim(),
      ...(min !== null && { minPrice: min }),
      ...(max !== null && { maxPrice: max }),
    };

    setIsLoading(true);
    try {
      await axios.post(API_BASE_URL, payload, {
        headers: {
          'x-auth-token': token,
          'Content-Type': 'application/json',
        },
      });

      setStatus({ type: 'success', text: 'Business added successfully. Redirecting...' });
      setFormData(EMPTY_FORM);
      setTimeout(() => navigate('/'), 1500);
    } catch (err) {
      console.error('Add Business Failed:', err.response || err);
      setStatus({
        type: 'error',
        text: err.response?.data?.msg || 'Failed to add business. Please try again.',
      });
      setIsLoading(false);
    }
  };

  return (
      <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <header className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
            Add a business
          </h1>
          <p className="mt-2 text-slate-600">
            Create a listing so people can discover it and leave reviews.
          </p>
        </header>

        <div className="grid gap-8 lg:grid-cols-[1fr_20rem] lg:items-start">
          <form
              onSubmit={handleSubmit}
              className="space-y-10 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm sm:p-8"
          >
            <section>
              <SectionTitle title="Business details" subtitle="How people will find and recognise you." />
              <div className="space-y-5">
                <Field id="name" label="Business name">
                  <input
                      id="name"
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      required
                      autoComplete="organization"
                      placeholder="e.g. Zora Barber Shop"
                      className={inputClass}
                  />
                </Field>

                <Field id="category" label="Category" hint="Pick a suggestion or type your own.">
                  <input
                      id="category"
                      type="text"
                      name="category"
                      list="category-suggestions"
                      value={formData.category}
                      onChange={handleChange}
                      required
                      placeholder="e.g. Barber, Cafe, Gym"
                      className={inputClass}
                  />
                  <datalist id="category-suggestions">
                    {CATEGORY_SUGGESTIONS.map((c) => (
                        <option key={c} value={c} />
                    ))}
                  </datalist>
                </Field>

                <Field
                    id="location"
                    label="Location"
                    hint="Town or area, plus a landmark if helpful. This is what people search by."
                >
                  <input
                      id="location"
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      required
                      autoComplete="street-address"
                      placeholder="e.g. Chuka Town, near the main stage"
                      className={inputClass}
                  />
                </Field>
              </div>
            </section>
            <section>
              <SectionTitle
                  title="Pricing"
                  subtitle="Helps visitors compare options before they visit."
              />

              <fieldset>
                <legend className="text-sm font-semibold text-slate-900">Price level</legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {PRICE_LEVELS.map((level) => (
                      <label key={level.value} className="cursor-pointer">
                        <input
                            type="radio"
                            name="priceRange"
                            value={level.value}
                            checked={formData.priceRange === level.value}
                            onChange={handleChange}
                            className="peer sr-only"
                        />
                        <span className="block h-full rounded-xl border border-slate-300 bg-white px-4 py-3 transition hover:border-slate-400 peer-checked:border-indigo-700 peer-checked:bg-indigo-50 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-300">
                      <span className="block text-sm font-semibold text-slate-900">{level.label}</span>
                      <span className="mt-0.5 block text-xs text-slate-500">{level.hint}</span>
                    </span>
                      </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <Field id="minPrice" label="Lowest price (KSh)" optional>
                  <input
                      id="minPrice"
                      type="number"
                      name="minPrice"
                      inputMode="numeric"
                      min="0"
                      value={formData.minPrice}
                      onChange={handleChange}
                      placeholder="e.g. 300"
                      className={inputClass}
                  />
                </Field>
                <Field id="maxPrice" label="Highest price (KSh)" optional>
                  <input
                      id="maxPrice"
                      type="number"
                      name="maxPrice"
                      inputMode="numeric"
                      min="0"
                      value={formData.maxPrice}
                      onChange={handleChange}
                      placeholder="e.g. 1,500"
                      className={inputClass}
                  />
                </Field>
              </div>
            </section>

            <section>
              <SectionTitle title="Contact" subtitle="How customers can reach the business." />
              <Field id="contact" label="Phone or website">
                <input
                    id="contact"
                    type="text"
                    name="contact"
                    value={formData.contact}
                    onChange={handleChange}
                    required
                    placeholder="e.g. 0712 345 678 or www.example.com"
                    className={inputClass}
                />
              </Field>
            </section>

            {status && (
                <div
                    role="alert"
                    className={`rounded-xl border px-4 py-3 text-sm ${
                        status.type === 'success'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                >
                  {status.text}
                </div>
            )}

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-end">
              <Link
                  to="/"
                  className="rounded-xl px-5 py-3 text-center text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                Cancel
              </Link>
              <button
                  type="submit"
                  disabled={isLoading}
                  className="flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-8 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {isLoading && <Loader2 className="h-4 w-4 animate-spin" />}
                {isLoading ? 'Submitting...' : 'Submit business'}
              </button>
            </div>
          </form>

          {/* Tips */}
          <aside className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm lg:sticky lg:top-24">
            <h2 className="text-base font-bold text-slate-900">Tips for a strong listing</h2>
            <ul className="mt-4 space-y-3 text-sm text-slate-600">
              {[
                'Use the name customers already know you by.',
                'Add the town and a nearby landmark so people can find you.',
                'Include a phone number people can call or message.',
                'Add typical prices so visitors can compare before they visit.',
              ].map((tip) => (
                  <li key={tip} className="flex items-start gap-2.5">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                    {tip}
                  </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
  );
}