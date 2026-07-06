import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Mail, Lock, Sparkles, LogIn, ChevronRight, UserCheck, Shield } from 'lucide-react';
import { UserRole } from '../types';

interface LoginScreenProps {
  onLogin: (name: string, email: string, role: UserRole) => void;
}

export default function LoginScreen({ onLogin }: LoginScreenProps) {
  const [name, setName] = useState('Elamathi');
  const [email, setEmail] = useState('elamathi902@gmail.com');
  const [role, setRole] = useState<UserRole>('Student');
  const [password, setPassword] = useState('••••••••');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      onLogin(name, email, role);
      setIsSubmitting(false);
    }, 800);
  };

  const handleGoogleLogin = () => {
    setIsSubmitting(true);
    setTimeout(() => {
      onLogin('Elamathi (Google)', 'elamathi902@gmail.com', 'Student');
      setIsSubmitting(false);
    }, 1000);
  };

  return (
    <div id="login-screen" className="min-h-screen bg-slate-950 text-slate-100 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Absolute Decorative Circles */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-lg bg-slate-900/60 backdrop-blur-xl border border-slate-800 rounded-3xl shadow-2xl p-8 relative"
      >
        {/* Glow Header */}
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-teal-500 via-emerald-400 to-indigo-500 rounded-t-3xl" />

        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 bg-teal-500/10 border border-teal-500/20 px-3 py-1.5 rounded-full text-teal-400 text-xs font-semibold mb-3 tracking-wide">
            <Sparkles className="h-3 w-3 animate-pulse" />
            AI INTERVIEW & RESUME INTELLIGENCE
          </div>
          <h1 className="text-3xl font-extrabold text-slate-50 tracking-tight leading-tight">
            Elevate Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-emerald-300 to-indigo-400">Career Readiness</span>
          </h1>
          <p className="text-slate-400 text-sm mt-2 max-w-sm mx-auto">
            Upload your resume, chat with our context-aware agent, and simulate professional mock interviews with real-time feedback.
          </p>
        </div>

        {/* Action Button: Google OAuth */}
        <button
          id="btn-google-signin"
          type="button"
          onClick={handleGoogleLogin}
          disabled={isSubmitting}
          className="w-full flex items-center justify-center gap-3 bg-slate-800 hover:bg-slate-750 text-slate-200 border border-slate-700/80 px-4 py-3 rounded-xl font-medium transition-all duration-200 active:scale-[0.98] cursor-pointer"
        >
          {/* Custom vector Google Icon */}
          <svg className="h-5 w-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22c-.87-2.6-1.12-4.13.81-6.63z" />
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
          </svg>
          Continue with Google
        </button>

        <div className="flex items-center my-6">
          <div className="flex-grow border-t border-slate-800" />
          <span className="mx-3 text-xs text-slate-500 font-semibold tracking-wider uppercase">Or sign in with account</span>
          <div className="flex-grow border-t border-slate-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Full Name</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <UserCheck className="h-4 w-4" />
              </span>
              <input
                id="login-name-input"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 pl-10 pr-4 py-2.5 rounded-xl text-sm text-slate-100 placeholder-slate-600 outline-none transition-all duration-200"
                placeholder="Your Name"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                <Mail className="h-4 w-4" />
              </span>
              <input
                id="login-email-input"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 pl-10 pr-4 py-2.5 rounded-xl text-sm text-slate-100 placeholder-slate-600 outline-none transition-all duration-200"
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Password</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-500">
                  <Lock className="h-4 w-4" />
                </span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 pl-10 pr-4 py-2.5 rounded-xl text-sm text-slate-100 outline-none transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">
                <span className="flex items-center gap-1">
                  <Shield className="h-3 w-3 text-teal-400" />
                  Access Role
                </span>
              </label>
              <select
                id="login-role-select"
                value={role}
                onChange={(e) => setRole(e.target.value as UserRole)}
                className="w-full bg-slate-950 border border-slate-800 focus:border-teal-500 focus:ring-1 focus:ring-teal-500 px-3 py-2.5 rounded-xl text-sm text-slate-100 outline-none cursor-pointer transition-all duration-200"
              >
                <option value="Student">Student (Own Resumes)</option>
                <option value="Interviewer">Interviewer (All Access)</option>
                <option value="Admin">Admin (Full Control)</option>
              </select>
            </div>
          </div>

          <button
            id="btn-login-submit"
            type="submit"
            disabled={isSubmitting}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-teal-500 to-emerald-400 hover:from-teal-650 hover:to-emerald-550 text-slate-950 font-bold px-4 py-3 rounded-xl transition-all duration-200 active:scale-[0.98] mt-6 disabled:opacity-50 cursor-pointer"
          >
            {isSubmitting ? (
              <span className="flex items-center gap-2">
                Authenticating...
              </span>
            ) : (
              <>
                Sign In to Dashboard
                <ChevronRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Demo instructions */}
        <div className="mt-6 border-t border-slate-800/80 pt-4 text-center">
          <p className="text-[11px] text-slate-500 font-medium">
            💡 <span className="text-slate-400">Demo Mode Activated:</span> Switch roles inside the selection box to test secure document permissions in the RBAC system.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
