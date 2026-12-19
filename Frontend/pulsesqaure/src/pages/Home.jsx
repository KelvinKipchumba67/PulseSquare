import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { CATEGORIES } from '../constants/categories';
import {
  Search,
  Star,
  MapPin,
  ArrowRight,
  ShieldCheck,
  Compass,
  ChevronDown,
  Scissors,
  Utensils,
  Dumbbell,
  Wrench,
} from 'lucide-react';
import axios from 'axios';

const API_BASE_URL = 'https://pulsesquarek.onrender.com/api/businesses/featured';
const MapBackdrop = () => (
    <svg
        className="absolute inset-0 w-full h-full"
        viewBox="0 0 1200 700"
        preserveAspectRatio="xMidYMid slice"
        aria-hidden="true"
    >
      <defs>
        <radialGradient id="mapFade" cx="50%" cy="55%" r="65%">
          <stop offset="0%" stopColor="white" stopOpacity="1" />
          <stop offset="100%" stopColor="white" stopOpacity="0.15" />
        </radialGradient>
        <mask id="mapMask">
          <rect width="1200" height="700" fill="url(#mapFade)" />
        </mask>
      </defs>
      <g mask="url(#mapMask)" fill="none" stroke="#cbd5e1" strokeLinecap="round">
        {/* minor streets */}
        <g strokeWidth="1">
          {Array.from({ length: 16 }).map((_, i) => (
              <line key={`h${i}`} x1="0" x2="1200" y1={30 + i * 44} y2={10 + i * 46} />
          ))}
          {Array.from({ length: 26 }).map((_, i) => (
              <line key={`v${i}`} y1="0" y2="700" x1={20 + i * 48} x2={50 + i * 44} />
          ))}
        </g>
        {/* arterial roads */}
        <g strokeWidth="2.5" stroke="#b6c2d1">
          <path d="M-20 520 C 250 430, 420 600, 700 470 S 1100 380, 1240 430" />
          <path d="M180 -20 C 260 200, 420 260, 520 420 S 640 640, 600 720" />
          <path d="M820 -20 C 780 160, 900 260, 960 400 S 1040 600, 1120 720" />
          <path d="M-20 200 C 200 180, 380 120, 600 170 S 980 120, 1240 60" />
        </g>
        {/* river */}
        <path
            d="M-20 330 C 200 300, 330 380, 560 340 S 900 270, 1240 300"
            stroke="#c7d2fe"
            strokeWidth="14"
            opacity="0.55"
        />
      </g>
    </svg>
);
const Pin = ({ className, icon: Icon }) => (
    <div
        className={`absolute hidden md:flex items-center justify-center w-11 h-11 rounded-full bg-white border-2 border-white shadow-lg ring-1 ring-slate-200 ${className}`}
    >
    <span className="flex items-center justify-center w-full h-full rounded-full bg-indigo-50 text-indigo-700">
      <Icon className="w-5 h-5" />
    </span>
    </div>
);

const PRICE_LABELS = { 1: 'Budget', 2: 'Moderate', 3: 'Premium' };

// Shows a real KSh range when the business has one, otherwise a plain price tier
const priceLabel = (biz) => {
  const min = Number(biz.minPrice);
  const max = Number(biz.maxPrice);
  if (min > 0 && max >= min) {
    return `KSh ${min.toLocaleString()} – ${max.toLocaleString()}`;
  }
  const level = Math.min((String(biz.priceRange || '').match(/\$/g) || []).length, 3);
  return PRICE_LABELS[level] || '';
};

const initials = (name = '') =>
    name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w[0])
        .join('')
        .toUpperCase() || '?';

const BusinessCard = ({ biz }) => {
  const rating = Number(biz.avgRating);
  const hasRating = rating > 0;
  const price = priceLabel(biz);

  return (
      <Link
          to={`/business/${biz._id}`}
          className="group flex h-full flex-col rounded-2xl border border-slate-200/70 bg-white p-5 text-left shadow-sm transition hover:border-indigo-200 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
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
                  {biz.reviewCount > 0 && <span className="text-slate-500">({biz.reviewCount})</span>}
                </span>
            ) : (
                <span className="text-sm text-slate-400">No reviews yet</span>
            )}

            {price && (
                <span className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                  {price}
                </span>
            )}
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

