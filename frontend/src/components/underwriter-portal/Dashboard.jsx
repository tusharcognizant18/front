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
  const [selectedProductType, setSelectedProductType] = useState('health');
  const [stats, setStats] = useState({
    pending: 0,
    approved: 0,
    rejected: 0,
    highRisk: 0
  });

  useEffect(() => {
    const loadData = async () => {
      let rulesData = [];
      
      // Load rules FIRST (needed for high risk calculation)
      try {
        const rulesResponse = await underwriterRulesAPI.getAll();
        rulesData = rulesResponse.data || [];
        if (rulesData.length > 0) {
          const rules = rulesData.map(rule => ({
            productType: rule.productType?.toLowerCase() || 'health',
            scoreMin: rule.scoreMin,
            scoreMax: rule.scoreMax,
            score: `${rule.scoreMin}-${rule.scoreMax}`,
            decision: rule.decision,
            label: rule.label || 'Rule',
            discount: rule.premium,
            rules: Array.isArray(rule.rules) ? rule.rules : [],
            color: getDecisionColor(rule.decision)
          }));
          setUnderwritingRules(rules);
        }
      } catch (err) {
        console.error('Failed to load rules:', err);
      }

      // Load applications (using rules for high risk calculation)
      try {
        const appResponse = await applicationAPI.getAll();
        const appData = appResponse.data || [];
        setApplications(appData);
        
        // Calculate high risk count using database rules
        const getHighRiskCount = () => {
          return appData.filter(app => {
            const productType = (app.productType || app.insuranceType || 'health').toLowerCase();
            const productRules = rulesData.filter(r => r.productType?.toLowerCase() === productType);
            
            // Find if this app's risk score falls in DECLINED range
            for (const rule of productRules) {
              if (app.riskScore >= rule.scoreMin && app.riskScore <= rule.scoreMax) {
                return rule.decision === 'DECLINED';
              }
            }
            // Fallback if no rules: consider > 60 as high risk
            return app.riskScore > 60;
          }).length;
        };
        
        setStats({
          pending: appData.filter(a => a.status === 'pending').length,
          approved: appData.filter(a => a.status === 'approved').length,
          rejected: appData.filter(a => a.status === 'rejected').length,
          highRisk: getHighRiskCount()
        });
      } catch (err) {
        console.error('Failed to load applications:', err);
      }

      setLoading(false);
    };
    loadData();
  }, []);

  const pendingApps = applications.filter(a => a.status === 'pending');

  // Helper function to get risk category based on database rules
  const getRiskCategory = (riskScore, productType = 'health') => {
    const productRules = underwritingRules.filter(r => r.productType === productType?.toLowerCase());

    for (const rule of productRules) {
      // Use scoreMin and scoreMax directly (not parsing from string)
      const min = rule.scoreMin ?? 0;
      const max = rule.scoreMax ?? 100;
      if (riskScore >= min && riskScore <= max) {
        if (rule.decision === 'APPROVED') return 'low';
        if (rule.decision === 'REVIEW_REQUIRED') return 'medium';
        if (rule.decision === 'DECLINED') return 'high';
      }
    }

    // Fallback if no rules loaded yet
    if (riskScore > 60) return 'high';
    if (riskScore > 35) return 'medium';
    return 'low';
  };

  return (
    <div className="space-y-3 md:space-y-6 px-2 sm:px-4 md:px-0 pb-4">
      <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">Underwriter Dashboard</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-3 md:gap-4">
        <div className="card">
          <div className="card-body p-3 sm:p-4">
            <p className="text-gray-600 text-xs sm:text-sm mb-2">Pending Review</p>
            <p className="text-2xl sm:text-3xl font-bold text-primary">{stats.pending}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body p-3 sm:p-4">
            <p className="text-gray-600 text-xs sm:text-sm mb-2">Approved</p>
            <p className="text-2xl sm:text-3xl font-bold text-green-600">{stats.approved}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body p-3 sm:p-4">
            <p className="text-gray-600 text-xs sm:text-sm mb-2">Rejected</p>
            <p className="text-2xl sm:text-3xl font-bold text-red-600">{stats.rejected}</p>
          </div>
        </div>
        <div className="card">
          <div className="card-body p-3 sm:p-4">
            <p className="text-gray-600 text-xs sm:text-sm mb-2">High Risk</p>
            <p className="text-2xl sm:text-3xl font-bold text-yellow-600">{stats.highRisk}</p>
          </div>
        </div>
      </div>

      {/* Pending Applications */}
      <div className="card">
        <div className="card-header">
          <h2 className="text-base sm:text-lg md:text-xl font-bold">Pending Applications ({pendingApps.length})</h2>
        </div>
        <div className="card-body p-2 sm:p-4 overflow-x-auto">
          {loading ? (
            <p className="text-center text-gray-600 text-sm sm:text-base">Loading applications...</p>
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
                        <span className={`risk-badge risk-badge-${getRiskCategory(app.riskScore, app.productType || app.insuranceType)}`}>
                          {app.riskScore}
                        </span>
                      </td>
                      <td className="py-4 px-4 text-center">
                        <button
                          onClick={() => {
                            const applicationId = app.id;
                            navigate(`/underwriter/pending?applicationId=${encodeURIComponent(applicationId)}`, {
                              state: { applicationId },
                            });
                          }}
                          className="btn-primary text-sm px-4 py-2"
                        >
                          Review
                        </button>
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
          {/* Product Type Tabs */}
          <div className="flex gap-2 mb-6 flex-wrap">
            {['health', 'motor', 'life'].map(type => {
              const typeRulesCount = underwritingRules.filter(r => r.productType === type).length;
              return (
                <button
                  key={type}
                  onClick={() => setSelectedProductType(type)}
                  className={`px-4 py-2 rounded-lg font-semibold text-sm transition-all ${
                    selectedProductType === type
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type === 'health' ? 'Health' : type === 'motor' ? 'Motor' : 'Life'}
                  {typeRulesCount > 0 && (
                    <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${
                      selectedProductType === type ? 'bg-blue-500 text-white' : 'bg-gray-300 text-gray-700'
                    }`}>
                      {typeRulesCount}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Rules Grid - Filtered by selected product type */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {underwritingRules.filter(r => r.productType === selectedProductType).length === 0 ? (
              <p className="text-gray-500 col-span-3 text-center py-8">
                No rules configured for {selectedProductType} insurance. Add rules in Settings.
              </p>
            ) : (
              underwritingRules.filter(r => r.productType === selectedProductType).map((rule, idx) => (
                <div key={idx} className={`rule-card ${
                  rule.label?.includes('Low') ? 'rule-card-low' :
                  rule.label?.includes('Medium') ? 'rule-card-medium' :
                  'rule-card-high'
                }`}>
                  <div className="flex items-center justify-between mb-4">
                    <div className={`font-bold text-lg ${
                      rule.label?.includes('Low') ? 'text-emerald-700' :
                      rule.label?.includes('Medium') ? 'text-amber-700' :
                      'text-slate-800'
                    }`}>{rule.label}</div>
                  </div>
                  <div className="text-sm space-y-3 mb-5 text-gray-800">
                    <div>
                      <p className="font-semibold text-gray-700">Score Range</p>
                      <p className={`text-base font-bold ${
                        rule.decision === 'APPROVED' ? 'text-emerald-700' :
                        rule.decision === 'REVIEW_REQUIRED' ? 'text-amber-700' :
                        'text-red-700'
                      }`}>{rule.score}</p>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-700">Decision</p>
                      <span className={`inline-block px-3 py-1 rounded font-semibold text-sm ${
                        rule.decision === 'APPROVED' ? 'bg-emerald-100 text-emerald-800' :
                        rule.decision === 'REVIEW_REQUIRED' ? 'bg-amber-100 text-amber-800' :
                        'bg-red-100 text-red-800'
                      }`}>{rule.decision.replace(/_/g, ' ')}</span>
                    </div>
                    <div>
                      <p className="font-semibold text-gray-700">Premium Factor</p>
                      <p className="text-blue-700 font-bold">{rule.discount}</p>
                    </div>
                  </div>
                  <div className="border-t border-gray-200 pt-4">
                    <p className="font-semibold text-gray-800 text-sm mb-3">Key Points</p>
                    <ul className="space-y-2 text-sm text-gray-700">
                      {rule.rules.slice(0, 3).map((r, i) => (
                        <li key={i} className="flex items-start">
                          <span className="mr-2 font-bold text-gray-400">•</span>
                          <span>{r}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
