import React from 'react';
import { ShieldCheck, AlertCircle, Mail, Lock, Eye, EyeOff, Loader2, ArrowRight } from 'lucide-react';

interface SignInModalProps {
  isOpen: boolean;
  onClose: () => void;
  email: string;
  setEmail: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  errorMessage: string;
  setErrorMessage: (val: string) => void;
  isSubmitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export const SignInModal: React.FC<SignInModalProps> = ({
  isOpen,
  onClose,
  email,
  setEmail,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  errorMessage,
  setErrorMessage,
  isSubmitting,
  onSubmit
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0a1e1b]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to CarePlus Healthcare"
    >
      <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl border border-[#cbe7e2] overflow-hidden p-8 sm:p-10 space-y-6 relative animate-in fade-in duration-200">
        <button
          onClick={onClose}
          aria-label="Close sign in dialog"
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-700 font-bold p-1 rounded-full text-sm cursor-pointer"
        >
          ✕
        </button>

        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#e6f5f2] border border-[#cbe7e2] text-[#0c756e] flex items-center justify-center mx-auto mb-3 shadow-xs">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <h2 className="text-2xl font-black text-[#132e2b] tracking-tight">Sign in to CarePlus Healthcare</h2>
          <p className="text-xs text-[#4d7872] leading-relaxed">Enter your credentials to continue</p>
        </div>

        {errorMessage && (
          <div role="alert" className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-600" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={onSubmit} className="space-y-4 pt-1">
          <div>
            <label className="block text-xs font-bold text-[#234c47] mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email"
                className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-[#d6ebe7] rounded-xl text-xs font-semibold text-[#132e2b] focus:bg-white focus:border-[#0c756e] transition outline-none"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-xs font-bold text-[#234c47]">Password</label>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setErrorMessage('Please contact hospital administration at +91 80 2345 6789 to reset credentials.');
                }}
                className="text-[11px] font-semibold text-[#0c756e] hover:underline"
              >
                Forgot password?
              </a>
            </div>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-[#d6ebe7] rounded-xl text-xs font-semibold text-[#132e2b] focus:bg-white focus:border-[#0c756e] transition outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1 text-slate-400 hover:text-slate-600 absolute right-2.5 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3 bg-[#0c756e] hover:bg-[#095e58] text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition disabled:opacity-50 mt-4 cursor-pointer"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <span>Sign In</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
};
