import { useEffect, useMemo, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import {
  ArrowLeft,
  MapPin,
  Phone,
  Mail,
  Globe,
  Wallet,
  Star,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/authContext';

const API = 'https://pulsesquarek.onrender.com/api/businesses';

const PRICE_LABELS = { 1: 'Budget', 2: 'Moderate', 3: 'Premium' };
const RATING_LABELS = { 1: 'Poor', 2: 'Fair', 3: 'Good', 4: 'Very good', 5: 'Excellent' };


const initials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || '?';

// Real KSh range when available, otherwise a plain price tier
const priceLabel = (biz) => {
  const min = Number(biz.minPrice);
  const max = Number(biz.maxPrice);
  if (min > 0 && max >= min) return `KSh ${min.toLocaleString()} – ${max.toLocaleString()}`;
  const level = Math.min((String(biz.priceRange || '').match(/\$/g) || []).length, 3);
  return PRICE_LABELS[level] || '';
};

// Turns the contact string into an action (call, email or visit)
const contactInfo = (raw = '') => {
  const v = raw.trim();
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) {
    return { icon: Mail, href: `mailto:${v}`, action: 'Send email' };
  }
  if (/^[+\d][\d\s()-]{6,}$/.test(v)) {
    return { icon: Phone, href: `tel:${v.replace(/[^\d+]/g, '')}`, action: 'Call' };
  }
  if (/^(https?:\/\/|www\.)/i.test(v) || /\.[a-z]{2,}(\/|$)/i.test(v)) {
    return {
      icon: Globe,
      href: /^https?:\/\//i.test(v) ? v : `https://${v}`,
      action: 'Visit website',
      external: true,
    };
  }
  return { icon: Phone, href: null, action: null };
};

const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });


const Stars = ({ value, className = 'h-4 w-4' }) => (
    <span className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
    {[1, 2, 3, 4, 5].map((n) => (
        <Star
            key={n}
            aria-hidden="true"
            className={`${className} ${
                n <= Math.round(value) ? 'fill-yellow-500 text-yellow-500' : 'text-slate-300'
            }`}
        />
    ))}
  </span>
);

const StarInput = ({ value, onChange }) => {
  const [hover, setHover] = useState(0);
  const shown = hover || value;
  return (
      <div className="flex flex-wrap items-center gap-1" role="radiogroup" aria-label="Your rating" onMouseLeave={() => setHover(0)}>
        {[1, 2, 3, 4, 5].map((n) => (
            <button
                key={n}
                type="button"
                role="radio"
                aria-checked={value === n}
                aria-label={`${n} star${n > 1 ? 's' : ''}`}
                onClick={() => onChange(n)}
                onMouseEnter={() => setHover(n)}
                className="rounded p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
            >
              <Star
                  aria-hidden="true"
                  className={`h-8 w-8 transition ${
                      shown >= n ? 'fill-yellow-500 text-yellow-500' : 'text-slate-300'
                  }`}
              />
            </button>
        ))}
        <span className="ml-2 text-sm font-medium text-slate-600">
        {shown ? RATING_LABELS[shown] : 'Select a rating'}
      </span>
      </div>
  );
};

const DetailRow = ({ icon: Icon, label, children }) => (
    <div className="flex items-start gap-3">
    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
      <Icon className="h-4 w-4" aria-hidden="true" />
    </span>
      <div className="min-w-0">
        <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</dt>
        <dd className="mt-0.5 break-words text-sm font-medium text-slate-900">{children}</dd>
      </div>
    </div>
);

const PageSkeleton = () => (
    <div className="mx-auto w-full max-w-7xl animate-pulse px-4 py-8 sm:px-6 sm:py-12 lg:px-8" aria-busy="true">
      <div className="h-4 w-32 rounded bg-slate-100" />
      <div className="mt-6 flex items-center gap-4">
        <div className="h-16 w-16 rounded-2xl bg-slate-100" />
        <div className="space-y-3">
          <div className="h-8 w-64 rounded bg-slate-100" />
          <div className="h-4 w-48 rounded bg-slate-100" />
        </div>
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr]">
        <div className="h-64 rounded-2xl bg-slate-100" />
        <div className="h-96 rounded-2xl bg-slate-100" />
      </div>
    </div>
);

