import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { premiumPaymentAPI } from '../utils/api';
 
export default function Payment() {
  const navigate = useNavigate();
  const location = useLocation();
  const policy = location.state?.policy;
 
  const [step, setStep] = useState('method');
  const [method, setMethod] = useState('');
  const [upiProvider, setUpiProvider] = useState('');
  const [formData, setFormData] = useState({});
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
 
  // --- Resolved premium payment record (fetched / created if needed) ---
  const [resolvedPayment, setResolvedPayment] = useState(location.state?.premiumPayment || null);
  const [loadingPayment, setLoadingPayment] = useState(!location.state?.premiumPayment);
 
  // On mount: if premiumPayment wasn't passed via navigation, fetch or create it
  useEffect(() => {
    if (resolvedPayment?.id || !policy) return; // already have it or no policy
 
    const resolve = async () => {
      setLoadingPayment(true);
      try {
        // 1) Try to fetch existing payment for this policy
        const res = await premiumPaymentAPI.getByPolicyId(policy.id);
        if (res.data?.id) {
          setResolvedPayment(res.data);
          setLoadingPayment(false);
          return;
        }
      } catch (_) {
        // 404 or error — no existing record, will create below
      }
      try {
        // 2) Create a new UNPAID payment record
        // IMPORTANT: basePremium is the underwriter-approved premium (before tax)
        const basePremium = Number(policy.basePremium || policy.premium || 0);
        const taxAmount = Math.round(basePremium * 0.18);
        const finalAmount = basePremium + taxAmount;
        const dueDate = policy.startDate || new Date().toISOString().split('T')[0];
 
        const createRes = await premiumPaymentAPI.create({
          policyId: policy.id,
          customerId: policy.customerId,
          amount: basePremium,
          basePremium,
          taxAmount,
          finalAmount,
          status: 'UNPAID',
          dueDate,
        });
        setResolvedPayment(createRes.data);
      } catch (err) {
        console.error('Failed to resolve payment record:', err);
        setError('Unable to prepare payment. Please go back and try again.');
      } finally {
        setLoadingPayment(false);
      }
    };
    resolve();
  }, [policy]);
 
  if (!policy) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="bg-white p-8 rounded-lg shadow">
          <p className="text-red-600">No policy selected</p>
          <button onClick={() => navigate(-1)} className="mt-4 px-4 py-2 bg-blue-600 text-white rounded">
            Go Back
          </button>
        </div>
      </div>
    );
  }
 
  const handleMethodSelect = (m) => {
    setMethod(m);
    setError('');
    if (m === 'upi') {
      setStep('upi-provider');
    } else {
      setStep('details');
    }
  };
 
  const handleUpiProviderSelect = (provider) => {
    setUpiProvider(provider);
    setStep('details');
    setError('');
  };
 
  const handleInputChange = (e) => {
    let { name, value } = e.target;
   
    // Auto-format expiry date to MM/YY
    if (name === 'exp') {
      value = value.replace(/\D/g, ''); // Remove non-digits
      if (value.length >= 3) {
        value = `${value.slice(0, 2)}/${value.slice(2, 4)}`;
      }
    }
 
    setFormData(prev => ({ ...prev, [name]: value }));
  };
 
  // Helper to check if Expiry Date is strictly valid and >= Policy Start Date
  const isExpiryValid = () => {
    if (!formData.exp) return false;
    const match = formData.exp.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/);
    if (!match) return false;
 
    const expMonth = parseInt(match[1], 10);
    const expYear = parseInt(match[2], 10) + 2000; // e.g., "25" -> 2025
   
    const startDate = new Date(policy?.startDate || Date.now());
    const startMonth = startDate.getMonth() + 1;
    const startYear = startDate.getFullYear();
 
    // Expiry year must be strictly > start year, OR same year but month >= start month
    return expYear > startYear || (expYear === startYear && expMonth >= startMonth);
  };
 
  // Helper to get real-time inline error message for the Expiry Date field
  const getExpiryErrorMessage = () => {
    if (!formData.exp || formData.exp.length < 5) return null; // Wait until they finish typing MM/YY
 
    const match = formData.exp.match(/^(0[1-9]|1[0-2])\/?([0-9]{2})$/);
    if (!match) return "Invalid month. Use MM/YY (e.g., 12/26)";
 
    if (!isExpiryValid()) return "Card must have a valid expiry date";
   
    return null; // Valid!
  };
 
  const isFormValid = () => {
    if (method === 'card') {
      return formData.card && formData.card.length === 16 &&
             formData.holder && formData.holder.trim() &&
             isExpiryValid() &&
             formData.cvv && formData.cvv.length >= 3;
    } else if (method === 'upi') {
      // NEW STRICT UPI REGEX: Must have chars before and after the '@'
      const upiRegex = /^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/;
      return formData.upi && upiRegex.test(formData.upi.trim());
    } else if (method === 'bank') {
      return formData.account && formData.account.trim() &&
             formData.ifsc && formData.ifsc.trim() &&
             formData.holder && formData.holder.trim();
    }
    return false;
  };
 
  const validateForm = () => {
    if (method === 'card') {
      if (!formData.card || formData.card.length !== 16) return 'Card number must be 16 digits';
      if (!formData.holder) return 'Cardholder name is required';
      if (!formData.exp) return 'Expiry date is required';
     
      const inlineError = getExpiryErrorMessage();
      if (inlineError) return inlineError;
     
      if (!formData.cvv || formData.cvv.length < 3) return 'CVV must be 3-4 digits';
    } else if (method === 'upi') {
      if (!formData.upi) return 'UPI ID is required';
     
      // NEW STRICT UPI VALIDATION ERROR
      const upiRegex = /^[a-zA-Z0-9.\-_]+@[a-zA-Z0-9]+$/;
      if (!upiRegex.test(formData.upi.trim())) {
        return 'Invalid UPI ID format (e.g., yourname@upi)';
      }
    } else if (method === 'bank') {
      if (!formData.account) return 'Account number is required';
      if (!formData.ifsc) return 'IFSC code is required';
      if (!formData.holder) return 'Account holder name is required';
    }
    return '';
  };
 
  const handlePay = async () => {
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }
    if (processing) return;
    setProcessing(true);
    try {
      if (!resolvedPayment?.id) {
        throw new Error('Payment record not ready. Please wait or go back and retry.');
      }
 
      // Backend expects an offset timestamp (ends with 'Z' for UTC)
      const paymentDate = new Date().toISOString();
 
      const paymentDetails = {
        card: method === 'card' ? (formData.card || '') : '',
        holder: formData.holder || '',
        exp: method === 'card' ? (formData.exp || '') : '',
        cvv: method === 'card' ? (formData.cvv || '') : '',
        upi: method === 'upi' ? (formData.upi || '') : '',
        upiProvider: method === 'upi' ? (upiProvider || '') : '',
        account: method === 'bank' ? (formData.account || '') : '',
        ifsc: method === 'bank' ? (formData.ifsc || '') : '',
      };
 
      await premiumPaymentAPI.pay(resolvedPayment.id, {
        status: 'PAID',
        paymentMethod: method,
        paymentDate,
        paymentDetails,
      });
 
      setError('');
      setSuccess(true);
 
      // Redirect after a short delay so user sees "Payment done"
      setTimeout(() => {
        navigate('/customer/policies', { state: { paymentSuccess: true } });
      }, 1200);
    } catch (err) {
      console.error('Payment error:', err);
      const msg = err.response?.data?.error || err.response?.data?.message || err.message;
      setError('Payment failed: ' + msg);
      setProcessing(false);
    }
  };
 
  const expiryError = getExpiryErrorMessage();
 
  return (
    <div className="min-h-screen bg-gray-100 py-6 px-4">
      <div className="max-w-lg mx-auto bg-white rounded-lg shadow-md">
        {/* Header */}
        <div className="bg-blue-600 text-white p-4 flex justify-between items-center rounded-t-lg">
          <h1 className="text-xl font-bold">Payment</h1>
          <button onClick={() => navigate(-1)} className="text-white hover:text-gray-200 text-xl">✕</button>
        </div>
 
        {/* Content */}
        <div className="p-5">
          {/* Loading */}
          {loadingPayment && (
            <div className="text-center py-8">
              <p className="text-gray-600">Preparing payment...</p>
            </div>
          )}
 
          {!loadingPayment && (
          <>
          {/* Amount */}
          {(() => {
            // Use premium payment record as source of truth
            const finalAmount = resolvedPayment?.finalAmount || 0;
            const basePremium = resolvedPayment?.basePremium || 0;
            const taxAmount = resolvedPayment?.taxAmount || 0;
 
            return (
              <div className="bg-blue-50 p-3 rounded mb-5 border border-blue-200">
                <p className="text-xs text-gray-600">Base Premium</p>
                <p className="text-sm font-semibold text-gray-700">₹{basePremium.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-1">Tax (18%)</p>
                <p className="text-sm font-semibold text-gray-700">₹{taxAmount.toLocaleString()}</p>
                <p className="text-xs text-gray-600 mt-2 font-bold">Amount to Pay</p>
                <p className="text-2xl font-bold text-blue-600">₹{finalAmount.toLocaleString()}</p>
              </div>
            );
          })()}
 
          {/* Error */}
          {error && <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 text-sm rounded">{error}</div>}
          {/* Success */}
          {success && <div className="mb-4 p-3 bg-green-50 border-l-4 border-green-500 text-green-700 text-sm rounded">Payment done</div>}
 
          {/* Payment Method */}
          {step === 'method' && (
            <div className="space-y-2">
              <h2 className="font-bold text-gray-800 mb-3">Select Payment Method</h2>
              <button onClick={() => handleMethodSelect('card')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                Card Payment
              </button>
              <button onClick={() => handleMethodSelect('upi')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                UPI Payment
              </button>
              <button onClick={() => handleMethodSelect('bank')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                Bank Transfer
              </button>
            </div>
          )}
 
          {/* UPI Provider */}
          {step === 'upi-provider' && (
            <div className="space-y-2">
              <h2 className="font-bold text-gray-800 mb-3">Choose UPI Provider</h2>
              <button onClick={() => handleUpiProviderSelect('google-pay')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                Google Pay
              </button>
              <button onClick={() => handleUpiProviderSelect('phonepe')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                PhonePe
              </button>
              <button onClick={() => handleUpiProviderSelect('paytm')} className="w-full p-3 border-2 border-gray-300 rounded hover:bg-blue-50 hover:border-blue-400 text-left font-semibold">
                Paytm
              </button>
              <button onClick={() => setStep('method')} className="w-full mt-3 p-2 border-2 border-gray-300 rounded hover:bg-gray-50 text-gray-800 font-semibold text-sm">
                Back
              </button>
            </div>
          )}
 
          {/* Card Form */}
          {step === 'details' && method === 'card' && (
            <div className="space-y-3">
              <h2 className="font-bold text-gray-800 mb-3">Card Details</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Card Number *</label>
                <input type="text" name="card" placeholder="1234 5678 9012 3456" maxLength="16" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Cardholder Name *</label>
                <input type="text" name="holder" placeholder="Enter your name as per card" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Expiry Date *</label>
                  <input
                    type="text"
                    name="exp"
                    value={formData.exp || ''}
                    placeholder="MM/YY"
                    maxLength="5"
                    onChange={handleInputChange}
                    className={`w-full px-3 py-2 border rounded ${expiryError ? 'border-red-500 bg-red-50 focus:outline-none focus:ring-1 focus:ring-red-500' : ''}`}
                  />
                  {/* Inline Error Message */}
                  {expiryError && (
                    <p className="text-red-500 text-xs mt-1 font-medium">{expiryError}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">CVV *</label>
                  <input type="password" name="cvv" placeholder="123" maxLength="4" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
                </div>
              </div>
            </div>
          )}
 
          {/* UPI Form */}
          {step === 'details' && method === 'upi' && (
            <div className="space-y-3">
              <h2 className="font-bold text-gray-800 mb-3">UPI - {upiProvider === 'google-pay' ? 'Google Pay' : upiProvider === 'phonepe' ? 'PhonePe' : 'Paytm'}</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">UPI ID *</label>
                <input type="email" name="upi" placeholder="name@upi" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
            </div>
          )}
 
          {/* Bank Form */}
          {step === 'details' && method === 'bank' && (
            <div className="space-y-3">
              <h2 className="font-bold text-gray-800 mb-3">Bank Details</h2>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Account Number *</label>
                <input type="text" name="account" placeholder="1234567890123456" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">IFSC Code *</label>
                <input type="text" name="ifsc" placeholder="SBIN0001234" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Account Holder Name *</label>
                <input type="text" name="holder" placeholder="John Doe" onChange={handleInputChange} className="w-full px-3 py-2 border rounded" />
              </div>
            </div>
          )}
        </>
        )}
        </div>
 
        {/* Footer */}
        <div className="border-t p-4 flex gap-2">
          {step === 'details' && (
            <>
              <button
                onClick={() => method === 'upi' && upiProvider ? setStep('upi-provider') : setStep('method')}
                className="flex-1 px-3 py-2 border-2 border-gray-400 rounded hover:bg-gray-100 font-semibold text-gray-700 transition"
              >
                Back
              </button>
              <button
                onClick={handlePay}
                disabled={processing || !isFormValid() || loadingPayment}
                className="flex-1 px-3 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed font-bold transition"
                title={!isFormValid() ? "Please fill all required fields correctly" : ""}
              >
                {processing ? 'Processing...' : `Pay ₹${(resolvedPayment?.finalAmount || 0).toLocaleString()}`}
              </button>
            </>
          )}
          {step !== 'details' && (
            <button
              onClick={() => navigate(-1)}
              className="w-full px-3 py-2 border-2 border-gray-400 rounded hover:bg-gray-100 font-semibold text-gray-700 transition"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
}