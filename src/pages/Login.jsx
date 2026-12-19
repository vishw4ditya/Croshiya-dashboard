import { useState } from 'react';
import { motion } from 'framer-motion';
import { Lock, Mail, Eye, EyeOff, Loader2, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login, authError } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const displayError = error || authError;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await login(email.trim(), password);
    } catch (err) {
      const code = err?.code || '';
      if (code === 'auth/invalid-credential' || code === 'auth/wrong-password' || code === 'auth/user-not-found') {
        setError('Invalid admin email or password.');
      } else if (code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again shortly.');
      } else {
        setError(err?.message || 'Failed to sign in.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F4F2EE] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="w-full max-w-md bg-white rounded-2xl border border-[#E5E2DC] p-7 sm:p-8 shadow-sm"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="w-11 h-11 rounded-xl bg-[#090909] flex items-center justify-center shrink-0">
            <span className="font-display font-bold text-xl text-[#FF3193]">K</span>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display font-bold text-xl tracking-tight text-[#090909]">
                KNOTÉ
              </span>
              <span className="text-[10px] font-mono-meta uppercase px-2 py-0.5 rounded bg-[#F8C9DC]/70 text-[#090909] font-bold">
                ADMIN
              </span>
            </div>
            <p className="text-xs text-[#666666]">Crochet Studio Management</p>
          </div>
        </div>

        <h1 className="font-display text-xl font-bold text-[#090909]">Sign in to Dashboard</h1>
        <p className="text-xs text-[#666666] mt-1">
          Use your Firebase Admin credentials to manage products, orders, and Firestore data.
        </p>

        {displayError && (
          <div className="mt-4 p-3 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-2 text-xs text-rose-700">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{displayError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 mt-5">
          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Admin Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[#999999] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@knote.in"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#090909] mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#999999] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-[#E5E2DC] text-sm focus:outline-none focus:border-[#FF3193]"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#999999] hover:text-[#090909] cursor-pointer"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 rounded-xl bg-[#FF3193] hover:bg-[#e0247f] disabled:opacity-60 text-white text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Signing in...
              </>
            ) : (
              'Sign In'
            )}
          </button>
        </form>
      </motion.div>
    </div>
  );
}
