import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
 
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[ !"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]).{8,}$/;
 
export default function Register() {
  const navigate = useNavigate();
  const { registerUser, verifyOtp } = useAuth();
  const [step, setStep] = useState(1);
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpPopup, setOtpPopup] = useState({ show: false, otp: '' });
  const [copied, setCopied] = useState(false);

  const registerForm = useForm({
    mode: 'onChange',
    defaultValues: { name: '', email: '', password: '', confirmPassword: '' }
  });
 
  const otpForm = useForm({
    mode: 'onChange',
    defaultValues: { otp: '' }
  });
 
  const onSubmitRegister = async (data) => {
    setServerError('');
 
    if (data.password !== data.confirmPassword) {
      registerForm.setError('confirmPassword', {
        type: 'manual',
        message: 'Passwords do not match'
      });
      return;
    }
   
    setLoading(true);
   
    // Step 1: Hit backend to create disabled user and get OTP
    const result = await registerUser({
      name: data.name,
      email: data.email,
      password: data.password
    });
 
    setLoading(false);
 
    if (result.success) {
      setRegisteredEmail(data.email);
      setOtpPopup({ show: true, otp: result.otp });
      setCopied(false);
      setStep(2); // Move to OTP Screen
    } else {
      setServerError('Email already exists or registration failed.');
    }
  };
 
  const onSubmitOtp = async (data) => {
    setServerError('');
    setLoading(true);
 
    // Step 2: Hit backend to verify OTP and fetch JWT
    const success = await verifyOtp(registeredEmail, data.otp);
 
    setLoading(false);
 
    if (success) {
      setStep(3); // Success step
      setTimeout(() => {
        navigate('/customer/dashboard');
      }, 1500);
    } else {
      otpForm.setError('otp', {
        type: 'manual',
        message: 'Invalid or expired OTP. Please try again.'
      });
    }
  };
 
  const handleBackToForm = () => {
    setStep(1);
    otpForm.reset();
    setServerError('');
  };
 
  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Header />
      <main className="flex-1 flex items-center justify-center py-8 sm:py-12 px-3 sm:px-4">
        <div className="w-full max-w-md animate-fadeIn">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-lg">
 
            {/* STEP 1: REGISTRATION FORM */}
            {step === 1 && (
              <>
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 sm:px-8 py-5 sm:py-6">
                  <div className="flex justify-center mb-3">
                    <img src="/Register.webp" alt="Register" className="w-12 h-12 rounded-full object-contain" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-center text-white mb-1">Create Account</h1>
                  <p className="text-center text-indigo-100 text-xs">Join RiskGuard Insurance</p>
                </div>
 
                <div className="p-6 sm:p-8">
                  {serverError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg animate-slideInRight">
                      <p className="text-red-700 text-sm font-medium">{serverError}</p>
                    </div>
                  )}
 
                  <form onSubmit={registerForm.handleSubmit(onSubmitRegister)} noValidate className="space-y-5">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Full Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      aria-invalid={!!registerForm.formState.errors.name}
                      {...registerForm.register('name', {
                        required: 'Name is required',
                        minLength: { value: 2, message: 'Name must be at least 2 characters' },
                        pattern: { value: /^[a-zA-Z\s]+$/, message: 'Name can only contain letters and spaces' }
                      })}
                      onBlur={() => registerForm.trigger('name')}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        registerForm.formState.errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {registerForm.formState.errors.name && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{registerForm.formState.errors.name.message}</p>
                    )}
                  </div>
 
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Email Address</label>
                    <input
                      type="email"
                      placeholder="you@example.com"
                      aria-invalid={!!registerForm.formState.errors.email}
                      {...registerForm.register('email', {
                        required: 'Email is required',
                        pattern: { value: emailRegex, message: 'Please enter a valid email address' }
                      })}
                      onBlur={() => registerForm.trigger('email')}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        registerForm.formState.errors.email ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>
 
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      aria-invalid={!!registerForm.formState.errors.password}
                      {...registerForm.register('password', {
                        required: 'Password is required',
                        pattern: { value: passwordRegex, message: 'Password must be at least 8 characters and include uppercase, lowercase, number, and special character' }
                      })}
                      onBlur={() => registerForm.trigger('password')}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        registerForm.formState.errors.password ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>
 
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Confirm Password</label>
                    <input
                      type="password"
                      placeholder="••••••••"
                      aria-invalid={!!registerForm.formState.errors.confirmPassword}
                      {...registerForm.register('confirmPassword', {
                        required: 'Please confirm your password',
                        validate: (value) => {
                          const pwd = registerForm.getValues('password');
                          return value === pwd || 'Passwords do not match';
                        }
                      })}
                      onBlur={() => registerForm.trigger('confirmPassword')}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        registerForm.formState.errors.confirmPassword ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {registerForm.formState.errors.confirmPassword && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{registerForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>
 
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Creating...' : 'Continue to Verification'}
                  </button>
                </form>
 
                <div className="mt-6 pt-6 border-t border-slate-200">
                  <p className="text-center text-slate-600 text-sm mb-4">Already have an account?</p>
                  <Link
                    to="/login"
                    className="block w-full px-4 py-2.5 rounded-lg border-2 border-indigo-600 text-indigo-600 font-semibold text-sm text-center hover:bg-indigo-50 transition-all duration-200 active:scale-95"
                  >
                    Login
                  </Link>
                </div>
                </div>
              </>
            )}
 
            {/* STEP 2: OTP VERIFICATION */}
            {step === 2 && (
              <>
                <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-6 sm:px-8 py-5 sm:py-6">
                  <div className="flex justify-center mb-3">
                    <img src="/Register.webp" alt="Verify" className="w-20 h-20 object-contain" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-center text-white mb-1">Verify Email</h1>
                  <p className="text-center text-indigo-100 text-xs">Enter the OTP shown in the popup for {registeredEmail}</p>
                </div>
 
                <div className="p-6 sm:p-8">
                  {serverError && (
                    <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg animate-slideInRight">
                      <p className="text-red-700 text-sm font-medium">{serverError}</p>
                    </div>
                  )}
 
                  <form onSubmit={otpForm.handleSubmit(onSubmitOtp)} noValidate className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Verification Code</label>
                    <input
                      type="text"
                      placeholder="000000"
                      maxLength="6"
                      aria-invalid={!!otpForm.formState.errors.otp}
                      {...otpForm.register('otp', {
                        required: 'OTP is required',
                        minLength: { value: 6, message: 'OTP must be 6 digits' }
                      })}
                      onBlur={() => otpForm.trigger('otp')}
                      className={`w-full px-4 py-3 rounded-lg border text-center text-2xl font-semibold tracking-widest transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        otpForm.formState.errors.otp ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {otpForm.formState.errors.otp && (
                      <p className="text-red-600 text-xs mt-2 font-medium">{otpForm.formState.errors.otp.message}</p>
                    )}
                  </div>
 
                  <button
                    type="submit"
                    disabled={loading || otpForm.watch('otp')?.length !== 6}
                    className="w-full px-4 py-3 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-indigo-600/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'Verifying...' : 'Verify Code'}
                  </button>
 
                  <button
                    type="button"
                    onClick={handleBackToForm}
                    className="w-full px-4 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all duration-200 active:scale-95"
                  >
                    Back to Form
                  </button>
                </form>
                </div>
              </>
            )}
 
            {/* STEP 3: SUCCESS MESSAGE */}
            {step === 3 && (
              <>
                <div className="bg-gradient-to-r from-green-600 to-emerald-600 px-6 sm:px-8 py-8">
                  <div className="flex justify-center mb-3">
                    <div className="w-14 h-14 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                      <svg className="w-7 h-7 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                      </svg>
                    </div>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-bold text-center text-white mb-1">Account Created!</h2>
                  <p className="text-center text-green-100 text-xs">Your account has been verified successfully</p>
                </div>
                <div className="p-6 sm:p-8 text-center">
                  <p className="text-slate-600 mb-6">Redirecting to dashboard in a moment...</p>
                  <div className="w-8 h-8 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mx-auto"></div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* OTP POPUP MODAL */}
        {otpPopup.show && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-sm w-full mx-4">
              <div className="text-center">
                <div className="w-14 h-14 rounded-full bg-indigo-100 flex items-center justify-center mx-auto mb-4">
                  <svg className="w-7 h-7 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                  </svg>
                </div>
                <h3 className="text-lg font-bold text-slate-900 mb-2">Your OTP Code</h3>
                <p className="text-sm text-slate-500 mb-4">Copy this OTP and paste it in the verification field</p>
                <div className="bg-slate-100 rounded-lg px-4 py-3 mb-4">
                  <span className="text-2xl font-bold tracking-widest text-indigo-700">{otpPopup.otp}</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(otpPopup.otp);
                    setCopied(true);
                    setTimeout(() => setCopied(false), 2000);
                  }}
                  className="w-full px-4 py-2.5 rounded-lg bg-indigo-600 text-white font-semibold text-sm hover:bg-indigo-700 transition-all duration-200 mb-2"
                >
                  {copied ? '✓ Copied!' : 'Copy OTP'}
                </button>
                <button
                  type="button"
                  onClick={() => setOtpPopup({ show: false, otp: '' })}
                  className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all duration-200"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}