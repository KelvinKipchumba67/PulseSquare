import { useEffect, useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import axios from 'axios';
import { MapPin, Star, ArrowRight, Search, X } from 'lucide-react';
import { CATEGORIES, matchesCategory } from '../constants/categories';

const API_URL = 'https://pulsesquarek.onrender.com/api/businesses';

const initials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || '?';

/* ---------- Price level ($ / $$ / $$$) ---------- */
const PRICE_LABELS = { 1: 'Budget-friendly', 2: 'Moderate', 3: 'Premium' };

const PriceRange = ({ value }) => {
    const level = Math.min((String(value || '').match(/\$/g) || []).length, 3);
    if (!level) return null;
    return (
        <span
            className="text-sm font-semibold tracking-wide"
            title={PRICE_LABELS[level]}
            aria-label={`Price: ${PRICE_LABELS[level]}`}
        >
      <span className="text-emerald-700">{'$'.repeat(level)}</span>
      <span className="text-slate-300">{'$'.repeat(3 - level)}</span>
    </span>
    );
};

/* ---------- Business card ---------- */
const BusinessCard = ({ biz }) => {
    const rating = Number(biz.avgRating);
    const hasRating = rating > 0;

    return (
        <Link
            to={`/business/${biz._id}`}
            className="group flex h-full flex-col rounded-2xl border border-slate-200/70 bg-white p-5 shadow-sm transition hover:border-indigo-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
        >
            <div className="flex items-start gap-4">
        <span
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-indigo-100 bg-indigo-50 text-sm font-bold tracking-wide text-indigo-700"
        >
          {initials(biz.name)}
        </span>
                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold text-slate-900">{biz.name}</h3>
                    <p className="mt-0.5 truncate text-xs font-semibold uppercase tracking-wide text-indigo-700">
                        {biz.category}
                    </p>
                </div>
            </div>

            <p className="mt-4 flex items-center gap-1.5 text-sm text-slate-600">
                <MapPin className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                <span className="truncate">{biz.location}</span>
            </p>

            <div className="mt-auto pt-5">
                <div className="flex items-center justify-between border-t border-slate-100 pt-4">
                    {hasRating ? (
                        <span className="flex items-center gap-1.5 text-sm">
              <Star className="h-4 w-4 fill-yellow-500 text-yellow-500" aria-hidden="true" />
              <span className="font-semibold text-slate-900">{rating.toFixed(1)}</span>
                            {biz.reviewCount > 0 && (
                                <span className="text-slate-500">({biz.reviewCount})</span>
                            )}
            </span>
                    ) : (
                        <span className="text-sm text-slate-400">No reviews yet</span>
                    )}
                    <PriceRange value={biz.priceRange} />
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-indigo-700">
          View details
          <ArrowRight
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              aria-hidden="true"
          />
        </span>
            </div>
        </Link>
    );
};

/* ---------- Loading skeleton ---------- */
const SkeletonCard = () => (
    <div className="animate-pulse rounded-2xl border border-slate-200/70 bg-white p-5">
        <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-xl bg-slate-100" />
            <div className="flex-1 space-y-2 pt-1">
                <div className="h-4 w-2/3 rounded bg-slate-100" />
                <div className="h-3 w-1/3 rounded bg-slate-100" />
            </div>
        </div>
        <div className="mt-5 h-3 w-1/2 rounded bg-slate-100" />
        <div className="mt-6 h-px bg-slate-100" />
        <div className="mt-4 h-3 w-1/4 rounded bg-slate-100" />
    </div>
);

export default function BusinessList() {
    const [searchParams, setSearchParams] = useSearchParams();
    const query = searchParams.get('q') || '';
    const location = searchParams.get('location') || '';
    const category = searchParams.get('category') || '';
    const price = searchParams.get('price') || '';

    const [businesses, setBusinesses] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        const controller = new AbortController();
        setIsLoading(true);
        setError('');

        axios
            .get(API_URL, { params: { search: query }, signal: controller.signal })
            .then((res) => setBusinesses(res.data))
            .catch((err) => {
                if (axios.isCancel(err)) return;
                console.error(err);
                setError('Could not load businesses. Please try again.');
            })
            .finally(() => {
                if (!controller.signal.aborted) setIsLoading(false);
            });

        return () => controller.abort();
    }, [query, attempt]);

    // Category and location are filtered here, on top of the text search
    const results = useMemo(() => {
        return businesses.filter((b) => {
            const okCategory = !category || matchesCategory(b.category, category);
            const okLocation =
                !location || (b.location || '').toLowerCase().includes(location.toLowerCase());
            const okPrice = !price || (b.priceRange || '').trim() === price;
            return okCategory && okLocation && okPrice;
        });
    }, [businesses, category, location, price]);

    const updateParam = (key, value) => {
        const next = new URLSearchParams(searchParams);
        if (value) next.set(key, value);
        else next.delete(key);
        setSearchParams(next);
    };

    const clearAll = () => setSearchParams({});
    const hasFilters = Boolean(query || location || category || price);

    return (
        <div className="mx-auto w-full max-w-7xl space-y-8 px-4 py-8 sm:px-6 sm:py-12 lg:px-8">
            {/* Header */}
            <header className="space-y-2">
                <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
                    {query ? `Results for “${query}”` : 'Browse businesses'}
                </h1>
                <p className="text-slate-600">
                    Compare local services and open a listing for details and reviews.
                </p>
            </header>

            {/* Filters */}
            <div className="space-y-4">
                <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filter by category">
                    {['', ...CATEGORIES].map((c) => {
                        const active = category === c;
                        return (
                            <button
                                key={c || 'all'}
                                type="button"
                                onClick={() => updateParam('category', c)}
                                aria-pressed={active}
                                className={`shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                    active
                                        ? 'border-indigo-700 bg-indigo-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                {c || 'All'}
                            </button>
                        );
                    })}
                </div>

                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by price">
                    <span className="mr-1 text-sm font-medium text-slate-500">Price</span>
                    {['', '$', '$$', '$$$'].map((p) => {
                        const active = price === p;
                        return (
                            <button
                                key={p || 'any'}
                                type="button"
                                onClick={() => updateParam('price', p)}
                                aria-pressed={active}
                                aria-label={p ? `${PRICE_LABELS[p.length]} (${p})` : 'Any price'}
                                title={p ? PRICE_LABELS[p.length] : 'Any price'}
                                className={`rounded-full border px-3.5 py-1.5 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                                    active
                                        ? 'border-indigo-700 bg-indigo-700 text-white'
                                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                            >
                                {p || 'Any'}
                            </button>
                        );
                    })}
                </div>

                {hasFilters && (
                    <div className="flex flex-wrap items-center gap-2">
                        {query && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 py-1 pl-3 pr-1.5 text-sm text-slate-700">
                Search: {query}
                                <button
                                    type="button"
                                    onClick={() => updateParam('q', '')}
                                    aria-label="Remove search filter"
                                    className="rounded-full p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
                        )}
                        {location && (
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 py-1 pl-3 pr-1.5 text-sm text-slate-700">
                Location: {location}
                                <button
                                    type="button"
                                    onClick={() => updateParam('location', '')}
                                    aria-label="Remove location filter"
                                    className="rounded-full p-0.5 text-slate-500 hover:bg-slate-200 hover:text-slate-900"
                                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </span>
                        )}
                        <button
                            type="button"
                            onClick={clearAll}
                            className="rounded px-2 py-1 text-sm font-medium text-indigo-700 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
                        >
                            Clear all
                        </button>
                    </div>
                )}
            </div>

            {/* Count */}
            {!isLoading && !error && (
                <p className="text-sm font-medium text-slate-500" aria-live="polite">
                    {results.length} {results.length === 1 ? 'business' : 'businesses'}
                </p>
            )}

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 sm:flex-row sm:items-center sm:justify-between"
                >
                    <span>{error}</span>
                    <button
                        type="button"
                        onClick={() => setAttempt((n) => n + 1)}
                        className="self-start rounded-lg border border-red-200 bg-white px-3 py-1.5 text-sm font-semibold text-red-700 hover:bg-red-100 sm:self-auto"
                    >
                        Try again
                    </button>
                </div>
            )}

            {/* Loading */}
            {isLoading && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <SkeletonCard key={i} />
                    ))}
                </div>
            )}

            {/* Empty */}
            {!isLoading && !error && results.length === 0 && (
                <div className="rounded-2xl border border-slate-200/70 bg-white px-6 py-14 text-center">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <Search className="h-5 w-5" />
          </span>
                    <h2 className="mt-4 text-lg font-bold text-slate-900">No businesses found</h2>
                    <p className="mx-auto mt-1 max-w-sm text-sm text-slate-600">
                        Try a different search term or remove a filter. If a local business is missing, you can
                        add it yourself.
                    </p>
                    <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
                        {hasFilters && (
                            <button
                                type="button"
                                onClick={clearAll}
                                className="rounded-full border border-slate-200 px-5 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Clear filters
                            </button>
                        )}
                        <Link
                            to="/add"
                            className="rounded-full bg-indigo-700 px-5 py-2 text-sm font-semibold text-white hover:bg-indigo-800"
                        >
                            Add a business
                        </Link>
                    </div>
                </div>
            )}

            {/* Results */}
            {!isLoading && !error && results.length > 0 && (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {results.map((biz) => (
                        <BusinessCard key={biz._id} biz={biz} />
                    ))}
                </div>
            )}
        </div>
    );
}