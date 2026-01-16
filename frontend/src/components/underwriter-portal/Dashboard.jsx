import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applicationAPI, underwriterRulesAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';
import { getDecisionColor } from '../../utils/colorUtils';

export default function UnderwriterDashboard() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [underwritingRules, setUnderwritingRules] = useState([]);
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    highRisk: 0
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load applications
        const appResponse = await applicationAPI.getAll();
        const appData = appResponse.data || [];
        setApplications(appData);

        const newStats = {
          pending: appData.filter(a => a.status === 'pending').length,
          approved: appData.filter(a => a.status === 'approved').length,
          rejected: appData.filter(a => a.status === 'rejected').length,
          highRisk: appData.filter(a => a.riskScore > 70).length
        };
        setStats(newStats);

        const rulesResponse = await underwriterRulesAPI.getAll();
        const rulesData = rulesResponse.data || [];
        if (rulesData.length > 0 && rulesData[0].rules) {
          const rules = rulesData[0].rules.map(rule => ({
            score: `${rule.scoreMin}-${rule.scoreMax}`,
            decision: rule.decision,
            label: rule.label,
            discount: rule.premium,
            rules: Array.isArray(rule.rules) ? rule.rules : [],
            color: getDecisionColor(rule.decision)
          }));
          setUnderwritingRules(rules);
        }
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  const pendingApps = applications.filter(a => a.status === 'pending');

  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Underwriter Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">Pending Review</p>
            <p className="text-3xl font-bold text-primary">{stats.pending}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">Approved</p>
            <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">Rejected</p>
            <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body">
            <p className="text-gray-600 text-sm mb-2">High Risk</p>
            <p className="text-3xl font-bold text-yellow-600">{stats.highRisk}</p>
          </div>
        </div>
      </div>

      {/* Pending Applications */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Pending Applications ({pendingApps.length})</h2>
        </div>
        <div className="card-body">
          {loading ? (
            <p className="text-center text-gray-600">Loading applications...</p>
          ) : pendingApps.length === 0 ? (
            <p className="text-gray-600 text-center py-8">No pending applications.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300 bg-gray-50">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Applied Date</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Customer Name</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Product Type</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Risk Score</th>
                    <th className="text-center py-3 px-4 font-semibold text-gray-700">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingApps.map(app => (
                    <tr key={app.id} className="border-b border-gray-200 hover:bg-blue-50 transition-colors">
                      <td className="py-4 px-4 text-sm text-gray-600">{formatDate(app.appliedDate)}</td>
                      <td className="py-4 px-4 font-semibold text-gray-900">{app.name || 'N/A'}</td>
                      <td className="py-4 px-4 text-sm">
                        <span className="inline-block bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold uppercase">
                          {app.productType || app.insuranceType || 'N/A'}
                        </span>
                      </td>
                      <td className="py-4 px-4">
                        <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                          app.riskScore > 70 ? 'bg-red-100 text-red-700' :
                          app.riskScore > 40 ? 'bg-yellow-100 text-yellow-700' :
                          'bg-green-100 text-green-700'
                        }`}>
                          {app.riskScore}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button onClick={() => navigate('/underwriter/pending')} className="btn-primary text-sm px-4 py-2">Review</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Underwriting Rules Reference */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-xl font-bold">Underwriting Rules & Decision Matrix</h2>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
            {underwritingRules.map((rule, idx) => (
              <div key={idx} className="border border-gray-200 rounded-lg p-4 bg-white hover:shadow-md transition-shadow">
                <div className="font-bold text-gray-900 mb-3">{rule.label}</div>
                <div className="text-sm space-y-2 mb-3 text-gray-700">
                  <p><strong>Score Range:</strong> {rule.score}</p>
                  <p><strong>Decision:</strong> <span className={`font-semibold ${rule.decision === 'APPROVED' ? 'text-green-700' : rule.decision === 'DECLINED' ? 'text-red-700' : 'text-yellow-700'}`}>{rule.decision}</span></p>
                  <p><strong>Premium:</strong> {rule.discount}</p>
                </div>
                <div className="text-xs border-t border-gray-200 pt-3">
                  <p className="font-semibold text-gray-900 mb-2">Rules:</p>
                  <ul className="space-y-1 text-gray-600">
                    {rule.rules.map((r, i) => (
                      <li key={i} className="list-disc list-inside">{r}</li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
