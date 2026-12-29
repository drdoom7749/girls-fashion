import React, { useEffect, useState } from 'react';
import { Eye, EyeOff, Mail, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { isValidEmail } from '../lib/validation';

interface AuthFormProps {
  initialMode?: 'signin' | 'signup';
  onSuccess?: () => void;
  compact?: boolean;
}

const GoogleIcon: React.FC = () => (
  <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.85-.07-1.68-.22-2.48H12v4.69h6.44a5.51 5.51 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.57-5.15 3.57-8.83z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.93-2.9l-3.87-3c-1.07.72-2.44 1.15-4.06 1.15-3.12 0-5.77-2.11-6.71-4.95H1.29v3.1A12 12 0 0 0 12 24z"
    />
    <path
      fill="#FBBC05"
      d="M5.29 14.3a7.21 7.21 0 0 1 0-4.6V6.6H1.29a12 12 0 0 0 0 10.8l4-3.1z"
    />
    <path
      fill="#EA4335"
      d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.29 6.6l4 3.1c.94-2.84 3.59-4.95 6.71-4.95z"
    />
  </svg>
);

export const AuthForm: React.FC<AuthFormProps> = ({ initialMode = 'signin', onSuccess, compact = false }) => {
  const { loginWithGoogle, loginWithEmail, registerWithEmail, sendPasswordReset } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup' | 'reset'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');

  useEffect(() => {
    setMode(initialMode);
    setError('');
    setInfo('');
  }, [initialMode]);

  const handleGoogle = async () => {
    setError('');
    setInfo('');
    setBusy(true);
    try {
      const ok = await loginWithGoogle();
      if (ok && onSuccess) onSuccess();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setInfo('');

    if (!isValidEmail(email)) {
      setError('Please enter a valid email address.');
      return;
    }

    setBusy(true);
    try {
      if (mode === 'reset') {
        const res = await sendPasswordReset(email);
        if (res.ok) {
          setInfo('Password reset link sent. Please check your inbox.');
        } else {
          setError(res.error || 'Could not send reset link.');
        }
        return;
      }

      if (password.length < 6) {
        setError('Password must be at least 6 characters.');
        return;
      }

      if (mode === 'signup') {
        if (name.trim().length < 2) {
          setError('Please enter your full name.');
          return;
        }
        const res = await registerWithEmail(name, email, password);
        if (res.ok) {
          if (onSuccess) onSuccess();
        } else {
          setError(res.error || 'Could not create account.');
        }
        return;
      }

      const res = await loginWithEmail(email, password);
      if (res.ok) {
        if (onSuccess) onSuccess();
      } else {
        setError(res.error || 'Could not sign in.');
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={compact ? 'space-y-4' : 'space-y-5 max-w-md mx-auto w-full text-left'}>
      {/* Mode Heading */}
      <div className={compact ? 'space-y-1' : 'text-center space-y-1.5'}>
        <h2 className="font-display text-3xl font-semibold text-[#3C1F34]">
          {mode === 'signin'
            ? 'Welcome Back'
            : mode === 'signup'
            ? 'Create Account'
            : 'Reset Password'}
        </h2>
        <p className="text-xs text-[#6E5666]">
          {mode === 'signin'
            ? 'Sign in to access your wishlist, orders, and saved addresses.'
            : mode === 'signup'
            ? 'Join GLAMORA for personalized edits and effortless checkout.'
            : 'Enter your email address to receive a password reset link.'}
        </p>
      </div>

      {/* Mode Tabs (hidden in reset view) */}
      {mode !== 'reset' && (
        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F5EBF0] border border-[#E9DDE2]">
          <button
            type="button"
            onClick={() => {
              setMode('signin');
              setError('');
              setInfo('');
            }}
            className={`py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              mode === 'signin'
                ? 'bg-[#3C1F34] text-white'
                : 'text-[#5A4252] hover:text-[#3C1F34]'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('signup');
              setError('');
              setInfo('');
            }}
            className={`py-2 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              mode === 'signup'
                ? 'bg-[#3C1F34] text-white'
                : 'text-[#5A4252] hover:text-[#3C1F34]'
            }`}
          >
            Create Account
          </button>
        </div>
      )}

      {/* Google Sign In */}
      <button
        type="button"
        disabled={busy}
        onClick={() => void handleGoogle()}
        className="w-full py-3 px-4 rounded-full bg-white border border-[#DECED5] hover:border-[#3C1F34] text-[#3C1F34] text-sm font-medium inline-flex items-center justify-center gap-2.5 transition-colors disabled:opacity-60 cursor-pointer"
      >
        <GoogleIcon />
        Continue with Google
      </button>

      <div className="flex items-center gap-3 text-[11px] text-[#8E7786]">
        <span className="flex-1 h-px bg-[#E9DDE2]" />
        <span>or use email</span>
        <span className="flex-1 h-px bg-[#E9DDE2]" />
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-[#FDF2F2] border border-[#F2CCCC] text-xs text-[#8C2F2F] leading-relaxed">
          {error}
        </div>
      )}
      {info && (
        <div className="p-3 rounded-xl bg-[#F4F8F4] border border-[#CCE0CC] text-xs text-[#2E5D34] leading-relaxed">
          {info}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === 'signup' && (
          <div>
            <label className="block text-xs font-medium text-[#3C1F34] mb-1">Full Name</label>
            <input
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ananya Sharma"
              className="w-full px-4 py-2.5 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
            />
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-[#3C1F34] mb-1">Email Address</label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#8E7786] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
            />
          </div>
        </div>

        {mode !== 'reset' && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-medium text-[#3C1F34]">Password</label>
              {mode === 'signin' && (
                <button
                  type="button"
                  onClick={() => {
                    setMode('reset');
                    setError('');
                    setInfo('');
                  }}
                  className="text-[11px] text-[#9C5C54] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className="w-full px-4 pr-10 py-2.5 rounded-xl bg-white border border-[#E2D2D8] text-sm text-[#3C1F34] focus:outline-none focus:border-[#3C1F34]"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                onClick={() => setShowPassword((v) => !v)}
                className="p-1.5 text-[#8E7786] hover:text-[#3C1F34] absolute right-2 top-1/2 -translate-y-1/2 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={busy}
          className="w-full py-3 rounded-full bg-[#3C1F34] hover:bg-[#532C48] disabled:opacity-60 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          {busy
            ? 'Please wait...'
            : mode === 'signin'
            ? 'Sign In'
            : mode === 'signup'
            ? 'Create Account'
            : 'Send Reset Link'}
        </button>
      </form>

      {mode === 'reset' && (
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setError('');
            setInfo('');
          }}
          className="w-full text-xs text-[#6E5666] hover:text-[#3C1F34] underline cursor-pointer"
        >
          Back to Sign In
        </button>
      )}
    </div>
  );
};

export const AuthModal: React.FC = () => {
  const { authModalOpen, authModalMode, closeAuthModal } = useStore();

  useEffect(() => {
    if (!authModalOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeAuthModal();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [authModalOpen, closeAuthModal]);

  if (!authModalOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to GLAMORA"
    >
      <div
        className="absolute inset-0 bg-[#2D1827]/45 backdrop-blur-[2px]"
        onClick={closeAuthModal}
      />
      <div className="relative w-full max-w-md bg-[#FFFCFA] rounded-3xl p-6 sm:p-8 border border-[#E9DDE2] shadow-2xl">
        <button
          type="button"
          onClick={closeAuthModal}
          aria-label="Close sign in dialog"
          className="absolute right-4 top-4 w-9 h-9 rounded-full flex items-center justify-center text-[#6E5666] hover:bg-[#F5E6EC] hover:text-[#3C1F34] cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
        <AuthForm initialMode={authModalMode} compact onSuccess={closeAuthModal} />
      </div>
    </div>
  );
};
