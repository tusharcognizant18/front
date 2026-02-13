 
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
import { useForm } from 'react-hook-form';
 
// Email regex
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
 
// Password regex: 8+ chars, 1 uppercase, 1 lowercase, 1 digit, 1 special
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[ !"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]).{8,}$/;
 
export default function Login() {
  const navigate = useNavigate();
  const { customerLogin, underwriterLogin, adminLogin } = useAuth();
  const [role, setRole] = useState('customer'); // unchanged
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
 
  const {
    register,
    handleSubmit,
    formState: { errors },
    trigger,
  } = useForm({ mode: 'onChange' });
 
  const onSubmit = async ({ email, password }) => {
    setError('');
    setLoading(true);
 
    try {
      let success = false;
      let detectedRole = 'customer';
 
      if (email.includes('underwriter')) {
        success = await underwriterLogin(email, password);
        detectedRole = 'underwriter';
      } else if (email.includes('admin')) {
        success = await adminLogin(email, password);
        detectedRole = 'admin';
      } else {
        success = await customerLogin(email, password);
        detectedRole = 'customer';
      }
 
      if (success) {
        if (detectedRole === 'underwriter') navigate('/underwriter/dashboard');
        else if (detectedRole === 'admin') navigate('/admin/dashboard');
        else navigate('/customer/dashboard');
      } else {
        setError('Invalid email or password');
      }
    } catch {
      setError('Login failed');
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 flex items-center justify-center py-8 sm:py-12 px-3 sm:px-4">
        <div className="w-full max-w-md animate-fadeIn">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-lg">
            {/* Header with gradient background */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 sm:px-8 py-5 sm:py-6">
              <div className="flex justify-center mb-3">
                <img src="/LoginIcon.webp" alt="Login" className="w-12 h-12 rounded-full object-contain" />
              </div>
              <h1 className="text-xl sm:text-2xl font-bold text-center text-white mb-1">Welcome Back</h1>
              <p className="text-center text-indigo-100 text-xs">Login to your RiskGuard account</p>
            </div>

            <div className="p-6 sm:p-8">
              {error && (
                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg animate-slideInRight">
                  <p className="text-red-700 text-sm font-medium">{error}</p>
                </div>
              )}

              {/* Disable native HTML validation */}
              <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">Email Address</label>
                <input
                  type="email"
                  placeholder="you@example.com"
                  aria-invalid={!!errors.email}
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                    errors.email ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                  {...register('email', {
                    required: 'Email is required',
                    pattern: {
                      value: emailRegex,
                      message: 'Please enter a valid email address',
                    },
                  })}
                  onBlur={() => trigger('email')}
                />
                {errors.email && (
                  <p className="text-red-600 text-xs mt-2 font-medium">{errors.email.message}</p>
                )}
                <p className="text-xs text-slate-500 mt-2">
                  Use customer, underwriter@, or admin@ email
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">Password</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  aria-invalid={!!errors.password}
                  className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                    errors.password ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                  {...register('password', {
                    required: 'Password is required',
                    pattern: {
                      value: passwordRegex,
                      message:
                        'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
                    },
                  })}
                  onBlur={() => trigger('password')}
                />
                {errors.password && (
                  <p className="text-red-600 text-xs mt-2 font-medium">{errors.password.message}</p>
                )}
              </div>

              <div className="flex justify-end mb-2">
                <Link to="/forgot-password" className="text-xs text-indigo-600 hover:text-indigo-700 font-medium transition-colors duration-200">
                  Forgot Password?
                </Link>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:from-indigo-700 hover:to-indigo-800 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-slate-200">
              <p className="text-center text-slate-600 text-sm mb-4">Don't have an account?</p>
              <Link
                to="/register"
                className="block w-full px-4 py-2.5 rounded-lg border-2 border-indigo-600 text-indigo-600 font-semibold text-sm text-center hover:bg-indigo-600 hover:text-white transition-all duration-200 active:scale-95"
              >
                Create Account
              </Link>
            </div>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}