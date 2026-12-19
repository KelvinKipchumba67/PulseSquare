import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Loader2,
  ChevronLeft,
  ShieldCheck,
  Utensils,
  Scissors,
  Dumbbell,
  Wrench,
} from 'lucide-react';
import { useAuth } from '../context/authContext';

const API_BASE_URL = 'https://pulsesquarek.onrender.com/api/auth';


const AuthVisual = ({ isLogin }) => (
    <div className="relative hidden lg:block ml-4 mb-4 h-[min(44rem,calc(100vh-10rem))] min-h-[32rem]">
      {/* Offset dark block behind the panel */}
      <div className="absolute inset-0 -translate-x-4 translate-y-4 rounded-2xl bg-slate-950" />

      <div className="relative h-full overflow-hidden rounded-2xl border border-slate-200/70 bg-slate-50">
        <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 600 700"
            preserveAspectRatio="xMidYMid slice"
            aria-hidden="true"
        >
          <defs>
            <radialGradient id="authFade" cx="50%" cy="60%" r="70%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="100%" stopColor="white" stopOpacity="0.2" />
            </radialGradient>
            <mask id="authMask">
              <rect width="600" height="700" fill="url(#authFade)" />
            </mask>
          </defs>
          <g mask="url(#authMask)" fill="none" stroke="#cbd5e1" strokeLinecap="round">
            <g strokeWidth="1">
              {Array.from({ length: 16 }).map((_, i) => (
                  <line key={`h${i}`} x1="0" x2="600" y1={20 + i * 46} y2={4 + i * 48} />
              ))}
              {Array.from({ length: 14 }).map((_, i) => (
                  <line key={`v${i}`} y1="0" y2="700" x1={10 + i * 46} x2={34 + i * 44} />
              ))}
            </g>
            <g strokeWidth="2.5" stroke="#b6c2d1">
              <path d="M-20 520 C 120 440, 260 600, 400 480 S 560 400, 620 430" />
              <path d="M120 -20 C 180 200, 300 280, 340 420 S 380 640, 340 720" />
              <path d="M-20 230 C 120 200, 260 130, 400 180 S 560 130, 620 90" />
            </g>
            <path
                d="M-20 350 C 120 320, 220 400, 360 360 S 520 300, 620 320"
                stroke="#c7d2fe"
                strokeWidth="14"
                opacity="0.55"
            />
          </g>
        </svg>

        {[
          { icon: Utensils, pos: 'left-[12%] top-[56%]' },
          { icon: Scissors, pos: 'right-[14%] top-[48%]' },
          { icon: Dumbbell, pos: 'left-[46%] top-[68%]' },
          { icon: Wrench, pos: 'right-[22%] bottom-[20%]' },
        ].map(({ icon: Icon, pos }, i) => (
            <div
                key={i}
                className={`absolute flex h-14 w-14 items-center justify-center rounded-full bg-white shadow-lg ring-1 ring-slate-200 ${pos}`}
            >
          <span className="flex h-full w-full items-center justify-center rounded-full bg-indigo-50 text-indigo-700">
            <Icon className="h-6 w-6" />
          </span>
            </div>
        ))}

        <div className="relative z-10 p-10 xl:p-12">
        <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
          <span className="flex h-4 w-4 items-center justify-center rounded-full bg-indigo-700 text-[9px] font-bold text-white">
            PS
          </span>
          Pulse Square
        </span>
          <h2 className="mt-6 max-w-md text-4xl font-extrabold leading-[1.1] tracking-tight text-slate-900 xl:text-5xl">
            {isLogin
                ? 'Welcome back to your neighborhood guide.'
                : 'Join the people who know their neighborhood.'}
          </h2>
          <p className="mt-4 max-w-sm text-base text-slate-600">
            {isLogin
                ? 'Pick up where you left off: search, compare and review local services.'
                : 'Add businesses that aren’t online yet and leave honest reviews for others.'}
          </p>
        </div>

        <div className="absolute bottom-8 left-8 flex w-72 flex-col gap-2 rounded-2xl border border-slate-200/70 bg-white/95 p-5 shadow-lg backdrop-blur">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-950 text-white">
          <ShieldCheck className="h-5 w-5" />
        </span>
          <p className="text-base font-bold text-slate-900">Verified by locals</p>
          <p className="text-sm leading-relaxed text-slate-600">
            Listings and reviews come from people who live and work nearby.
          </p>
        </div>
      </div>
    </div>
);

const Field = ({ id, label, type = 'text', value, onChange, placeholder, autoComplete, trailing }) => (
    <div>
      <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-semibold text-slate-900 lg:mb-0 lg:text-xs lg:font-medium lg:text-slate-500"
      >
        {label}
      </label>
      <div className="relative">
        <input
            id={id}
            name={id}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required
            className={`block w-full rounded-xl bg-slate-100 px-4 py-3.5 text-base font-medium text-slate-900 placeholder:font-normal placeholder:text-slate-400 transition focus:outline-none focus:ring-2 focus:ring-indigo-300 lg:rounded-none lg:border-b lg:border-slate-300 lg:bg-transparent lg:px-0 lg:py-3 lg:focus:border-indigo-700 lg:focus:ring-0 ${
                trailing ? 'pr-12 lg:pr-10' : ''
            }`}
        />
        {trailing}
      </div>
    </div>
);

