import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import { policyAPI, applicationAPI, premiumPaymentAPI } from '../../utils/api';
import { formatCurrency, formatDate, getStatusBadge, getPremiumValue } from '../../utils/helpers';

export default function PolicyList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [policies, setPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activePaymentPolicy, setActivePaymentPolicy] = useState(null);

  const handleDownloadPDF = (policy) => {
    const userPhone = user?.phone || user?.contactInfo || 'Not provided';
    const isPaid = policy?.premiumPayment?.status === 'PAID' || policy?.displayStatus === 'paid' || policy?.status === 'paid';
    
    const htmlContent = `
      <html>
        <head>
          <meta charset="utf-8">
          <link rel="stylesheet" href="${window.location.origin}/globals.css">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 20px; }
            .pdf-header { text-align: center; border-bottom: 3px solid #003366; padding-bottom: 20px; margin-bottom: 30px; }
            .pdf-logo { font-size: 28px; font-weight: bold; color: #003366; margin-bottom: 5px; }
            .pdf-subtitle { font-size: 12px; color: #666; }
            .pdf-section { margin-bottom: 25px; }
            .pdf-section-title { font-size: 14px; font-weight: bold; background-color: #f0f0f0; padding: 10px; margin-bottom: 15px; border-left: 4px solid #003366; }
            .pdf-row { display: flex; margin-bottom: 12px; }
            .pdf-label { width: 35%; font-weight: bold; color: #003366; }
            .pdf-value { width: 65%; word-break: break-word; }
            .pdf-highlight { background-color: #fff3cd; padding: 15px; border-left: 4px solid #ffc107; margin: 20px 0; }
            .pdf-footer { margin-top: 40px; padding-top: 20px; border-top: 1px solid #ddd; font-size: 12px; color: #666; text-align: center; }
            .pdf-badge { display: inline-block; padding: 5px 10px; border-radius: 4px; font-size: 12px; font-weight: bold; }
            .pdf-badge-active { background-color: #d4edda; color: #155724; }
          </style>
        </head>
        <body>
          <div class="pdf-header">
            <div class="pdf-logo">RiskGuard Insurance</div>
            <div class="pdf-subtitle">Policy Document</div>
          </div>

          <div class="pdf-section">
            <div class="pdf-section-title">Policy Information</div>
            <div class="pdf-row">
              <div class="pdf-label">Policy ID:</div>
              <div class="pdf-value">${policy.id}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Product Type:</div>
              <div class="pdf-value">${policy.productType.charAt(0).toUpperCase() + policy.productType.slice(1)}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Coverage Level:</div>
              <div class="pdf-value">${policy.coverage.charAt(0).toUpperCase() + policy.coverage.slice(1)}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Status:</div>
              <div class="pdf-value"><span class="pdf-badge pdf-badge-active">${policy.status.toUpperCase()}</span></div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Payment Status:</div>
              <div class="pdf-value" style="text-transform: capitalize; font-weight: bold; color: ${isPaid ? 'green' : 'red'};">${isPaid ? 'Paid' : 'Pending'}</div>
            </div>
          </div>

          <div class="pdf-section">
            <div class="pdf-section-title">Coverage & Premium Details</div>
            <div class="pdf-row">
              <div class="pdf-label">Base Premium:</div>
              <div class="pdf-value">₹${(policy.premiumPayment?.basePremium || policy.premium || 0).toLocaleString()}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Tax (18%):</div>
              <div class="pdf-value">₹${(policy.premiumPayment?.taxAmount || 0).toLocaleString()}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Total Premium to Pay:</div>
              <div class="pdf-value" style="font-weight: bold; color: #059669;">₹${(policy.premiumPayment?.finalAmount || policy.premium || 0).toLocaleString()}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Policy Start Date:</div>
              <div class="pdf-value">${formatDate(policy.startDate)}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Policy End Date:</div>
              <div class="pdf-value">${formatDate(policy.endDate)}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Renewal Date:</div>
              <div class="pdf-value">${formatDate(policy.renewalDate)}</div>
            </div>
          </div>

          <div class="pdf-section">
            <div class="pdf-section-title">Policyholder Information</div>
            <div class="pdf-row">
              <div class="pdf-label">Name:</div>
              <div class="pdf-value">${user.name}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Email:</div>
              <div class="pdf-value">${user.email}</div>
            </div>
            <div class="pdf-row">
              <div class="pdf-label">Phone:</div>
              <div class="pdf-value">${userPhone}</div>
            </div>
          </div>

          <div class="pdf-highlight">
            <strong>Important:</strong> Please keep this document safe. For inquiries, quote Policy ID: ${policy.id}.
          </div>

          <div class="pdf-footer">
            <p>This document was generated on ${new Date().toLocaleString()}</p>
            <p>© 2026 RiskGuard Insurance. All rights reserved.</p>
          </div>
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = window.URL.createObjectURL(blob);
    const iframe = document.createElement('iframe');
    iframe.style.display = 'none';
    iframe.src = url;
    document.body.appendChild(iframe);

    iframe.onload = function() {
      iframe.contentWindow.print();
      setTimeout(() => {
        document.body.removeChild(iframe);
        window.URL.revokeObjectURL(url);
      }, 100);
    };
  };

  const handlePaymentSuccess = (updatedPolicy) => {
    setPolicies(prevPolicies => 
      prevPolicies.map(p => 
        p.id === updatedPolicy.id ? updatedPolicy : p
      )
    );
    setActivePaymentPolicy(null);
  };

  const handlePayNow = async (policy) => {
    try {
      // If we already have a premium payment record attached, use it
      if (policy.premiumPayment?.id) {
        navigate('/customer/payment', { state: { policy, premiumPayment: policy.premiumPayment } });
        return;
      }

      // Otherwise, create one on-demand (fallback for older policies/data)
      // IMPORTANT: basePremium is the underwriter-approved premium (before tax)
      const dueDate = policy.startDate || new Date().toISOString().split('T')[0];
      const basePremium = Number(policy.basePremium || policy.premium || 0);
      const taxAmount = Math.round(basePremium * 0.18);
      const finalAmount = basePremium + taxAmount;

      const createRes = await premiumPaymentAPI.create({
        policyId: policy.id,
        customerId: user.id,
        amount: basePremium,
        basePremium,
        taxAmount,
        finalAmount,
        status: 'UNPAID',
        dueDate,
      });

      const createdPayment = createRes.data;
      navigate('/customer/payment', { state: { policy, premiumPayment: createdPayment } });
    } catch (err) {
      console.error('Failed to start payment:', err);
      alert('Unable to start payment. Please try again.');
    }
  };

  useEffect(() => {
    const loadData = async () => {
      try {
        const [policyResponse, paymentResponse] = await Promise.all([
          policyAPI.getByCustomer(user.id),
          premiumPaymentAPI.getByCustomer(user.id)
        ]);
        
        const policyData = policyResponse.data || [];
        const paymentData = paymentResponse.data || [];
        
        // Create map of policyId to payment details
        const paymentMap = {};
        paymentData.forEach(p => {
          paymentMap[p.policyId] = p;
        });
        
        // Enhance policies with payment status
        const enhancedPolicies = policyData.map(policy => {
          const payment = paymentMap[policy.id];
          return {
            ...policy,
            premiumPayment: payment,
            // Update status based on payment status
            displayStatus: payment?.status === 'PAID' ? 'paid' : policy.status
          };
        });
        
        if (enhancedPolicies.length > 0) {
          setPolicies(enhancedPolicies);
        } else {
          const appResponse = await applicationAPI.getByCustomer(user.id);
          const appData = appResponse.data || [];
          if (appData.length > 0) {
            const approvedApps = appData.filter(a => a.status === 'approved');
            if (approvedApps.length > 0) {
              const createdPolicies = approvedApps.map((app, idx) => ({
                id: `POL-${Date.now()}-${idx}`,
                customerId: user.id,
                productType: app.productType,
                coverage: app.coverage,
                premium: app.premium,
                startDate: app.appliedDate,
                endDate: new Date(new Date(app.appliedDate).getTime() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                renewalDate: new Date(new Date(app.appliedDate).getTime() + 355 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                status: 'active',
                displayStatus: 'active'
              }));
              setPolicies(createdPolicies);
            } else {
              setPolicies([]);
            }
          } else {
            setPolicies([]);
          }
        }
      } catch (err) {
        console.error('Failed to load policies:', err);
        setPolicies([]);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [user.id]);

  if (loading) return <div className="text-center py-16 px-3 sm:px-4 lg:px-6"><p className="text-slate-600">Loading policies...</p></div>;

  return (
    <div className="space-y-6 px-3 sm:px-4 lg:px-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Policies</h1>
        <p className="text-slate-600 text-sm mt-2">View and manage all your active insurance policies</p>
      </div>

      {policies.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="p-8 md:p-12 text-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-slate-900 mb-2">No Active Policies Yet</h3>
            <p className="text-slate-600 mb-6">Policies are automatically created when your application is approved</p>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {policies
            .sort((a, b) => {
              if (a.status !== 'paid' && b.status === 'paid') return -1;
              if (a.status === 'paid' && b.status !== 'paid') return 1;
              return new Date(b.startDate) - new Date(a.startDate);
            })
            .map(policy => (
            <div key={policy.id} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-200">
              <div className="p-5 sm:p-6">
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5 pb-5 border-b border-slate-200">
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Policy ID</p>
                    <p className="font-mono text-sm font-semibold text-slate-900 mt-1">{policy.id}</p>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <div className="text-right">
                      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Base Premium</p>
                      <p className="text-lg font-bold text-indigo-600 mt-1">₹{(policy.premiumPayment?.basePremium || policy.premium || 0).toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Total Paid</p>
                      <p className="text-lg font-bold text-emerald-600 mt-1">₹{(policy.premiumPayment?.finalAmount || policy.premium || 0).toLocaleString()}</p>
                    </div>
                    {(policy.displayStatus || policy.status) === 'paid' ? (
                      <div className="px-3 py-2 bg-emerald-100 rounded-full border border-emerald-300">
                        <span className="font-bold text-xs text-emerald-700 uppercase tracking-wider">PAID</span>
                      </div>
                    ) : (
                      <div className="px-3 py-2 bg-amber-100 rounded-full border border-amber-300">
                        <span className="font-bold text-xs text-amber-700 uppercase tracking-wider">Pending</span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Details Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Product Type</p>
                    <p className="font-semibold text-slate-900 mt-1 capitalize">{policy.productType}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Coverage</p>
                    <p className="font-semibold text-slate-900 mt-1 capitalize">{policy.coverage}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Start Date</p>
                    <p className="font-semibold text-slate-900 mt-1">{formatDate(policy.startDate)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">End Date</p>
                    <p className="font-semibold text-slate-900 mt-1">{formatDate(policy.endDate)}</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-3 flex-wrap">
                  <button 
                    onClick={() => handleDownloadPDF(policy)}
                    className="px-4 py-2 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all duration-200 active:scale-95"
                  >
                    Download PDF
                  </button>
                  {(policy.displayStatus || policy.status) !== 'paid' && (
                    <button 
                      onClick={() => handlePayNow(policy)}
                      className="px-4 py-2 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm hover:shadow-lg hover:shadow-indigo-600/30 transition-all duration-200 active:scale-95"
                    >
                      Pay Now
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Info Card */}
      <div className="bg-gradient-to-r from-indigo-50 to-blue-50 rounded-xl border border-indigo-200 p-5 sm:p-6">
        <h3 className="font-bold text-slate-900 mb-3">About Your Policies</h3>
        <ul className="text-sm text-slate-700 space-y-2">
          <li className="flex gap-2">
            <span className="text-indigo-600 font-bold">•</span>
            <span>Policies are automatically created when your application is approved</span>
          </li>
          <li className="flex gap-2">
            <span className="text-indigo-600 font-bold">•</span>
            <span>Download your policy document anytime for your records</span>
          </li>
          <li className="flex gap-2">
            <span className="text-indigo-600 font-bold">•</span>
            <span>Complete payment before the renewal date to keep your policy active</span>
          </li>
        </ul>
      </div>
    </div>
  );
}