import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { customerAPI } from '../utils/api';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const VALID_OTP = '123456';

export default function ForgotPassword() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [step, setStep] = useState('email'); // 'email', 'otp', or 'reset'
  const [resetEmail, setResetEmail] = useState('');

  const emailForm = useForm({
    defaultValues: { email: '' }
  });

  const otpForm = useForm({
    defaultValues: { otp: '' }
  });

  const resetForm = useForm({
    defaultValues: { newPassword: '', confirmPassword: '' }
  });

  const onSubmitEmail = async (data) => {
    setLoading(true);

    try {
      // Verify that the email exists in the database
      const response = await customerAPI.getAll();
      const customers = response.data;
      const customerExists = customers.some(c => c.email === data.email);

      if (customerExists) {
        setResetEmail(data.email);
        setMessage(`OTP sent to ${data.email}. OTP: ${VALID_OTP}`);
        setTimeout(() => {
          setStep('otp');
          setMessage('');
        }, 2000);
      } else {
        setMessage('Email not found in our records');
      }
    } catch (err) {
      setMessage('Failed to send reset email. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const onSubmitOtp = (data) => {
    if (data.otp === VALID_OTP) {
      setMessage('OTP verified successfully!');
      setTimeout(() => {
        setStep('reset');
        setMessage('');
        otpForm.reset();
      }, 1500);
    } else {
      otpForm.setError('otp', {
        type: 'manual',
        message: 'Invalid OTP. Please try again.'
      });
    }
  };

  const onSubmitReset = async (data) => {
    if (data.newPassword !== data.confirmPassword) {
      resetForm.setError('confirmPassword', {
        type: 'manual',
        message: 'Passwords do not match'
      });
      return;
    }

    setLoading(true);
    try {
      // Get all customers to find the one with matching email
      const response = await customerAPI.getAll();
      const customers = response.data;
      const customer = customers.find(c => c.email === resetEmail);

      if (!customer) {
        setMessage('Customer not found. Please try again.');
        return;
      }

      // Update the customer with new password
      await customerAPI.update(customer.id, {
        ...customer,
        password: data.newPassword
      });

      setMessage('Password reset successful! Redirecting to login...');
      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (err) {
      console.error('Password reset error:', err);
      setMessage('Failed to reset password. Please try again.');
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
                ? 'Enter your email to receive an OTP'
                : step === 'otp'
                ? 'Enter the OTP sent to your email'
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
              <form onSubmit={emailForm.handleSubmit(onSubmitEmail)} className="space-y-3">
                <div className="form-group">
                  <label>Email Address</label>
                  <input
                    type="email"
                    placeholder="Enter your registered email"
                    {...emailForm.register('email', {
                      required: 'Email is required',
                      pattern: {
                        value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                        message: 'Please enter a valid email'
                      }
                    })}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      emailForm.formState.errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {emailForm.formState.errors.email && (
                    <p className="text-red-500 text-sm mt-1">{emailForm.formState.errors.email.message}</p>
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
              <form onSubmit={otpForm.handleSubmit(onSubmitOtp)} className="space-y-4">
                <div className="form-group">
                  <label>Enter OTP</label>
                  <input
                    type="text"
                    placeholder="Enter 6-digit OTP"
                    maxLength="6"
                    {...otpForm.register('otp', {
                      required: 'OTP is required',
                      minLength: {
                        value: 6,
                        message: 'OTP must be 6 digits'
                      }
                    })}
                    className={`w-full px-4 py-2 border rounded-lg text-center text-2xl tracking-widest ${
                      otpForm.formState.errors.otp ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {otpForm.formState.errors.otp && (
                    <p className="text-red-500 text-sm mt-1">{otpForm.formState.errors.otp.message}</p>
                  )}
                  <p className="text-xs text-gray-500 mt-2">Test OTP: {VALID_OTP}</p>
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
              <form onSubmit={resetForm.handleSubmit(onSubmitReset)} className="space-y-4">
                <div className="form-group">
                  <label>New Password</label>
                  <input
                    type="password"
                    placeholder="Enter new password"
                    {...resetForm.register('newPassword', {
                      required: 'Password is required',
                      minLength: {
                        value: 6,
                        message: 'Password must be at least 6 characters'
                      },
                      pattern: {
                        value: /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d@$!%*#?&]{6,}$/,
                        message: 'Password must contain at least one letter and one number'
                      }
                    })}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      resetForm.formState.errors.newPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {resetForm.formState.errors.newPassword && (
                    <p className="text-red-500 text-sm mt-1">{resetForm.formState.errors.newPassword.message}</p>
                  )}
                </div>

                <div className="form-group">
                  <label>Confirm Password</label>
                  <input
                    type="password"
                    placeholder="Re-enter your password"
                    {...resetForm.register('confirmPassword', {
                      required: 'Please confirm your password'
                    })}
                    className={`w-full px-4 py-2 border rounded-lg ${
                      resetForm.formState.errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {resetForm.formState.errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">{resetForm.formState.errors.confirmPassword.message}</p>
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
      </main>
      <Footer />
    </div>
  );
}