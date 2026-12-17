import React, { useState } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { GoogleLogin, useGoogleLogin } from '@react-oauth/google';
import { useAuth } from '../hooks/useAuth';
import { BrassDeepam, SacredLotus, TempleBell } from '../components/ui/TempleMotifs';

export default function Auth() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleStatusText, setGoogleStatusText] = useState('');

  const { login, register, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirectUrl = searchParams.get('redirect') || '/account';

  // Official Google OAuth 2.0 Account Chooser Popup
  const triggerGoogleOAuth = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      try {
        setError('');
        setSuccessMsg('');
        setGoogleLoading(true);
        setGoogleStatusText('Authenticating with Google...');
        
        // Exchange Google Access Token with server for secure verification
        const userData = await loginWithGoogle({ accessToken: tokenResponse.access_token });
        setSuccessMsg(`Welcome, ${userData.name || 'Devotee'}! Signing you in...`);
        setTimeout(() => {
          navigate(redirectUrl);
        }, 400);
      } catch (err: any) {
        setError(err.response?.data?.error?.message || err.message || 'Google authentication failed');
      } finally {
        setGoogleLoading(false);
        setGoogleStatusText('');
      }
    },
    onError: (errorResponse: any) => {
      console.warn('Google OAuth response:', errorResponse);
      if (errorResponse?.error === 'popup_closed_by_user' || errorResponse?.error === 'popup_closed') {
        setError('Google sign-in was cancelled.');
      } else if (errorResponse?.error === 'access_denied') {
        setError('Access was denied during Google sign-in.');
      } else {
        setError(errorResponse?.error_description || 'Unable to open Google Sign-In. Please allow popups.');
      }
      setGoogleLoading(false);
      setGoogleStatusText('');
    },
    onNonOAuthError: (nonOAuthErr: any) => {
      if (nonOAuthErr?.type === 'popup_failed_to_open') {
        setError('Google popup was blocked by your browser. Please allow popups and try again.');
      } else {
        setError('Google sign-in window was closed before completing sign-in.');
      }
      setGoogleLoading(false);
      setGoogleStatusText('');
    },
    flow: 'implicit',
  });

  const handleGoogleSignInClick = () => {
    setError('');
    setSuccessMsg('');
    setGoogleLoading(true);
    setGoogleStatusText('Opening Google Account Chooser...');
    try {
      triggerGoogleOAuth();
      setTimeout(() => {
        setGoogleLoading(false);
        setGoogleStatusText('');
      }, 15000);
    } catch (e: any) {
      setError(e.message || 'Failed to initiate Google authentication');
      setGoogleLoading(false);
      setGoogleStatusText('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);
    try {
      if (mode === 'login') {
        await login(form.email, form.password);
      } else {
        if (form.password !== form.confirmPassword) {
          setError('Passwords do not match');
          setLoading(false);
          return;
        }
        if (form.password.length < 6) {
          setError('Password must be at least 6 characters');
          setLoading(false);
          return;
        }
        await register({ name: form.name, email: form.email, phone: form.phone, password: form.password });
      }
      setSuccessMsg('Authentication successful! Redirecting...');
      setTimeout(() => {
        navigate(redirectUrl);
      }, 400);
    } catch (err: any) {
      setError(err.response?.data?.error?.message || err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative min-h-[90vh] py-12 px-4 flex items-center justify-center overflow-hidden bg-gradient-to-b from-[#160202] via-[#280808] to-[#100101]">
      {/* Background Gopuram Watermark & Atmosphere */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-25 mix-blend-luminosity pointer-events-none filter blur-[0.5px]"
        style={{ backgroundImage: "url('/media/photos/temple_gopuram_hero.svg')" }}
      />
      
      {/* Sacred Golden Glow & Radiant Lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[550px] bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-20 left-10 w-96 h-96 bg-red-950/30 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -top-10 right-10 w-96 h-96 bg-amber-600/10 rounded-full blur-2xl pointer-events-none" />

      {/* Main Temple Auth Card */}
      <div className="relative z-10 w-full max-w-lg">
        {/* Sacred Chanting Banner Header */}
        <div className="text-center mb-6">
          <div className="inline-flex items-center justify-center gap-3 px-4 py-1.5 rounded-full bg-amber-950/80 border border-amber-500/40 text-amber-300 mb-3 shadow-inner">
            <BrassDeepam className="w-4 h-4 text-amber-400 animate-pulse" />
            <span className="text-xs font-serif tracking-widest uppercase font-semibold">
              ॥ ॐ నమో వేంకటేశాయ ॥ OM NAMO VENKATESAYA ॥
            </span>
            <BrassDeepam className="w-4 h-4 text-amber-400 animate-pulse" />
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-amber-100 tracking-wide drop-shadow-md">
            శ్రీ రంగనాథ స్వామి వారి దివ్య క్షేత్రం
          </h1>
          <p className="text-amber-200/80 text-xs sm:text-sm font-medium mt-1">
            Sri Ranganatha Swamy Temple • Devotee Digital Portal
          </p>
        </div>

        {/* Temple Frame Container */}
        <div className="relative bg-[#1f0707]/90 backdrop-blur-md rounded-3xl p-6 sm:p-8 shadow-2xl border-2 border-amber-500/40 overflow-hidden">
          {/* Ornamental Gold Corner Accents */}
          <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-amber-400 pointer-events-none" />
          <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-amber-400 pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-amber-400 pointer-events-none" />
          <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-amber-400 pointer-events-none" />

          {/* Temple Portal Sign-In Heading */}
          <div className="flex items-center justify-between border-b border-amber-500/20 pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-amber-900/60 border border-amber-400/50 flex items-center justify-center text-amber-300">
                <TempleBell className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h2 className="text-lg font-serif font-bold text-amber-100">
                  {mode === 'login' ? 'Devotee Sign In' : 'Devotee Registration'}
                </h2>
                <p className="text-[11px] text-amber-300/70">
                  {mode === 'login' ? 'Access your Seva bookings & sacred passes' : 'Register to book daily and special Sevas'}
                </p>
              </div>
            </div>
            <SacredLotus className="w-6 h-6 text-amber-400/60" />
          </div>

          {/* Google Official Sign-In Section */}
          <div className="space-y-3 mb-6">
            <div className="flex justify-center">
              <GoogleLogin
                onSuccess={async (credentialResponse) => {
                  if (!credentialResponse.credential) {
                    setError('No Google credential returned.');
                    return;
                  }
                  try {
                    setError('');
                    setSuccessMsg('');
                    setGoogleLoading(true);
                    setGoogleStatusText('Verifying Google credential...');
                    const userData = await loginWithGoogle({ credential: credentialResponse.credential });
                    setSuccessMsg(`Welcome, ${userData.name || 'Devotee'}! Signing you in...`);
                    setTimeout(() => navigate(redirectUrl), 400);
                  } catch (err: any) {
                    setError(err.response?.data?.error?.message || err.message || 'Google authentication failed');
                  } finally {
                    setGoogleLoading(false);
                    setGoogleStatusText('');
                  }
                }}
                onError={() => {
                  setError('Google Sign-In could not complete. Please verify popup/cookies or use Email Sign-In below.');
                }}
                theme="filled_blue"
                size="large"
                text="continue_with"
                shape="pill"
                width="340"
              />
            </div>

            <button
              type="button"
              onClick={handleGoogleSignInClick}
              disabled={googleLoading || loading}
              className="w-full py-3 px-4 bg-white hover:bg-stone-50 text-stone-800 font-semibold text-sm rounded-xl border border-amber-300/80 shadow-md flex items-center justify-center gap-3 transition duration-200 active:scale-[0.99] disabled:opacity-60 cursor-pointer"
            >
              {/* Official Google G Logo */}
              <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24">
                <path
                  fill="#4285F4"
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                />
                <path
                  fill="#34A853"
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                />
                <path
                  fill="#FBBC05"
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                />
                <path
                  fill="#EA4335"
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                />
              </svg>
              <span>{googleLoading ? googleStatusText || 'Opening Google...' : 'Continue with Google'}</span>
            </button>
          </div>

          {/* Devotional Divider */}
          <div className="relative flex items-center justify-center my-6">
            <div className="border-t border-amber-500/30 flex-1" />
            <span className="bg-[#1f0707] px-3 text-[11px] font-semibold text-amber-400 uppercase tracking-widest flex items-center gap-1.5 whitespace-nowrap shrink-0">
              <span>✦</span> Or with Email <span>✦</span>
            </span>
            <div className="border-t border-amber-500/30 flex-1" />
          </div>

          {/* Mode Switcher */}
          <div className="flex bg-amber-950/60 p-1 rounded-xl border border-amber-500/30 mb-5">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                mode === 'login'
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                  : 'text-amber-200/70 hover:text-amber-100'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
                setSuccessMsg('');
              }}
              className={`flex-1 py-2 rounded-lg text-xs sm:text-sm font-semibold transition cursor-pointer ${
                mode === 'register'
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md'
                  : 'text-amber-200/70 hover:text-amber-100'
              }`}
            >
              Register Devotee
            </button>
          </div>

          {/* Alerts */}
          {error && (
            <div className="mb-4 p-3.5 bg-red-950/80 border border-red-500/50 rounded-xl text-red-200 text-xs leading-relaxed flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 bg-emerald-950/80 border border-emerald-500/50 rounded-xl text-emerald-200 text-xs leading-relaxed flex items-center gap-2">
              <span className="text-base">🙏</span>
              <span>{successMsg}</span>
            </div>
          )}

          {/* Email / Password Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                  Full Name <span className="text-amber-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="Devotee Name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#120303]/90 border border-amber-500/40 rounded-xl text-sm text-amber-50 placeholder-amber-200/40 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                Email Address <span className="text-amber-400">*</span>
              </label>
              <input
                type="email"
                required
                autoComplete="email"
                placeholder="e.g. devotee@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#120303]/90 border border-amber-500/40 rounded-xl text-sm text-amber-50 placeholder-amber-200/40 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                  Phone Number <span className="text-amber-400">*</span>
                </label>
                <input
                  type="tel"
                  required
                  autoComplete="tel"
                  placeholder="e.g. +91 9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#120303]/90 border border-amber-500/40 rounded-xl text-sm text-amber-50 placeholder-amber-200/40 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                Password <span className="text-amber-400">*</span>
              </label>
              <input
                type="password"
                required
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                placeholder="Enter account password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#120303]/90 border border-amber-500/40 rounded-xl text-sm text-amber-50 placeholder-amber-200/40 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
              />
            </div>

            {mode === 'register' && (
              <div>
                <label className="block text-xs font-semibold text-amber-200/90 mb-1">
                  Confirm Password <span className="text-amber-400">*</span>
                </label>
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="Re-enter password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#120303]/90 border border-amber-500/40 rounded-xl text-sm text-amber-50 placeholder-amber-200/40 focus:ring-2 focus:ring-amber-400 focus:border-amber-400 outline-none transition"
                />
              </div>
            )}

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full py-3 bg-gradient-to-r from-amber-500 via-amber-400 to-amber-500 hover:from-amber-400 hover:to-amber-300 text-stone-950 font-serif font-bold text-sm rounded-xl transition shadow-lg shadow-amber-950/50 disabled:opacity-50 cursor-pointer"
            >
              {loading
                ? 'Validating credentials...'
                : mode === 'login'
                ? 'Sign In to Devotee Portal'
                : 'Create Devotee Account'}
            </button>
          </form>

          {/* Return link */}
          <div className="mt-6 pt-4 border-t border-amber-500/20 text-center text-[11px] text-amber-200/60">
            <Link to="/" className="text-amber-400 hover:text-amber-300 underline font-medium">
              Return to Temple Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}