export default function Home() {
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState('');
  const [category, setCategory] = useState('');
  const [featured, setFeatured] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    axios
        .get(API_BASE_URL)
        .then((res) => setFeatured(res.data))
        .catch((err) => console.error('Could not fetch featured data:', err));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (what.trim()) params.set('q', what.trim());
    if (where.trim()) params.set('location', where.trim());
    if (category) params.set('category', category);
    if ([...params.keys()].length === 0) return;
    navigate(`/search?${params.toString()}`);
  };

  const spotlight = featured[0];

  return (
      <div className="flex flex-col items-center pb-16 w-full">
        <section className="relative self-center w-screen max-w-none min-h-[calc(100vh-4rem)] flex overflow-hidden bg-slate-50 border-b border-slate-200/70">
          <MapBackdrop />

          {/* Floating pins */}
          <Pin icon={Utensils} className="left-[9%] top-[62%]" />
          <Pin icon={Scissors} className="right-[10%] top-[56%]" />
          <Pin icon={Dumbbell} className="left-[34%] bottom-[7%]" />
          <Pin icon={Wrench} className="right-[28%] bottom-[10%]" />

          {/* Floating card: top right */}
          <div className="hidden lg:block absolute right-6 top-6 w-64 rounded-2xl bg-white/95 backdrop-blur p-4 shadow-lg border border-slate-200/70 text-left">
            <div className="flex items-center gap-2 text-indigo-700 mb-1">
              <Compass className="w-5 h-5" />
              <p className="font-bold text-slate-900 text-sm">Find what isn’t online</p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Roadside mechanics, neighborhood tailors, family-run eateries. The places Google
              Maps misses.
            </p>
          </div>

          {/* Floating card: bottom left */}
          <div className="hidden lg:flex absolute left-6 bottom-6 w-60 flex-col gap-2 rounded-2xl bg-white/95 backdrop-blur p-4 shadow-lg border border-slate-200/70 text-left">
          <span className="flex items-center justify-center w-10 h-10 rounded-xl bg-slate-900 text-white">
            <ShieldCheck className="w-5 h-5" />
          </span>
            <p className="font-bold text-slate-900 text-sm">Verified by locals</p>
            <p className="text-xs text-slate-600 leading-relaxed">
              Listings and reviews come from people who live and work nearby.
            </p>
          </div>

          {/* Spotlight business (real data) */}
          {spotlight && (
              <Link
                  to={`/business/${spotlight._id}`}
                  className="hidden md:block absolute left-1/2 -translate-x-1/2 bottom-6 w-60 rounded-2xl bg-white p-4 shadow-xl border border-slate-200/70 text-left hover:shadow-2xl transition"
              >
                <p className="text-[11px] font-semibold uppercase tracking-wide text-indigo-700 truncate">
                  {spotlight.category}
                </p>
                <p className="font-bold text-slate-900 truncate">{spotlight.name}</p>
                <div className="flex items-center gap-1.5 mt-1 text-sm">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  <span className="font-semibold text-slate-900">{spotlight.avgRating || 'N/A'}</span>
                  <span className="text-slate-500">({spotlight.reviewCount || 0})</span>
                </div>
                <p className="flex items-center gap-1 text-xs text-slate-500 mt-1 truncate">
                  <MapPin className="w-3.5 h-3.5 shrink-0" />
                  {spotlight.location}
                </p>
              </Link>
          )}

          {/* Hero content */}
          <div className="relative z-10 w-full my-auto px-4 sm:px-8 pt-12 pb-36 md:pb-44 text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-white border border-slate-200 px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
            <span className="flex items-center justify-center w-4 h-4 rounded-full bg-slate-900 text-white text-[9px] font-bold">
              P
            </span>
            What is PulseSquare?
          </span>

            <h1 className="mt-6 mx-auto max-w-4xl text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-[1.1]">
              Find Trusted Local Services Wherever You Land
            </h1>
            <p className="mt-4 mx-auto max-w-xl text-sm sm:text-base text-slate-600">
              Search, compare and review the businesses locals rely on, including the ones you
              won’t find online.
            </p>

            {/* Search pill */}
            <form
                onSubmit={handleSearch}
                className="mt-8 mx-auto max-w-3xl flex flex-col md:flex-row md:items-center gap-2 md:gap-0 rounded-3xl md:rounded-full bg-white border border-slate-200/70 shadow-lg p-2 text-left"
            >
              <label className="flex-1 px-5 py-2 md:border-r border-slate-200 cursor-text">
                <span className="block text-[11px] font-medium text-slate-500">What</span>
                <input
                    type="text"
                    value={what}
                    onChange={(e) => setWhat(e.target.value)}
                    placeholder="Barber, yoga, mechanic..."
                    className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </label>

              <label className="flex-1 px-5 py-2 md:border-r border-slate-200 cursor-text">
                <span className="block text-[11px] font-medium text-slate-500">Where</span>
                <input
                    type="text"
                    value={where}
                    onChange={(e) => setWhere(e.target.value)}
                    placeholder="Town or area"
                    className="w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none"
                />
              </label>

              <label className="relative flex-1 px-5 py-2 cursor-pointer">
                <span className="block text-[11px] font-medium text-slate-500">Category</span>
                <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full appearance-none bg-transparent pr-6 text-sm font-medium text-slate-900 focus:outline-none cursor-pointer"
                >
                  <option value="">Any category</option>
                  {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute right-6 bottom-3 w-4 h-4 text-slate-500" />
              </label>

              <button
                  type="submit"
                  aria-label="Search"
                  className="flex items-center justify-center gap-2 rounded-full bg-indigo-700 hover:bg-indigo-800 text-white font-semibold px-6 h-12 md:w-12 md:px-0 transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-200"
              >
                <Search className="w-5 h-5" />
                <span className="md:hidden">Search</span>
              </button>
            </form>
          </div>
        </section>
        <section className="w-full max-w-5xl text-left mt-14 px-1">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-6 border-b border-slate-200 pb-2">
            Top Rated Local Gems
          </h2>

          {featured.length > 0 ? (
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-6">
                {featured.map((biz) => (
                    <BusinessCard key={biz._id} biz={biz} />
                ))}
              </div>
          ) : (
              <p className="text-slate-500">
                Add some businesses and reviews to see the top-rated featured listings here.
              </p>
          )}
        </section>
      </div>
  );
}