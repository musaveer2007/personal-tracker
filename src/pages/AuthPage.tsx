import { useState } from 'react';
import { supabase } from '../lib/supabase';
import { Activity, Mail, Lock, AlertCircle, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const AuthPage = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    
    try {
      if (isLogin) {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      } else {
        const { error } = await supabase.auth.signUp({ email, password });
        if (error) throw error;
      }
      // On success, onAuthStateChange in auth store will redirect or update state.
      navigate('/');
    } catch (err: any) {
      let message = err?.message || 'Authentication failed';
      if (message.includes('<!doctype') || message.includes('is not valid JSON') || message.includes('Failed to fetch')) {
        message = 'Cannot connect to Supabase backend. Your Supabase project is likely paused due to inactivity (free tier) or the database URL is unreachable. Please restore the project in your Supabase dashboard or use Demo Mode below.';
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4">
      <div className="text-center mb-8">
        <div className="w-14 h-14 rounded-2xl apple-glass flex items-center justify-center mx-auto mb-4">
          <Activity className="w-7 h-7 text-amber-400" />
        </div>
        <h1 className="text-3xl md:text-4xl font-black tracking-widest text-white uppercase">
          PERSONAL TRACKER
        </h1>
        <p className="text-xs font-bold tracking-widest text-slate-400 uppercase mt-2">
          {isLogin ? 'Welcome Back' : 'Create Your Identity'}
        </p>
      </div>

      <div className="w-full max-w-md apple-glass-elevated p-8 rounded-3xl">
        {error && (
          <div className="mb-6 p-4 bg-rose-500/15 border border-rose-400/25 rounded-2xl flex items-start text-rose-300 text-sm backdrop-blur-md">
            <AlertCircle className="w-5 h-5 mr-3 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-5">
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Email Address
            </label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full apple-input py-3 pl-11 pr-4"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Password
            </label>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full apple-input py-3 pl-11 pr-4"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading}
            className="w-full btn-primary uppercase tracking-wider py-3 flex items-center justify-center disabled:opacity-50"
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : (isLogin ? 'Sign In' : 'Create Account')}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button 
            type="button"
            onClick={() => setIsLogin(!isLogin)}
            className="text-xs font-bold text-slate-400 uppercase tracking-wider hover:text-amber-400 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Sign in"}
          </button>
        </div>

        <div className="mt-6 pt-6 border-t border-white/[0.1] text-center">
          <p className="text-xs text-slate-400 uppercase tracking-wider mb-3">Or continue without signing in:</p>
          <div className="flex gap-2">
            <button 
              type="button"
              onClick={() => navigate('/profile/musaveer/today')}
              className="flex-1 btn-secondary text-xs font-bold uppercase tracking-wider py-3"
            >
              Continue as Musaveer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
