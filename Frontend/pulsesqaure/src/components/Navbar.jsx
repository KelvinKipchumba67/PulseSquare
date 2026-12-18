import { useState, useEffect, useRef } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Search, ChevronDown, Menu, X } from 'lucide-react';
import { useAuth } from '../context/authContext';
import { CATEGORIES, categoryLink } from '../constants/categories';

export default function Navbar() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false); // mobile menu
  const [catOpen, setCatOpen] = useState(false); // categories dropdown
  const catRef = useRef(null);

  // Close the dropdown on outside click or Escape
  useEffect(() => {
    const onDown = (e) => {
      if (catRef.current && !catRef.current.contains(e.target)) setCatOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setCatOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const linkClass = ({ isActive }) =>
      `rounded-md px-3 py-2 text-sm font-medium transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 ${
          isActive ? 'text-white' : 'text-slate-400 hover:text-white'
      }`;

  const closeAll = () => {
    setOpen(false);
    setCatOpen(false);
  };

  return (
      <nav className="sticky top-0 z-50 border-b border-white/10 bg-slate-950 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid h-16 grid-cols-[1fr_auto] items-center md:grid-cols-[1fr_auto_1fr]">
            {/* Logo */}
            <Link to="/" onClick={closeAll} className="flex items-center gap-3 justify-self-start">
            <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-700 text-sm font-extrabold tracking-wider">
              PS
            </span>
              <span className="text-lg font-extrabold tracking-tight">Pulse Square</span>
            </Link>

            {/* Center links (desktop) */}
            <div className="hidden md:flex items-center gap-1">
              <NavLink to="/search" end className={linkClass}>
                Browse
              </NavLink>

              <div className="relative" ref={catRef}>
                <button
                    type="button"
                    onClick={() => setCatOpen((v) => !v)}
                    aria-haspopup="menu"
                    aria-expanded={catOpen}
                    className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-slate-400 hover:text-white transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  Categories
                  <ChevronDown
                      className={`h-4 w-4 transition-transform ${catOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {catOpen && (
                    <div
                        role="menu"
                        className="absolute left-1/2 top-full mt-2 w-56 -translate-x-1/2 rounded-xl border border-white/10 bg-slate-900 p-1.5 shadow-xl"
                    >
                      {CATEGORIES.map((c) => (
                          <Link
                              key={c}
                              to={categoryLink(c)}
                              role="menuitem"
                              onClick={closeAll}
                              className="block rounded-lg px-3 py-2 text-sm text-slate-300 hover:bg-white/10 hover:text-white transition"
                          >
                            {c}
                          </Link>
                      ))}
                    </div>
                )}
              </div>

              {user && (
                  <NavLink to="/add" className={linkClass}>
                    Add Business
                  </NavLink>
              )}
            </div>

            {/* Right actions (desktop) */}
            <div className="hidden md:flex items-center gap-2 justify-self-end">
              <Link
                  to="/search"
                  aria-label="Search businesses"
                  className="rounded-md p-2 text-slate-400 hover:text-white hover:bg-white/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                <Search className="h-5 w-5" />
              </Link>

              {user ? (
                  <button
                      onClick={logout}
                      className="rounded-md border border-white/15 px-3.5 py-2 text-sm font-medium text-white hover:bg-white/10 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                  >
                    Logout
                  </button>
              ) : (
                  <NavLink
                      to="/login"
                      className="rounded-md bg-indigo-700 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-600 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-300"
                  >
                    Login
                  </NavLink>
              )}
            </div>

            {/* Mobile menu button */}
            <button
                onClick={() => setOpen((v) => !v)}
                aria-controls="mobile-menu"
                aria-expanded={open}
                aria-label="Toggle menu"
                className="md:hidden justify-self-end rounded-md p-2 text-slate-300 hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
            >
              {open ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>

        {/* Mobile panel */}
        {open && (
            <div id="mobile-menu" className="md:hidden border-t border-white/10 bg-slate-950">
              <div className="space-y-1 px-4 py-4">
                <NavLink to="/search" end onClick={closeAll} className={linkClass}>
                  Browse
                </NavLink>
                {user && (
                    <NavLink to="/add" onClick={closeAll} className={linkClass}>
                      Add Business
                    </NavLink>
                )}

                <p className="px-3 pt-4 pb-1 text-xs font-semibold text-slate-500">Categories</p>
                {CATEGORIES.map((c) => (
                    <Link
                        key={c}
                        to={categoryLink(c)}
                        onClick={closeAll}
                        className="block rounded-md px-3 py-2 text-sm text-slate-400 hover:bg-white/10 hover:text-white transition"
                    >
                      {c}
                    </Link>
                ))}

                <div className="pt-4">
                  {user ? (
                      <button
                          onClick={() => {
                            logout();
                            closeAll();
                          }}
                          className="w-full rounded-md border border-white/15 px-3 py-2.5 text-sm font-medium text-white hover:bg-white/10 transition"
                      >
                        Logout
                      </button>
                  ) : (
                      <Link
                          to="/login"
                          onClick={closeAll}
                          className="block w-full rounded-md bg-indigo-700 px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-indigo-600 transition"
                      >
                        Login
                      </Link>
                  )}
                </div>
              </div>
            </div>
        )}
      </nav>
  );
}