export default function BusinessDetail() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const [business, setBusiness] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [newReview, setNewReview] = useState({ rating: 0, comment: '' });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [notFound, setNotFound] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const fetchData = async ({ silent = false } = {}) => {
    if (!silent) setIsLoading(true);
    setError('');
    setNotFound(false);
    try {
      const [bizRes, revRes] = await Promise.all([
        axios.get(`${API}/${id}`),
        axios.get(`${API}/${id}/reviews`),
      ]);
      setBusiness(bizRes.data);
      setReviews(revRes.data);
    } catch (e) {
      console.error(e);
      setNotFound(e.response?.status === 404);
      setError('Could not load this business. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const stats = useMemo(() => {
    const counts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const k = Math.round(Number(r.rating));
      if (counts[k] !== undefined) counts[k] += 1;
    });
    const total = reviews.length;
    const avg = total ? reviews.reduce((s, r) => s + Number(r.rating || 0), 0) / total : 0;
    return { counts, total, avg };
  }, [reviews]);

  const sortedReviews = useMemo(
      () => [...reviews].sort((a, b) => new Date(b.date) - new Date(a.date)),
      [reviews]
  );

  const handleSubmit = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');

    if (!newReview.rating) {
      setFormError('Please select a star rating.');
      return;
    }

    setSubmitting(true);
    try {
      await axios.post(
          `${API}/${id}/reviews`,
          { rating: newReview.rating, comment: newReview.comment.trim() },
          { headers: { 'x-auth-token': token } }
      );
      setNewReview({ rating: 0, comment: '' });
      setFormSuccess('Thank you. Your review has been posted.');
      await fetchData({ silent: true });
    } catch (err) {
      console.error(err);
      setFormError(err.response?.data?.msg || 'Could not post your review. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) return <PageSkeleton />;

  if (error) {
    return (
        <div className="mx-auto w-full max-w-3xl px-4 py-16 text-center sm:px-6">
          <h1 className="text-2xl font-extrabold text-slate-900">
            {notFound ? 'Business not found' : 'Something went wrong'}
          </h1>
          <p className="mt-2 text-slate-600">
            {notFound ? 'This listing may have been removed.' : error}
          </p>
          <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {!notFound && (
                <button
                    type="button"
                    onClick={() => fetchData()}
                    className="rounded-full bg-indigo-700 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
                >
                  Try again
                </button>
            )}
            <Link
                to="/search"
                className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
            >
              Back to results
            </Link>
          </div>
        </div>
    );
  }

  if (!business) return null;

  const contact = contactInfo(business.contact);
  const ContactIcon = contact.icon;
  const price = priceLabel(business);

  return (
      <div className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
        <Link
            to="/search"
            className="inline-flex items-center gap-1.5 rounded text-sm font-medium text-slate-600 transition hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to results
        </Link>

        {/* Header */}
        <header className="mt-6 flex items-start gap-4 sm:gap-5">
        <span
            aria-hidden="true"
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-indigo-100 bg-indigo-50 text-lg font-bold tracking-wide text-indigo-700 sm:h-16 sm:w-16 sm:text-xl"
        >
          {initials(business.name)}
        </span>
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
              {business.category}
            </p>
            <h1 className="mt-0.5 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              {business.name}
            </h1>
            <p className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-600">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-400" aria-hidden="true" />
              {business.location}
            </span>
              {stats.total > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" aria-hidden="true" />
                <span className="font-semibold text-slate-900">{stats.avg.toFixed(1)}</span>
                <span>({stats.total} {stats.total === 1 ? 'review' : 'reviews'})</span>
              </span>
              )}
            </p>
          </div>
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[22rem_1fr] lg:items-start">
          {/* Left column */}
          <aside className="space-y-6 lg:sticky lg:top-24">
            <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Details</h2>
              <dl className="mt-5 space-y-5">
                <DetailRow icon={ContactIcon} label="Contact">
                  {business.contact}
                  {contact.href && (
                      <a
                          href={contact.href}
                          {...(contact.external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                          className="mt-2 flex w-fit items-center rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                      >
                        {contact.action}
                      </a>
                  )}
                </DetailRow>

                <DetailRow icon={MapPin} label="Location">
                  {business.location}
                </DetailRow>

                {price && (
                    <DetailRow icon={Wallet} label="Prices">
                      {price}
                    </DetailRow>
                )}
              </dl>
            </div>

            <div className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">Rating</h2>
              {stats.total === 0 ? (
                  <p className="mt-3 text-sm text-slate-500">No ratings yet.</p>
              ) : (
                  <div className="mt-4 flex items-start gap-5">
                    <div className="text-center">
                      <p className="text-5xl font-extrabold leading-none text-slate-900">
                        {stats.avg.toFixed(1)}
                      </p>
                      <div className="mt-2 flex justify-center">
                        <Stars value={stats.avg} />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {stats.total} {stats.total === 1 ? 'review' : 'reviews'}
                      </p>
                    </div>

                    <ul className="flex-1 space-y-1.5" aria-label="Rating breakdown">
                      {[5, 4, 3, 2, 1].map((n) => (
                          <li key={n} className="flex items-center gap-2 text-xs text-slate-600">
                            <span className="w-3 text-right font-medium">{n}</span>
                            <span className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100">
                        <span
                            className="block h-full rounded-full bg-yellow-500"
                            style={{ width: `${(stats.counts[n] / stats.total) * 100}%` }}
                        />
                      </span>
                            <span className="w-5 text-right tabular-nums">{stats.counts[n]}</span>
                          </li>
                      ))}
                    </ul>
                  </div>
              )}
            </div>
          </aside>

          {/* Right column: reviews */}
          <section className="space-y-6" aria-labelledby="reviews-heading">
            <h2 id="reviews-heading" className="text-2xl font-extrabold tracking-tight text-slate-900">
              Reviews
              {stats.total > 0 && (
                  <span className="ml-2 text-lg font-semibold text-slate-400">{stats.total}</span>
              )}
            </h2>

            {user ? (
                <form
                    onSubmit={handleSubmit}
                    className="rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm"
                >
                  <h3 className="font-bold text-slate-900">Write a review</h3>
                  <p className="mt-0.5 text-sm text-slate-600">
                    Share what went well and what could improve.
                  </p>

                  <div className="mt-5">
                    <StarInput
                        value={newReview.rating}
                        onChange={(rating) => setNewReview({ ...newReview, rating })}
                    />
                  </div>

                  <div className="mt-5">
                    <label htmlFor="comment" className="block text-sm font-semibold text-slate-900">
                      Your review <span className="font-normal text-slate-500">(optional)</span>
                    </label>
                    <textarea
                        id="comment"
                        rows={4}
                        maxLength={1000}
                        value={newReview.comment}
                        onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                        placeholder="Describe your experience..."
                        className="mt-1.5 block w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-base text-slate-900 placeholder:text-slate-400 transition focus:border-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-200"
                    />
                    <p className="mt-1 text-right text-xs text-slate-400">
                      {newReview.comment.length}/1000
                    </p>
                  </div>

                  {formError && (
                      <div role="alert" className="mt-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                        {formError}
                      </div>
                  )}
                  {formSuccess && (
                      <div role="status" className="mt-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
                        {formSuccess}
                      </div>
                  )}

                  <button
                      type="submit"
                      disabled={submitting}
                      className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-indigo-700 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    {submitting ? 'Posting...' : 'Post review'}
                  </button>
                </form>
            ) : (
                <div className="flex flex-col gap-4 rounded-2xl border border-slate-200/70 bg-white p-6 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h3 className="font-bold text-slate-900">Write a review</h3>
                    <p className="mt-0.5 text-sm text-slate-600">
                      Sign in to rate this business and help others decide.
                    </p>
                  </div>
                  <Link
                      to="/login"
                      className="rounded-xl bg-indigo-700 px-6 py-3 text-center text-sm font-semibold text-white transition hover:bg-indigo-800"
                  >
                    Sign in
                  </Link>
                </div>
            )}

            {/* List */}
            {sortedReviews.length === 0 ? (
                <div className="rounded-2xl border border-slate-200/70 bg-white px-6 py-12 text-center">
                  <h3 className="font-bold text-slate-900">No reviews yet</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    Be the first to share your experience with {business.name}.
                  </p>
                </div>
            ) : (
                <ul className="space-y-4">
                  {sortedReviews.map((rev) => (
                      <li
                          key={rev._id}
                          className="rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm"
                      >
                        <div className="flex items-start gap-3">
                    <span
                        aria-hidden="true"
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-sm font-bold text-indigo-700"
                    >
                      {initials(rev.username)}
                    </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                              <p className="truncate font-semibold text-slate-900">{rev.username}</p>
                              <time className="text-xs text-slate-500" dateTime={rev.date}>
                                {formatDate(rev.date)}
                              </time>
                            </div>
                            <div className="mt-1">
                              <Stars value={Number(rev.rating)} />
                            </div>
                            {rev.comment && (
                                <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                                  {rev.comment}
                                </p>
                            )}
                          </div>
                        </div>
                      </li>
                  ))}
                </ul>
            )}
          </section>
        </div>
      </div>
  );
}