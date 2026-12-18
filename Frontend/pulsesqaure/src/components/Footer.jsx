import { Link } from 'react-router-dom';
import { ArrowUp } from 'lucide-react';
import { CATEGORIES, categoryLink } from '../constants/categories';

const POPULAR_SEARCHES = ['Barber', 'Mechanic', 'Yoga studio', 'Restaurant', 'Tailor', 'Phone repair'];

const linkClass =
    'text-sm text-slate-400 hover:text-white transition focus-visible:outline-none focus-visible:text-white focus-visible:underline';

function Column({ title, children }) {
  return (
      <div>
        <h3 className="text-sm font-semibold text-white">{title}</h3>
        <ul className="mt-5 space-y-3">{children}</ul>
      </div>
  );
}

export default function Footer() {
  return (
      <footer className="mt-12 bg-slate-950 text-slate-300">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-14 pb-8">
          <div className="grid gap-12 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            {/* Brand */}
            <div>
              <Link to="/" className="inline-flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-700 font-extrabold tracking-wider text-white">
                PS
              </span>
                <span className="text-2xl font-extrabold tracking-tight text-white">Pulse Square</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
                Find reliable local services when you travel or move, including the ones that
                aren’t listed online.
              </p>
            </div>

            {/* Explore */}
            <Column title="Explore">
              <li>
                <Link to="/" className={linkClass}>
                  Home
                </Link>
              </li>
              <li>
                <Link to="/search" className={linkClass}>
                  Browse businesses
                </Link>
              </li>
              <li>
                <Link to="/add" className={linkClass}>
                  Add your business
                </Link>
              </li>
              <li>
                <Link to="/login" className={linkClass}>
                  Login
                </Link>
              </li>
            </Column>

            {/* Categories */}
            <Column title="Categories">
              {CATEGORIES.map((c) => (
                  <li key={c}>
                    <Link to={categoryLink(c)} className={linkClass}>
                      {c}
                    </Link>
                  </li>
              ))}
            </Column>

            {/* Popular searches */}
            <Column title="Popular searches">
              {POPULAR_SEARCHES.map((term) => (
                  <li key={term}>
                    <Link to={`/search?q=${encodeURIComponent(term)}`} className={linkClass}>
                      {term}
                    </Link>
                  </li>
              ))}
            </Column>
          </div>

          {/* Bottom bar */}
          <div className="mt-14 flex flex-col gap-4 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-slate-400">
              © {new Date().getFullYear()} Pulse Square. All rights reserved.
            </p>
            <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="inline-flex items-center gap-2 self-start rounded-md px-2 py-1 text-sm text-slate-400 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 sm:self-auto"
            >
              Back to top
              <ArrowUp className="h-4 w-4" />
            </button>
          </div>
        </div>
      </footer>
  );
}