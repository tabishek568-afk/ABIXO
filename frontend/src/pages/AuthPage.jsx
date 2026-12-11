import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import SEOHead from '../components/common/SEOHead';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { authAPI } from '../api/services';

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login, register, isAuthenticated, user } = useAuth();
  const { showToast } = useToast();

  const initialMode = searchParams.get('mode') || 'login';
  const [mode, setMode] = useState(initialMode); // login | register | forgot | reset
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [resetToken, setResetToken] = useState(searchParams.get('token') || '');
  const [devResetHint, setDevResetHint] = useState('');

  useEffect(() => {
    if (isAuthenticated && mode !== 'reset') {
      navigate(user?.role === 'admin' ? '/admin' : '/account', { replace: true });
    }
  }, [isAuthenticated, user, navigate, mode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      if (mode === 'login') {
        const loggedUser = await login(email, password);
        showToast(`Welcome back, ${loggedUser.name}`);
        navigate(loggedUser.role === 'admin' ? '/admin' : '/account');
      } else if (mode === 'register') {
        const regUser = await register({ name, email, phone, password });
        showToast(`Welcome to ABIXO, ${regUser.name}`);
        navigate('/account');
      } else if (mode === 'forgot') {
        const res = await authAPI.forgotPassword(email);
        showToast(res.message);
        if (res.devResetToken) {
          setResetToken(res.devResetToken);
          setDevResetHint(res.devResetToken);
          setMode('reset');
        }
      } else if (mode === 'reset') {
        const res = await authAPI.resetPassword({ token: resetToken, password });
        showToast(res.message);
        setPassword('');
        setMode('login');
      }
    } catch (err) {
      showToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="abixo-container py-14 sm:py-24 max-w-lg">
      <SEOHead title="Account Access" description="Sign in or create an ABIXO customer account." />

      <div className="border border-[#090909] p-7 sm:p-10 bg-white">
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#242424]/70 font-semibold">
          ABIXO Client Portal
        </p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold uppercase tracking-tight mt-1 mb-6">
          {mode === 'login' && 'Sign In'}
          {mode === 'register' && 'Create Account'}
          {mode === 'forgot' && 'Forgot Password'}
          {mode === 'reset' && 'Reset Password'}
        </h1>

        {devResetHint && mode === 'reset' && (
          <div className="mb-5 bg-[#F5F4F0] border border-[#090909]/30 p-3 text-xs">
            <p className="font-semibold uppercase tracking-wider">Development Reset Token</p>
            <p className="mt-1">
              SMTP is not configured in <code>.env</code>, so your reset token has been pre-filled
              below. Enter your new password to finish resetting.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {mode === 'register' && (
            <>
              <input
                type="text"
                required
                placeholder="Full Name *"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="abixo-input"
              />
              <input
                type="tel"
                placeholder="Mobile Number"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="abixo-input"
              />
            </>
          )}

          {mode !== 'reset' && (
            <input
              type="email"
              required
              placeholder="Email Address *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="abixo-input"
            />
          )}

          {mode === 'reset' && (
            <input
              type="text"
              required
              placeholder="Reset Token *"
              value={resetToken}
              onChange={(e) => setResetToken(e.target.value)}
              className="abixo-input"
            />
          )}

          {mode !== 'forgot' && (
            <input
              type="password"
              required
              minLength={6}
              placeholder={mode === 'reset' ? 'New Password (min 6 chars) *' : 'Password *'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="abixo-input"
            />
          )}

          <button type="submit" disabled={loading} className="w-full abixo-btn-primary py-3.5">
            {loading
              ? 'Please Wait...'
              : mode === 'login'
              ? 'Sign In'
              : mode === 'register'
              ? 'Create ABIXO Account'
              : mode === 'forgot'
              ? 'Send Reset Link'
              : 'Update Password'}
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#F5F4F0] flex flex-wrap items-center justify-between gap-2 text-xs">
          {mode === 'login' ? (
            <>
              <button onClick={() => setMode('register')} className="underline font-medium">
                Create an account
              </button>
              <button onClick={() => setMode('forgot')} className="text-[#242424]/75 hover:underline">
                Forgot password?
              </button>
            </>
          ) : (
            <button onClick={() => setMode('login')} className="underline font-medium">
              Back to Sign In
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