export default function Login() {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '' });
  const [message, setMessage] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setSubmitting(true);

    const endpoint = isLogin ? `${API_BASE_URL}/login` : `${API_BASE_URL}/register`;
    const dataToSend = isLogin
        ? { email: formData.email, password: formData.password }
        : formData;

    try {
      const res = await axios.post(endpoint, dataToSend);
      const { token, user } = res.data;
      login(user, token);
      setMessage('Success! Redirecting to home...');
      navigate('/');
    } catch (err) {
      setMessage(err.response?.data?.msg || 'An unknown error occurred.');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const switchMode = () => {
    setIsLogin(!isLogin);
    setMessage('');
    setShowPassword(false);
    setFormData({ username: '', email: '', password: '' });
  };

  return (
      <div className="flex min-h-[calc(100vh-4rem)] w-full flex-col items-center lg:mx-auto lg:grid lg:min-h-[calc(100vh-10rem)] lg:max-w-7xl lg:grid-cols-[1.15fr_1fr] lg:items-center lg:gap-20 lg:px-8 lg:py-12">
        <AuthVisual isLogin={isLogin} />

        <header className="relative w-screen overflow-hidden bg-slate-950 px-5 pb-16 pt-4 text-center lg:hidden">
          <div className="h-8 text-left">
            {!isLogin && (
                <button
                    type="button"
                    onClick={switchMode}
                    className="inline-flex items-center gap-1 rounded-md py-1 text-sm text-slate-300 transition hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Back
                </button>
            )}
          </div>

          <div className="relative mx-auto my-2 flex h-40 w-40 items-center justify-center" aria-hidden="true">
            <span className="absolute inset-0 rounded-full border border-white/10" />
            <span className="absolute inset-5 rounded-full border border-white/10" />
            <span className="absolute inset-10 rounded-full border border-white/15" />
            <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-700 text-xl font-extrabold tracking-wider text-white shadow-lg">
            PS
          </span>
          </div>

          <p className="text-xl font-extrabold tracking-tight text-white">Pulse Square</p>
          <p className="mt-1 text-xs text-slate-400">Trusted local services, wherever you land</p>
        </header>


        <div className="relative -mt-8 w-screen flex-1 rounded-t-3xl bg-white lg:mt-0 lg:w-full lg:flex-none lg:rounded-2xl lg:border lg:border-slate-200/70 lg:shadow-lg">
          <div className="mx-auto w-full max-w-md px-6 pb-12 pt-8 sm:px-8 lg:max-w-none lg:p-12">
            <h1 className="text-center text-3xl font-extrabold tracking-tight text-slate-900 lg:text-4xl">
              <span className="lg:hidden">{isLogin ? 'Welcome Back!' : 'Create an account'}</span>
              <span className="hidden lg:inline">{isLogin ? 'Sign In' : 'Create Account'}</span>
            </h1>

            {/* Mobile: switch link under the title */}
            <p className="mt-2 text-center text-xs text-slate-600 lg:hidden">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button
                  type="button"
                  onClick={switchMode}
                  className="ml-1 rounded font-semibold text-slate-900 underline underline-offset-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                {isLogin ? 'Register' : 'Login'}
              </button>
            </p>

            {/* Desktop: subtitle */}
            <p className="mb-10 mt-3 hidden text-center text-base text-slate-600 lg:block">
              {isLogin
                  ? 'Welcome back. Continue where you left off.'
                  : 'Create an account to add businesses and reviews.'}
            </p>

            <form onSubmit={handleSubmit} className="mt-8 space-y-5 lg:mt-0 lg:space-y-8">
              {!isLogin && (
                  <Field
                      id="username"
                      label="Username"
                      value={formData.username}
                      onChange={handleChange}
                      placeholder="Your name"
                      autoComplete="username"
                  />
              )}

              <Field
                  id="email"
                  label="Email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
              />

              <Field
                  id="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="********"
                  autoComplete={isLogin ? 'current-password' : 'new-password'}
                  trailing={
                    <button
                        type="button"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        aria-pressed={showPassword}
                        className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-2 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400 lg:right-0"
                    >
                      {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                    </button>
                  }
              />

              <button
                  type="submit"
                  disabled={submitting}
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-indigo-700 px-4 py-3.5 text-base font-semibold text-white shadow-sm transition hover:bg-indigo-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 lg:rounded-xl"
              >
                {submitting && <Loader2 className="h-5 w-5 animate-spin" />}
                {isLogin ? 'Log in' : 'Sign up'}
              </button>
            </form>

            {message && (
                <div
                    role="alert"
                    className={`mt-5 rounded-xl border px-4 py-3 text-center text-sm ${
                        message.includes('Success')
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                            : 'border-red-200 bg-red-50 text-red-700'
                    }`}
                >
                  {message}
                </div>
            )}

            {/* Desktop: switch link at the bottom */}
            <p className="mt-8 hidden text-center text-sm text-slate-600 lg:block">
              {isLogin ? "Don't have an account?" : 'Already have an account?'}
              <button
                  type="button"
                  onClick={switchMode}
                  className="ml-1 rounded font-semibold text-indigo-700 hover:text-indigo-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
              >
                {isLogin ? 'Register here' : 'Login here'}
              </button>
            </p>
          </div>
        </div>
      </div>
  );
}