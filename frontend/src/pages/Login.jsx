 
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
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-primary-light py-3 px-4">
        <div className="w-full max-w-md card">
          <div className="card-body">
            <div className="flex justify-center mb-2">
              <img src="/LoginIcon.webp" alt="Login Icon" className="h-12" />
            </div>
            <h1 className="text-2xl font-bold text-center mb-1">Login</h1>
            <p className="text-center text-gray-600 text-sm mb-6">Welcome to RiskGuard</p>
 
            {error && <div className="alert alert-error mb-4">{error}</div>}
 
            {/* Disable native HTML validation */}
            <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  aria-invalid={!!errors.email}
                  className={`${errors.email ? 'border-red-500 focus:border-red-600 focus:ring-red-600' : ''}`}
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
                  <p className="text-red-600 text-xs mt-1">{errors.email.message}</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Customer, underwriter, or admin email
                </p>
              </div>
 
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  placeholder="Enter your password"
                  aria-invalid={!!errors.password}
                  className={`${errors.password ? 'border-red-500 focus:border-red-600 focus:ring-red-600' : ''}`}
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
                  <p className="text-red-600 text-xs mt-1">{errors.password.message}</p>
                )}
              </div>
 
              <div className="flex justify-end">
                <Link to="/forgot-password" className="text-sm text-blue-600 hover:text-blue-700">
                  Forgot Password?
                </Link>
              </div>
 
              <button type="submit" disabled={loading} className="btn-primary btn-block">
                {loading ? 'Logging in...' : 'Login'}
              </button>
            </form>
 
            <div className="mt-3 pt-3 border-t text-center">
              <p className="text-sm text-gray-600 mb-4">New to RiskGuard?</p>
              <Link to="/register" className="btn-secondary btn-block">Create Customer Account</Link>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}