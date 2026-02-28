import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../utils/api';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';
 
// Email regex (same approach as Login): pragmatic & reliable
const emailRegex = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
 
// Password regex: 8+ chars, 1 uppercase, 1 lowercase, 1 digit, 1 special character
const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[ !"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]).{8,}$/;
 
export default function ForgotPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [step, setStep] = useState('email'); // 'email', 'otp', or 'reset'
  const [resetEmail, setResetEmail] = useState('');
  const [otpPopup, setOtpPopup] = useState({ show: false, otp: '' });
  const [copied, setCopied] = useState(false);

  // Use onChange so errors appear before submit; onBlur triggers per-field
  const emailForm = useForm({
    mode: 'onChange',
    defaultValues: { email: '' }
  });
 
  const otpForm = useForm({
    mode: 'onChange',
    defaultValues: { otp: '' }
  });
 
  const resetForm = useForm({
    mode: 'onChange',
    defaultValues: { newPassword: '', confirmPassword: '' }
  });
 
  const onSubmitEmail = async (data) => {
    setLoading(true);
 
    try {
      // Send forgot-password request to Auth service — OTP returned in response
      const response = await authAPI.forgotPassword(data.email);
      setResetEmail(data.email);
      const otp = response.data?.otp || '';
      setOtpPopup({ show: true, otp });
      setCopied(false);
      setStep('otp');
      setMessage('');
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Email not found in our records';
      setMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };
 
  const onSubmitOtp = async (data) => {
    setLoading(true);
    try {
      await authAPI.validateForgotPasswordOtp(resetEmail, data.otp);
      setMessage('OTP verified successfully! Please enter your new password.');
      setTimeout(() => {
        setStep('reset');
        setMessage('');
      }, 800);
    } catch (err) {
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Invalid or expired OTP.';
      otpForm.setError('otp', {
        type: 'manual',
        message: errMsg,
      });
    } finally {
      setLoading(false);
    }
  };
 
  const onSubmitReset = async (data) => {
    // Keep your functionality: block when passwords don't match
    if (data.newPassword !== data.confirmPassword) {
      resetForm.setError('confirmPassword', {
        type: 'manual',
        message: 'Passwords do not match'
      });
      return;
    }
 
    setLoading(true);
    try {
      // Get OTP value from the form data stored during OTP step
      const otp = otpForm.getValues('otp');

      // Reset password via Auth service (verifies OTP server-side)
      await authAPI.resetPassword(resetEmail, otp, data.newPassword);

      setMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error('Password reset error:', err);
      const errMsg = err.response?.data?.message || err.response?.data?.error || 'Failed to reset password. Please try again.';
      setMessage(errMsg);
    } finally {
      setLoading(false);
    }
  };
 
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-primary-light py-12 px-4">
        <div className="w-full max-w-md card">
          <div className="card-body">
            <h1 className="text-3xl font-bold text-center mb-2">Reset Password</h1>
            <p className="text-center text-gray-600 text-sm mb-8">
              {step === 'email'
                ? 'Enter your email to get an OTP'
                : step === 'otp'
                ? 'Enter the OTP shown in the popup'
                : 'Create your new password'}
            </p>
 
            {message && (
              <div
                className={`mb-4 p-3 rounded text-sm ${
                  message.includes('successful')
                    ? 'bg-green-100 text-green-700'
                    : 'bg-blue-100 text-blue-700'
                }`}
              >
                {message}
              </div>
            )}
 
            {step === 'email' ? (
              // ✅ Disable native validation; keep structure and classes
              <form onSubmit={emailForm.handleSubmit(onSubmitEmail)} noValidate className="space-y-3">
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    aria-invalid={!!emailForm.formState.errors.email}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      emailForm.formState.errors.email
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-600'
                        : 'border-gray-300'
                    }`}
                    {...emailForm.register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: emailRegex,
                        message: 'Please enter a valid email address',
                      },
                    })}
                    onBlur={() => emailForm.trigger('email')}
                  />
                  {emailForm.formState.errors.email && (
                    <p className="text-red-600 text-sm mt-1">
                      {emailForm.formState.errors.email.message}
                    </p>
                  )}
                </div>
 
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary btn-block"
                >
                  {loading ? 'Sending...' : 'Send OTP'}
                </button>
              </form>
            ) : step === 'otp' ? (
              // ✅ Disable native validation; keep behavior
              <form onSubmit={otpForm.handleSubmit(onSubmitOtp)} noValidate className="space-y-4">
                <div className="form-group">
                  <label>Enter OTP</label>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    aria-invalid={!!otpForm.formState.errors.otp}
                    className={`w-full px-4 py-2 border rounded-lg text-center text-2xl tracking-widest ${
                      otpForm.formState.errors.otp
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-600'
                        : 'border-gray-300'
                    }`}
                    {...otpForm.register('otp', {
                      required: 'OTP is required',
                      minLength: {
                        value: 6,
                        message: 'OTP must be 6 digits',
                      },
                      // If you want numeric-only, uncomment the pattern below:
                      // pattern: {
                      //   value: /^\d{6}$/,
                      //   message: 'OTP must be 6 digits',
                      // },
                    })}
                    onBlur={() => otpForm.trigger('otp')}
                  />
                  {otpForm.formState.errors.otp && (
                    <p className="text-red-600 text-sm mt-1">
                      {otpForm.formState.errors.otp.message}
                    </p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">Copy the OTP from the popup above</p>
                </div>
 
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary btn-block"
                >
                  {loading ? 'Verifying...' : 'Verify OTP'}
                </button>
              </form>
            ) : (
              // ✅ Disable native validation; stronger password regex + red styles
              <form onSubmit={resetForm.handleSubmit(onSubmitReset)} noValidate className="space-y-4">
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    aria-invalid={!!resetForm.formState.errors.newPassword}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      resetForm.formState.errors.newPassword
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-600'
                        : 'border-gray-300'
                    }`}
                    {...resetForm.register('newPassword', {
                      required: 'Password is required',
                      pattern: {
                        value: passwordRegex,
                        message:
                          'Password must be at least 8 characters and include uppercase, lowercase, number, and special character',
                      },
                    })}
                    onBlur={() => resetForm.trigger('newPassword')}
                  />
                  {resetForm.formState.errors.newPassword && (
                    <p className="text-red-600 text-sm mt-1">
                      {resetForm.formState.errors.newPassword.message}
                    </p>
                  )}
                </div>
 
                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Re-enter your password"
                    aria-invalid={!!resetForm.formState.errors.confirmPassword}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      resetForm.formState.errors.confirmPassword
                        ? 'border-red-500 focus:border-red-600 focus:ring-red-600'
                        : 'border-gray-300'
                    }`}
                    {...resetForm.register('confirmPassword', {
                      required: 'Please confirm your password',
                      // Inline validation to show mismatch earlier (functionality remains, onSubmit still guards).
                      validate: (value) => {
                        const newPwd = resetForm.getValues('newPassword');
                        return value === newPwd || 'Passwords do not match';
                      },
                    })}
                    onBlur={() => resetForm.trigger('confirmPassword')}
                  />
                  {resetForm.formState.errors.confirmPassword && (
                    <p className="text-red-600 text-sm mt-1">
                      {resetForm.formState.errors.confirmPassword.message}
                    </p>
                  )}
                </div>
 
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary btn-block"
                >
                  {loading ? 'Resetting...' : 'Reset Password'}
                </button>
              </form>
            )}
 
            <div className="mt-6 pt-6 border-t text-center">
              <p className="text-sm text-gray-600 mb-4">Remember your password?</p>
              <Link to="/login" className="btn-secondary btn-block">Back to Login</Link>
            </div>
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
