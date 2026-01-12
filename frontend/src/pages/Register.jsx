import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/common/Header';
import Footer from '../components/common/Footer';

const VALID_OTP = '123456';

export default function Register() {
  const navigate = useNavigate();
  const { customerRegister } = useAuth();
  const [step, setStep] = useState(1); // 1: Form, 2: OTP Verification, 3: Success
  const [registeredEmail, setRegisteredEmail] = useState('');
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  const registerForm = useForm({
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: ''
    }
  });

  const otpForm = useForm({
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

    // Move to OTP verification step
    setRegisteredEmail(data.email);
    setStep(2);
  };

  const onSubmitOtp = async (data) => {
    setServerError('');

    // Verify OTP (test OTP: 123456)
    if (data.otp !== VALID_OTP) {
      otpForm.setError('otp', {
        type: 'manual',
        message: 'Invalid OTP. Please try again. (Test OTP: 123456)'
      });
      return;
    }

    setLoading(true);

    try {
      const formData = registerForm.getValues();
      const success = await customerRegister({
        name: formData.name,
        email: formData.email,
        password: formData.password
      });

      if (success) {
        setStep(3); // Success step
        setTimeout(() => {
          alert('Registration successful! Please login.');
          navigate('/login');
        }, 1500);
      } else {
        setServerError('Email already exists');
        setStep(1); // Back to form
      }
    } catch (err) {
      setServerError('Registration failed. Please try again.');
      setStep(1); // Back to form
    } finally {
      setLoading(false);
    }
  };

  const handleBackToForm = () => {
    setStep(1);
    otpForm.reset();
    setServerError('');
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center bg-primary-light py-3 px-4">
        <div className="w-full max-w-md card">
          <div className="card-body">
            <div className="flex justify-center mb-2">
              <img src="/Register.webp" alt="Register Icon" className="h-12" />
            </div>

            {/* STEP 1: REGISTRATION FORM */}
            {step === 1 && (
              <>
                <h1 className="text-3xl font-bold text-center mb-2">Create Account</h1>
                <p className="text-center text-gray-600 mb-8">Join RiskGuard Insurance</p>

                {serverError && <div className="alert alert-error mb-4">{serverError}</div>}

                <form onSubmit={registerForm.handleSubmit(onSubmitRegister)} className="space-y-4">
                  <div className="form-group">
                    <label>Full Name</label>
                    <input
                      type="text"
                      placeholder="Enter your full name"
                      {...registerForm.register('name', {
                        required: 'Name is required',
                        minLength: {
                          value: 2,
                          message: 'Name must be at least 2 characters'
                        },
                        pattern: {
                          value: /^[a-zA-Z\s]+$/,
                          message: 'Name can only contain letters and spaces'
                        }
                      })}
                      className={`w-full px-4 py-2 border rounded-lg ${
                        registerForm.formState.errors.name ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {registerForm.formState.errors.name && (
                      <p className="text-red-500 text-sm mt-1">{registerForm.formState.errors.name.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Email</label>
                    <input
                      type="email"
                      placeholder="Enter your email"
                      {...registerForm.register('email', {
                        required: 'Email is required',
                        pattern: {
                          value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                          message: 'Please enter a valid email address'
                        }
                      })}
                      className={`w-full px-4 py-2 border rounded-lg ${
                        registerForm.formState.errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {registerForm.formState.errors.email && (
                      <p className="text-red-500 text-sm mt-1">{registerForm.formState.errors.email.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Password</label>
                    <input
                      type="password"
                      placeholder="Create a password"
                      {...registerForm.register('password', {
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
                        registerForm.formState.errors.password ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {registerForm.formState.errors.password && (
                      <p className="text-red-500 text-sm mt-1">{registerForm.formState.errors.password.message}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label>Confirm Password</label>
                    <input
                      type="password"
                      placeholder="Re-enter your password"
                      {...registerForm.register('confirmPassword', {
                        required: 'Please confirm your password'
                      })}
                      className={`w-full px-4 py-2 border rounded-lg ${
                        registerForm.formState.errors.confirmPassword ? 'border-red-500' : 'border-gray-300'
                      }`}
                    />
                    {registerForm.formState.errors.confirmPassword && (
                      <p className="text-red-500 text-sm mt-1">{registerForm.formState.errors.confirmPassword.message}</p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="btn-primary btn-block"
                  >
                    {loading ? 'Creating...' : 'Proceed to Verification'}
                  </button>
                </form>

                <div className="mt-6 pt-6 border-t text-center">
                  <p className="text-sm text-gray-600 mb-4">Already have an account?</p>
                  <Link to="/login" className="btn-secondary btn-block">Login</Link>
                </div>
              </>
            )}

            {/* STEP 2: OTP VERIFICATION */}
            {step === 2 && (
              <>
                <h1 className="text-3xl font-bold text-center mb-2">Verify Email</h1>
                <p className="text-center text-gray-600 mb-8">
                  A verification code has been sent to<br />
                  <span className="font-semibold">{registeredEmail}</span>
                </p>

                {serverError && <div className="alert alert-error mb-4">{serverError}</div>}

                <form onSubmit={otpForm.handleSubmit(onSubmitOtp)} className="space-y-4">
                  <div className="form-group">
                    <label>Enter OTP Code</label>
                    <input
                      type="text"
                      placeholder="Enter 6-digit code"
                      maxLength="6"
                      {...otpForm.register('otp', {
                        required: 'OTP is required',
                        minLength: {
                          value: 6,
                          message: 'OTP must be 6 digits'
                        }
                      })}
                      className={`w-full px-4 py-2 border border-gray-300 rounded-lg text-center text-2xl tracking-widest ${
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
                    disabled={loading || otpForm.watch('otp')?.length !== 6}
                    className="btn-primary btn-block"
                  >
                    {loading ? 'Verifying...' : 'Verify OTP'}
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToForm}
                    className="btn-secondary btn-block"
                  >
                    Back to Registration
                  </button>
                </form>
              </>
            )}

            {/* STEP 3: SUCCESS MESSAGE */}
            {step === 3 && (
              <div className="text-center py-8">
                <div className="text-5xl mb-4">✓</div>
                <h2 className="text-2xl font-bold mb-2 text-green-600">Registration Successful!</h2>
                <p className="text-gray-600 mb-6">Your account has been created successfully.</p>
                <p className="text-sm text-gray-500">Redirecting to login...</p>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
}