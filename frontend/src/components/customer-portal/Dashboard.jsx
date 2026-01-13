import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, policyAPI } from '../../utils/api';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [applications, setApplications] = useState([]);
  const [policies, setPolicies] = useState([]);
  const [unpaidPolicies, setUnpaidPolicies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');

  useEffect(() => {
    loadData();
  }, [user]);

  const loadData = async () => {
    try {
      if (user?.id) {
        const [appsRes, policiesRes] = await Promise.all([
          applicationAPI.getByCustomer(user.id),
          policyAPI.getByCustomer(user.id)
        ]);
        
        const rawApps = appsRes.data || [];
        const rawPolicies = policiesRes.data || [];
        
        setApplications(rawApps);
        setPolicies(rawPolicies);
        
        // Get approved applications that don't have paid policies yet
        const approvedApps = rawApps.filter(a => a.status === 'approved');
        
        // Filter unpaid policies - only show those with status !== 'paid'
        const unpaid = rawPolicies.filter(p => p.status !== 'paid');
        
        // If no policies exist but there are approved apps, show pending for those
        if (unpaid.length === 0 && approvedApps.length > 0) {
          const pendingPayments = approvedApps.map(app => ({
            id: `POL-${app.id}`,
            customerId: user.id,
            productType: app.insuranceType || app.productType,
            premium: app.premium,
            status: 'pending'
          }));
          setUnpaidPolicies(pendingPayments);
        } else {
          setUnpaidPolicies(unpaid);
        }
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

  const filteredPolicies = (filterStatus === 'paid' || filterStatus === 'all')
    ? policies.filter(p => p.status === 'paid')
    : [];

  const stats = {
    totalApps: applications.length,
    approved: applications.filter(a => a.status === 'approved').length,
    pending: applications.filter(a => a.status === 'pending').length,
    activePolicies: policies.filter(p => p.status === 'active').length
  };

  if (loading) return <div className="p-6 text-center">Loading dashboard...</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {user?.name}</p>
        </div>
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 text-right">
          <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Customer ID</p>
          <p className="text-lg font-bold text-gray-800 mt-1">{user?.id || 'N/A'}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card"><div className="card-body"><p className="stat-label">Total Applications</p><p className="stat-value stat-value-primary">{stats.totalApps}</p></div></div>
        <div className="card"><div className="card-body"><p className="stat-label">Approved</p><p className="stat-value stat-value-green">{stats.approved}</p></div></div>
        <div className="card"><div className="card-body"><p className="stat-label">Pending</p><p className="stat-value stat-value-yellow">{stats.pending}</p></div></div>
        <div className="card"><div className="card-body"><p className="stat-label">Active Policies</p><p className="stat-value stat-value-blue">{stats.activePolicies}</p></div></div>
      </div>

      <div className="card border border-gray-200">
        <div className="card-header flex justify-between items-center border-b">
          <h2 className="font-bold text-gray-800">Pending Payments</h2>
          <Link to="/customer/policies" className="text-primary hover:underline text-sm font-semibold">View All Policies</Link>
        </div>
        <div className="card-body">
          {unpaidPolicies.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {unpaidPolicies.map(policy => (
                <div key={policy.id} className="bg-white p-4 rounded-lg border border-amber-200 shadow-sm bg-gradient-to-r from-amber-50 to-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-bold text-amber-700 uppercase tracking-wider">{policy.productType}</p>
                      <p className="text-sm font-semibold text-gray-700 mt-1">ID: {policy.id}</p>
                      <p className="text-2xl font-black text-gray-900 mt-2">₹{typeof policy.premium === 'object' ? policy.premium.finalPremium : policy.premium}</p>
                    </div>
                    <span className="bg-amber-100 text-amber-700 text-[10px] font-black px-2 py-1 rounded uppercase">Pending</span>
                  </div>
                  <Link to="/customer/policies">
                    <button className="btn-primary w-full mt-3 text-sm py-2">Pay Now</button>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-3">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
              </div>
              <p className="text-gray-600 font-medium">No pending payments. You're all caught up!</p>
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2>Recent Applications</h2>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-500 font-medium">Filter:</label>
            <select 
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border rounded px-3 py-1 text-sm outline-none focus:ring-2 focus:ring-primary/20"
            >
              <option value="all">All Status</option>
              <option value="approved">Approved</option>
              <option value="pending">Yet to be Approved</option>
              <option value="paid">Paid</option>
              <option value="rejected">Rejected</option>
            </select>
          </div>
        </div>
        <div className="card-body">
          {filterStatus === 'paid' ? (
            // Display only paid policies
            filteredPolicies.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No paid policies found.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="pb-3">Policy Type</th>
                      <th className="hidden sm:table-cell pb-3">Policy ID</th>
                      <th className="pb-3">Status</th>
                      <th className="hidden md:table-cell pb-3">Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredPolicies.slice(0, 10).map(policy => (
                      <tr key={policy.id} className="border-b last:border-0 hover:bg-gray-50">
                        <td className="py-4 font-semibold">{policy.productType || policy.insuranceType}</td>
                        <td className="hidden sm:table-cell py-4 text-sm text-gray-600">{policy.id}</td>
                        <td className="py-4">
                          <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-bold uppercase">
                            Paid
                          </span>
                        </td>
                        <td className="hidden md:table-cell py-4">₹{typeof policy.premium === 'object' ? policy.premium.finalPremium : policy.premium}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )
          ) : (
            // Display applications for other filters (including "All Status")
            filteredApplications.length === 0 && filteredPolicies.length === 0 ? (
              <p className="text-gray-600 text-center py-4">No data found matching this filter.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="pb-3">Product</th>
                      <th className="hidden sm:table-cell pb-3">Applied Date / Policy ID</th>
                      <th className="pb-3">Status</th>
                      <th className="hidden md:table-cell pb-3">Premium</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredApplications.slice(0, 10).map(app => {
                      const status = getAppStatusInfo(app);
                      return (
                        <tr key={app.id} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-4 font-semibold">{app.productType}</td>
                          <td className="hidden sm:table-cell py-4 text-sm text-gray-600">{app.appliedDate}</td>
                          <td className="py-4">
                            <span className={`${status.class} text-xs px-2 py-1 rounded font-bold uppercase`}>
                              {status.label}
                            </span>
                          </td>
                          <td className="hidden md:table-cell py-4">₹{typeof app.premium === 'object' ? app.premium.finalPremium : app.premium}</td>
                        </tr>
                      );
                    })}
                    {filterStatus === 'all' && filteredPolicies.length > 0 && (
                      filteredPolicies.slice(0, 10).map(policy => (
                        <tr key={`policy-${policy.id}`} className="border-b last:border-0 hover:bg-gray-50">
                          <td className="py-4 font-semibold">{policy.productType || policy.insuranceType}</td>
                          <td className="hidden sm:table-cell py-4 text-sm text-gray-600">{policy.id}</td>
                          <td className="py-4">
                            <span className="bg-green-100 text-green-800 text-xs px-2 py-1 rounded font-bold uppercase">
                              Paid
                            </span>
                          </td>
                          <td className="hidden md:table-cell py-4">₹{typeof policy.premium === 'object' ? policy.premium.finalPremium : policy.premium}</td>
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
