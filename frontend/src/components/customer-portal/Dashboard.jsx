import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, policyAPI, premiumPaymentAPI } from '../../utils/api';
import { Link, useNavigate } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [unpaidPolicies, setUnpaidPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadData();
  }, [user]);

  const handlePayNow = (policy) => {
    const premiumPayment = policy.premiumPayment;
    navigate('/customer/payment', { state: { policy, premiumPayment } });
  };

  const loadData = async () => {
    try {
      if (user?.id) {
        const [appsRes, policiesRes, paymentsRes] = await Promise.all([
          applicationAPI.getByCustomer(user.id),
          policyAPI.getByCustomer(user.id),
          premiumPaymentAPI.getByCustomer(user.id)
        ]);
        
        const rawApps = appsRes.data || [];
        const rawPolicies = policiesRes.data || [];
        const rawPayments = paymentsRes.data || [];
        
        // Create map of policyId to payment details
        const paymentMap = {};
        rawPayments.forEach(p => {
          paymentMap[p.policyId] = p;
        });
        
        // Create set of app IDs that have payments
        const appsWithPayments = new Set(rawPayments.map(p => p.policyId));
        
        // Enrich applications with premium payment data from associated policies
        const enrichedApps = rawApps.map(app => {
          // Find any policy associated with this application
          const associatedPolicy = rawPolicies.find(p => p.applicationId === app.id || p.id?.includes(String(app.id)));
          return {
            ...app,
            premiumPayment: associatedPolicy ? paymentMap[associatedPolicy.id] : null
          };
        });

        // Enrich policies with premium payment data
        const enrichedPolicies = rawPolicies.map(policy => ({
          ...policy,
          premiumPayment: paymentMap[policy.id]
        }));

        setApplications(enrichedApps);
        setPolicies(enrichedPolicies);

        // Get approved applications that don't have paid policies yet
        const approvedApps = enrichedApps.filter(a => a.status === 'approved');

        // Filter unpaid policies - only show those with status !== 'paid' AND premium payment is not PAID
        const unpaid = enrichedPolicies.filter(p => {
          const paymentStatus = paymentMap[p.id]?.status;
          return p.status !== 'paid' && paymentStatus !== 'PAID';
        });
        
        // Only show policies that actually exist in the database
        setUnpaidPolicies(unpaid);
      }
    } catch (err) {
      console.error('Error loading dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  const getAppStatusInfo = (app) => {
    if (app.status === 'rejected') return { label: 'Rejected', class: 'bg-red-100 text-red-800' };
    if (app.status === 'pending') return { label: 'Yet to be Approved', class: 'bg-gray-100 text-gray-800' };
    if (app.status === 'approved') return { label: 'Approved', class: 'bg-green-100 text-green-800' };
    return { label: app.status, class: 'bg-blue-100 text-blue-800' };
  };

  const filteredApplications = applications.filter(app => {
    if (filterStatus === 'all') return true;
    if (filterStatus === 'approved') return app.status === 'approved';
    if (filterStatus === 'pending') return app.status === 'pending';
    if (filterStatus === 'rejected') return app.status === 'rejected';
    return true;
  });

  // Create a map of policyId to payment status for approved & paid/unpaid filters
  const paymentStatusMap = {};
  policies.forEach(p => {
    const payment = policies.find(pol => pol.id === p.id)?.premiumPayment;
    if (payment) {
      paymentStatusMap[p.id] = payment.status; // 'PAID' or 'UNPAID'
    }
  });

  const filteredPolicies = (() => {
    if (filterStatus === 'paid' || filterStatus === 'all') {
      return policies.filter(p => p.status === 'paid');
    }
    return [];
  })();

  const stats = {
    totalApps: applications.length,
    approved: applications.filter(a => a.status === 'approved').length,
    pending: applications.filter(a => a.status === 'pending').length,
    activePolicies: policies.filter(p => p.status === 'active').length
  };

  if (loading) return <div className="p-4 sm:p-6 text-center text-sm sm:text-base">Loading dashboard...</div>;

  return (
    <div className="space-y-4 sm:space-y-6 px-3 sm:px-4 lg:px-6 pb-8">
      <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-600 text-sm mt-2">Welcome back, <span className="font-semibold text-slate-900">{user?.name}</span></p>
        </div>
        <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-200 rounded-xl p-4 text-right w-full sm:w-auto shadow-sm">
          <p className="text-xs uppercase font-semibold text-indigo-600 tracking-wider">Customer ID</p>
          <p className="text-lg font-bold text-indigo-900 mt-2 font-mono">{user?.id || 'N/A'}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 hover:border-slate-300 hover:shadow-md transition-all duration-300">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Total Applications</p>
          <p className="text-2xl sm:text-3xl font-bold text-indigo-600 mt-3">{stats.totalApps}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 hover:border-slate-300 hover:shadow-md transition-all duration-300">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Approved</p>
          <p className="text-2xl sm:text-3xl font-bold text-green-600 mt-3">{stats.approved}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 hover:border-slate-300 hover:shadow-md transition-all duration-300">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Pending</p>
          <p className="text-2xl sm:text-3xl font-bold text-amber-600 mt-3">{stats.pending}</p>
        </div>
        <div className="bg-white rounded-lg border border-slate-200 p-4 sm:p-5 hover:border-slate-300 hover:shadow-md transition-all duration-300">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">Active Policies</p>
          <p className="text-2xl sm:text-3xl font-bold text-blue-600 mt-3">{stats.activePolicies}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
          <h2 className="font-bold text-slate-900 text-lg">Pending Payments</h2>
          <Link to="/customer/policies" className="text-indigo-600 hover:text-indigo-700 text-sm font-semibold transition-colors duration-200">View All Policies →</Link>
        </div>
        <div className="p-5 sm:p-6">
          {unpaidPolicies.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {unpaidPolicies.map(policy => {
                // Use premium payment record as source of truth
                const basePremium = policy.premiumPayment?.basePremium || policy.premium || 0;
                const taxAmount = policy.premiumPayment?.taxAmount || Math.round(basePremium * 0.18);
                const amount = policy.premiumPayment?.finalAmount || (basePremium + taxAmount);

                return (
                  <div key={policy.id} className="bg-gradient-to-br from-amber-50 to-white p-4 rounded-lg border border-amber-200 hover:border-amber-300 hover:shadow-md transition-all duration-300">
                    <div className="flex justify-between items-start gap-3 mb-3">
                      <div className="flex-1">
                        <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">{policy.productType}</p>
                        <p className="text-sm font-semibold text-slate-700 mt-2">ID: {policy.id}</p>
                      </div>
                      <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">Pending</span>
                    </div>
                    {policy.premiumPayment ? (
                      <div className="mt-4 space-y-1 text-xs text-slate-600 mb-4">
                        <p>Base Premium: <span className="font-semibold text-slate-800">₹{basePremium.toLocaleString()}</span></p>
                        <p>Tax (18%): <span className="font-semibold text-slate-800">₹{taxAmount.toLocaleString()}</span></p>
                      </div>
                    ) : null}
                    <p className="text-2xl font-black text-slate-900 mb-4">₹{amount.toLocaleString()}</p>
                    <button 
                      onClick={() => handlePayNow(policy)}
                      className="w-full px-4 py-2.5 rounded-lg bg-gradient-to-r from-amber-500 to-amber-600 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-amber-500/30 active:scale-95"
                    >
                      Pay Now
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8">
              <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-green-100 text-green-600 mb-3 animate-pulse">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41L9 16.17z" />
                </svg>
              </div>
              <p className="text-slate-700 font-semibold">No pending payments</p>
              <p className="text-slate-500 text-sm mt-1">You're all caught up!</p>
            </div>
          )}
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-shadow duration-300">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="font-bold text-slate-900 text-lg">Recent Applications & Policies</h2>
        </div>
        <div className="p-5 sm:p-6 overflow-x-auto">
          <div className="mb-4 flex items-center gap-3">
            <label className="text-xs font-semibold text-slate-600 whitespace-nowrap">Filter by:</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-slate-300 rounded-lg px-3 py-2 text-sm bg-white text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 transition-all duration-200"
            >
              <option value="all">All</option>
              <option value="approved-unpaid">Approved & Unpaid</option>
              <option value="approved-paid">Approved & Paid</option>
              <option value="pending">Pending</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
          {filterStatus === 'paid' ? (
            // Display only paid policies
            filteredPolicies.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 font-medium">No paid policies found</p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-5 sm:-mx-6">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Product</th>
                      <th className="hidden sm:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Policy ID</th>
                      <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Status</th>
                      <th className="hidden md:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Base Premium</th>
                      <th className="hidden md:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Total Paid</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPolicies.slice(0, 10).map(policy => (
                      <tr key={policy.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150">
                        <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">{policy.productType || policy.insuranceType}</td>
                        <td className="hidden sm:table-cell px-5 sm:px-6 py-4 text-sm text-slate-600">{policy.id}</td>
                        <td className="px-5 sm:px-6 py-4">
                          <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                            Paid
                          </span>
                        </td>
                        <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold">
                          ₹{(policy.premiumPayment?.basePremium || policy.premium || 0).toLocaleString()}
                        </td>
                        <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold text-emerald-600">
                          ₹{(policy.premiumPayment?.finalAmount || policy.premium || 0).toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (filterStatus === 'approved-unpaid' || filterStatus === 'approved-paid') ? (
            // Display Approved & Unpaid or Approved & Paid based on filter
            (() => {
              const filteredByPaymentStatus = applications.filter(app => {
                if (app.status !== 'approved') return false;

                // Find if this application has any policy with payment record
                const hasPayment = policies.some(p => p.id?.includes(String(app.id)) || p.applicationId === app.id);

                if (filterStatus === 'approved-unpaid') {
                  // Show approved apps with UNPAID premium payments
                  return policies.some(p => {
                    const payment = p.premiumPayment;
                    return (p.id?.includes(String(app.id)) || p.applicationId === app.id) && payment?.status === 'UNPAID';
                  });
                } else {
                  // Show approved apps with PAID premium payments
                  return policies.some(p => {
                    const payment = p.premiumPayment;
                    return (p.id?.includes(String(app.id)) || p.applicationId === app.id) && payment?.status === 'PAID';
                  });
                }
              });

              return filteredByPaymentStatus.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 font-medium">No applications found</p>
                </div>
              ) : (
                <div className="overflow-x-auto -mx-5 sm:-mx-6">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-slate-200 bg-slate-50">
                        <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Product</th>
                        <th className="hidden sm:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Applied Date</th>
                        <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Payment Status</th>
                        <th className="hidden md:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Base Premium</th>
                        <th className="hidden md:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Total Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredByPaymentStatus.slice(0, 10).map(app => {
                        const statusBadge = filterStatus === 'approved-unpaid'
                          ? <span className="bg-amber-100 text-amber-800 text-xs font-bold px-3 py-1 rounded-full">Unpaid</span>
                          : <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">Paid</span>;

                        return (
                          <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150">
                            <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">{app.productType}</td>
                            <td className="hidden sm:table-cell px-5 sm:px-6 py-4 text-sm text-slate-600">{app.appliedDate}</td>
                            <td className="px-5 sm:px-6 py-4">
                              {statusBadge}
                            </td>
                            <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold">
                              ₹{(app.premiumPayment?.basePremium || app.premium || 0).toLocaleString()}
                            </td>
                            <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold" style={{color: filterStatus === 'approved-paid' ? '#059669' : '#d97706'}}>
                              ₹{(app.premiumPayment?.finalAmount || app.premium || 0).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            })()
          ) : (
            // Display applications for other filters
            filteredApplications.length === 0 && filteredPolicies.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-slate-500 font-medium">No applications found matching this filter</p>
              </div>
            ) : (
              <div className="overflow-x-auto -mx-5 sm:-mx-6">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-200 bg-slate-50">
                      <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Product</th>
                      <th className="hidden sm:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Applied Date</th>
                      <th className="px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Status</th>
                      <th className="hidden md:table-cell px-5 sm:px-6 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wide">Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.slice(0, 10).map(app => {
                      const status = getAppStatusInfo(app);
                      const statusBgColor = status.class === 'bg-green-100 text-green-800' 
                        ? 'bg-emerald-100 text-emerald-800'
                        : status.class === 'bg-red-100 text-red-800'
                        ? 'bg-red-100 text-red-800'
                        : status.class === 'bg-gray-100 text-gray-800'
                        ? 'bg-slate-100 text-slate-800'
                        : 'bg-blue-100 text-blue-800';
                      
                      return (
                        <tr key={app.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150">
                          <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">{app.productType}</td>
                          <td className="hidden sm:table-cell px-5 sm:px-6 py-4 text-sm text-slate-600">{app.appliedDate}</td>
                          <td className="px-5 sm:px-6 py-4">
                            <span className={`${statusBgColor} text-xs font-bold px-3 py-1 rounded-full`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold">
                            ₹{(app.premiumPayment?.basePremium || app.premium || 0).toLocaleString()}
                          </td>
                        </tr>
                      );
                    })}
                    {filterStatus === 'all' && filteredPolicies.length > 0 && (
                      filteredPolicies.slice(0, 10).map(policy => (
                        <tr key={`policy-${policy.id}`} className="border-b border-slate-100 hover:bg-slate-50 transition-colors duration-150">
                          <td className="px-5 sm:px-6 py-4 font-semibold text-slate-900">{policy.productType || policy.insuranceType}</td>
                          <td className="hidden sm:table-cell px-5 sm:px-6 py-4 text-sm text-slate-600">{policy.id}</td>
                          <td className="px-5 sm:px-6 py-4">
                            <span className="bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                              Paid
                            </span>
                          </td>
                          <td className="hidden md:table-cell px-5 sm:px-6 py-4 text-slate-900 font-semibold">
                            ₹{(typeof policy.premium === 'object' ? policy.premium.finalPremium : Math.round(policy.premium * 1.18)).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )
          )}
        </div>
      </div>
    </div>
  );
}