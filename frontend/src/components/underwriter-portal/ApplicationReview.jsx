import React, { useEffect, useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { formatDate, getStatusBadge } from '../../utils/helpers';
import { applyUnderwritingRules, calculateAge } from '../../utils/riskEngine';
import { formatInsuranceType, getInsuranceTypeBadgeColor, calculateSuggestedPremium, isAutoApprovable } from '../../utils/applicationReviewHelpers';
import { useApplicationReviewData } from '../../hooks/useApplicationReviewData';
import { useApplicationReviewFilters } from '../../hooks/useApplicationReviewFilters';
import { useApplicationReviewLogic } from '../../hooks/useApplicationReviewLogic';

export default function ApplicationReview() {
  const location = useLocation();
  const [filter, setFilter] = useState('pending');
  const [insuranceTypeFilter, setInsuranceTypeFilter] = useState('all');
  
  // Load data using custom hook
  const { applications, setApplications, loading, rules } = useApplicationReviewData();

  // Handle filters using custom hook
  const { filtered, getStatusCount, getInsuranceTypeCount } = useApplicationReviewFilters(applications, filter, insuranceTypeFilter);
  
  // Handle review/decision logic using custom hook
  const { reviewingId, setReviewingId, savingId, premiumAdjustments, setPremiumAdjustments, rejectionReasons, setRejectionReasons, handleApprove, handleReject } = useApplicationReviewLogic(setApplications);

  const isReviewing = (appId) => {
    if (reviewingId === null || reviewingId === undefined) return false;
    return `${reviewingId}` === `${appId}`;
  };

  const requestedApplicationId = useMemo(() => {
    const fromState = location?.state?.applicationId;
    if (fromState !== undefined && fromState !== null && `${fromState}`.trim() !== '') return `${fromState}`;

    const search = location?.search || '';
    const fromQuery = new URLSearchParams(search).get('applicationId');
    if (fromQuery !== null && fromQuery.trim() !== '') return fromQuery;

    return null;
  }, [location?.search, location?.state?.applicationId]);

  // Auto-open the specific application when navigated from dashboard
  useEffect(() => {
    if (!requestedApplicationId) return;
    if (loading) return;
    if (!applications || applications.length === 0) return;

    const match = applications.find(a => `${a?.id}` === `${requestedApplicationId}`);
    if (!match) return;

    setFilter('pending');
    setInsuranceTypeFilter('all');
    setReviewingId(`${match.id}`);

    // Bring the selected application into view for clarity
    setTimeout(() => {
      const el = document.getElementById(`application-${match.id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 0);
  }, [requestedApplicationId, loading, applications, setReviewingId]);

  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Application Review</h1>

      <div className="space-y-4">
        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Filter by Status:</h3>
          <div className="flex gap-2 flex-wrap">
            {['all', 'pending', 'approved', 'rejected', 'highRisk'].map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`filter-btn ${f === filter ? 'filter-btn-active' : ''}`}
              >
                {f === 'all' ? 'All' : f === 'highRisk' ? 'High Risk' : f.charAt(0).toUpperCase() + f.slice(1)}
                <span className={`filter-badge ${f === filter ? 'filter-badge-active' : 'filter-badge-inactive'}`}>
                  {getStatusCount(f)}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Filter by Insurance Type:</h3>
          <div className="flex gap-2 flex-wrap">
            {['all', 'motor', 'health', 'life'].map(type => (
              <button
                key={type}
                onClick={() => setInsuranceTypeFilter(type)}
                className={`filter-btn ${type === insuranceTypeFilter ? 'filter-btn-active' : ''}`}
              >
                {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
                <span className={`filter-badge ${type === insuranceTypeFilter ? 'filter-badge-active' : 'filter-badge-inactive'}`}>
                  {getInsuranceTypeCount(type)}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {(filter !== 'all' || insuranceTypeFilter !== 'all') && (
          <div className="bg-gray-50 border border-gray-300 rounded-lg p-3">
            <p className="text-sm text-gray-800">
              <strong>Active Filters:</strong> 
              {filter !== 'all' && ` Status: ${filter === 'highRisk' ? 'High Risk' : filter.charAt(0).toUpperCase() + filter.slice(1)}`}
              {filter !== 'all' && insuranceTypeFilter !== 'all' && ' •'}
              {insuranceTypeFilter !== 'all' && ` Type: ${insuranceTypeFilter.charAt(0).toUpperCase() + insuranceTypeFilter.slice(1)}`}
              <button 
                onClick={() => { setFilter('all'); setInsuranceTypeFilter('all'); }}
                className="ml-3 text-blue-600 hover:text-blue-800 font-semibold text-xs transition-colors"
              >
                Clear All
              </button>
            </p>
          </div>
        )}
        {loading ? (
          <p className="text-center text-gray-600">Loading applications...</p>
        ) : filtered.length === 0 ? (
          <div className="card">
            <div className="card-body text-center py-8">
              <p className="text-gray-600">No applications found.</p>
            </div>
          </div>
        ) : (
          filtered.map(app => {
            const assessment = applyUnderwritingRules(app.riskScore, calculateAge(app.dob) || 0, app);
            return (
              <div id={`application-${app.id}`} key={app.id} className="card border border-gray-200 shadow-sm">
                <div className="card-body">
                  <div className="grid grid-cols-2 md:grid-cols-7 gap-4 mb-5 pb-4 border-b border-gray-200">
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Customer Name</p>
                      <p className="font-bold text-gray-900">{app.name || 'N/A'}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Insurance Type</p>
                      <span className={`inline-block ${getInsuranceTypeBadgeColor(app.insuranceType || app.productType)} px-2 py-1 rounded text-xs font-semibold uppercase`}>
                        {formatInsuranceType(app.insuranceType || app.productType)}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Applied</p>
                      <p className="font-semibold text-gray-900 text-sm">{formatDate(app.appliedDate)}</p>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Status</p>
                      {getStatusBadge(app.status)}
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Risk Score</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold ${
                        app.riskScore > 70 ? 'bg-red-100 text-red-700' :
                        app.riskScore > 40 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {app.riskScore}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Risk Category</p>
                      <span className={`inline-block px-2 py-1 rounded text-xs font-bold ${
                        app.riskScore > 70 ? 'bg-red-100 text-red-700' :
                        app.riskScore > 50 ? 'bg-orange-100 text-orange-700' :
                        app.riskScore > 30 ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {app.riskScore > 70 ? 'HIGH' : app.riskScore > 50 ? 'ELEVATED' : app.riskScore > 30 ? 'MODERATE' : 'LOW'}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-xs uppercase font-semibold text-gray-500 tracking-wider">Assessment</p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold ${
                        assessment.result === 'APPROVED' ? 'bg-green-100 text-green-700' :
                        assessment.result === 'DECLINED' ? 'bg-red-100 text-red-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {assessment.result.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {isReviewing(app.id) && (
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-lg mb-4 border border-blue-200 shadow-sm">
                    <h4 className="font-bold text-lg text-gray-900 mb-4">Risk Analysis & Assessment</h4>

                    <div className="mb-6">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold text-gray-700">Overall Risk Score</span>
                        <span className={`text-2xl font-bold ${
                          app.riskScore > 70 ? 'text-red-600' :
                          app.riskScore > 40 ? 'text-yellow-600' :
                          'text-green-600'
                        }`}>{app.riskScore}/100</span>
                      </div>
                      <div className="risk-gauge">
                        <div
                          className={`risk-gauge-fill ${
                            app.riskScore > 70 ? 'risk-gauge-fill-red' :
                            app.riskScore > 40 ? 'risk-gauge-fill-yellow' :
                            'risk-gauge-fill-green'
                          }`}
                          style={{ width: `${app.riskScore}%` }}
                        />
                      </div>
                    </div>

                    {/* Risk Components */}
                    {app.riskComponents && (
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                      <div className="risk-component-card risk-component-card-blue">
                        <p className="text-xs text-gray-600 font-semibold">Age Risk</p>
                        <div className="flex items-end justify-between mt-2">
                          <span className="text-xl font-bold text-blue-600">{app.riskComponents.ageRisk || 0}%</span>
                          <div className="risk-mini-bar risk-mini-bar-blue">
                            <div className="risk-mini-bar-fill risk-mini-bar-fill-blue" style={{height: `${app.riskComponents.ageRisk || 0}%`}}></div>
                          </div>
                        </div>
                      </div>
                      <div className="risk-component-card risk-component-card-green">
                        <p className="text-xs text-gray-600 font-semibold">Health Risk</p>
                        <div className="flex items-end justify-between mt-2">
                          <span className="text-xl font-bold text-green-600">{app.riskComponents.healthRisk || 0}%</span>
                          <div className="risk-mini-bar risk-mini-bar-green">
                            <div className="risk-mini-bar-fill risk-mini-bar-fill-green" style={{height: `${app.riskComponents.healthRisk || 0}%`}}></div>
                          </div>
                        </div>
                      </div>
                      <div className="risk-component-card risk-component-card-yellow">
                        <p className="text-xs text-gray-600 font-semibold">Lifestyle</p>
                        <div className="flex items-end justify-between mt-2">
                          <span className="text-xl font-bold text-yellow-600">{app.riskComponents.lifestyleRisk || 0}%</span>
                          <div className="risk-mini-bar risk-mini-bar-yellow">
                            <div className="risk-mini-bar-fill risk-mini-bar-fill-yellow" style={{height: `${app.riskComponents.lifestyleRisk || 0}%`}}></div>
                          </div>
                        </div>
                      </div>
                      <div className="risk-component-card risk-component-card-red">
                        <p className="text-xs text-gray-600 font-semibold">Claim History</p>
                        <div className="flex items-end justify-between mt-2">
                          <span className="text-xl font-bold text-red-600">{app.riskComponents.claimHistoryRisk || 0}%</span>
                          <div className="risk-mini-bar risk-mini-bar-red">
                            <div className="risk-mini-bar-fill risk-mini-bar-fill-red" style={{height: `${app.riskComponents.claimHistoryRisk || 0}%`}}></div>
                          </div>
                        </div>
                      </div>
                    </div>
                    )}

                    <div className="bg-white p-4 rounded-lg border border-blue-200">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">ASSESSMENT</p>
                          <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold mt-1 ${
                            assessment.result === 'APPROVED' ? 'bg-green-100 text-green-700' :
                            assessment.result === 'DECLINED' ? 'bg-red-100 text-red-700' :
                            'bg-yellow-100 text-yellow-700'
                          }`}>
                            {assessment.result.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">RULE APPLIED</p>
                          <div className="mt-1">
                            <p className="font-bold text-gray-700">{assessment.reason || 'N/A'}</p>
                          </div>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600 font-semibold">PREMIUM ADJUSTMENT</p>
                          <div className="mt-1">
                            <p className={`font-bold ${app.riskScore > 70 ? 'text-red-600' : app.riskScore > 40 ? 'text-yellow-600' : 'text-green-600'}`}>
                              {app.riskScore > 70 ? '+20%' : app.riskScore > 40 ? '+0%' : '-10%'}
                            </p>
                            <p className="text-xs text-gray-500">{app.riskScore > 70 ? 'Surcharge' : app.riskScore > 40 ? 'Standard' : 'Discount'}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  )}

                  {(app.medicalHistory || app.preExistingConditions || app.currentMedications || (app.documents && app.documents.length > 0)) && (
                    <div className="bg-gray-50 p-4 rounded-lg mb-4 border border-gray-200">
                      <h4 className="font-bold text-gray-900 mb-3">Medical Information & Documents</h4>
                      
                      {(app.preExistingConditions || app.currentMedications || app.medicalHistory) && (
                        <div className="mb-4 pb-4 border-b border-blue-200">
                          {app.preExistingConditions && (
                            <p className="text-sm mb-2"><strong>Conditions:</strong> {app.preExistingConditions}</p>
                          )}
                          {app.currentMedications && (
                            <p className="text-sm mb-2"><strong>Medications:</strong> {app.currentMedications}</p>
                          )}
                          {app.medicalHistory && (
                            <p className="text-sm"><strong>History:</strong> {app.medicalHistory}</p>
                          )}
                        </div>
                      )}

                      {app.documents && app.documents.length > 0 && (
                        <div>
                          <p className="font-bold text-sm mb-3 text-gray-900">Uploaded Documents ({app.documents.length})</p>
                          <div className="space-y-2">
                            {app.documents.map((doc, idx) => (
                              <div key={idx} className="flex items-center justify-between gap-3 text-sm bg-white p-3 rounded border border-gray-200 hover:bg-gray-50 transition">
                                <div className="flex items-center gap-2 flex-1 min-w-0">
                                  <span className="text-lg">📎</span>
                                  <div className="min-w-0">
                                    <p className="font-medium text-gray-800 truncate">{doc.name}</p>
                                    <p className="text-xs text-gray-500">{doc.size ? `${(doc.size / 1024).toFixed(2)} KB • ` : ''}{doc.type}</p>
                                  </div>
                                </div>
                                <button 
                                  onClick={() => {
                                    // Get the URL or content to open
                                    const docUrl = doc.url || doc.content;
                                    if (docUrl) {
                                      if (docUrl.startsWith('http://') || docUrl.startsWith('https://')) {
                                        // Supabase URL or any external URL — open in new tab
                                        window.open(docUrl, '_blank');
                                      } else if (docUrl.startsWith('data:')) {
                                        // Base64 data URL — download
                                        try {
                                          const link = document.createElement('a');
                                          link.href = docUrl;
                                          link.download = doc.name;
                                          document.body.appendChild(link);
                                          link.click();
                                          document.body.removeChild(link);
                                        } catch (err) {
                                          window.open(docUrl, '_blank');
                                        }
                                      } else {
                                        window.open(docUrl, '_blank');
                                      }
                                    } else {
                                      alert('Document content is not available.');
                                    }
                                  }}
                                  className="px-3 py-1.5 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 text-xs font-semibold whitespace-nowrap transition">
                                  View Document
                                </button>
                              </div>
                            ))}
                          </div>
                          <p className="text-xs text-blue-600 mt-3 italic">
                            ℹ️ {app.documents.map(d => d.name).join(', ')}
                          </p>
                        </div>
                      )}
                    </div>
                  )}

                  {isReviewing(app.id) && app.status === 'pending' && (
                    <>
                    <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-5 rounded-lg mb-4 border-2 border-green-300">
                      <h4 className="font-bold text-lg mb-4 text-green-900">Premium Configuration</h4>
                      
                      <div className="bg-white p-4 rounded-lg mb-4 border border-green-200">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div>
                            <p className="text-xs text-gray-600 font-semibold mb-1">BASE PREMIUM</p>
                            <p className="text-2xl font-bold text-blue-600">₹1,500</p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 font-semibold mb-1">RISK ADJUSTMENT</p>
                            <p className={`text-2xl font-bold ${
                              app.riskScore > 70 ? 'text-red-600' : 
                              app.riskScore > 40 ? 'text-gray-600' : 
                              'text-green-600'
                            }`}>
                              {app.riskScore > 70 ? '+50%' : app.riskScore > 40 ? '+0%' : '-10%'}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-gray-600 font-semibold mb-1">SUGGESTED PREMIUM</p>
                            <p className="text-2xl font-bold text-emerald-600">₹{calculateSuggestedPremium(app.riskScore, rules, app, 5000)}</p>
                          </div>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Final Premium Amount (Editable)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="number"
                            min="500"
                            max="10000"
                            value={premiumAdjustments[app.id] || calculateSuggestedPremium(app.riskScore, rules, app, 5000)}
                            onChange={(e) => setPremiumAdjustments(prev => ({
                              ...prev,
                              [app.id]: parseInt(e.target.value) || 0
                            }))}
                            className="flex-1 px-4 py-2 border-2 border-green-300 rounded-lg focus:outline-none focus:border-green-500"
                            placeholder="Enter premium amount"
                          />
                          <button
                            onClick={() => setPremiumAdjustments(prev => ({
                              ...prev,
                              [app.id]: calculateSuggestedPremium(app.riskScore, rules, app, 5000)
                            }))}
                            className="px-4 py-2 bg-blue-100 text-blue-700 rounded-lg font-semibold hover:bg-blue-200"
                          >
                            Use Suggested
                          </button>
                        </div>
                        <p className="text-xs text-gray-600 mt-2">
                          💡 You can adjust this premium based on additional factors or underwriting discretion
                        </p>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-4 rounded-lg mb-4 border border-blue-200">
                      <p className="font-semibold mb-3">Make Underwriting Decision:</p>

                      {/* Rejection Reason Input */}
                      <div className="mb-4">
                        <label className="block text-sm font-semibold text-gray-700 mb-2">
                          Rejection Reason (Required for rejection)
                        </label>
                        <textarea
                          value={rejectionReasons[app.id] || ''}
                          onChange={(e) => setRejectionReasons(prev => ({
                            ...prev,
                            [app.id]: e.target.value
                          }))}
                          placeholder="Enter the reason for rejecting this application..."
                          className="w-full px-4 py-2 border-2 border-red-200 rounded-lg focus:outline-none focus:border-red-400 resize-none"
                          rows={3}
                        />
                      </div>

                      <div className="flex gap-2 flex-wrap">
                        <button
                          onClick={() => handleApprove(app)}
                          disabled={savingId === app.id || !premiumAdjustments[app.id]}
                          className="btn-success disabled:opacity-50"
                        >
                          {savingId === app.id ? 'Processing...' : `Approve & Generate Policy (₹${premiumAdjustments[app.id] || calculateSuggestedPremium(app.riskScore, rules, app, 5000)})`}
                        </button>
                        <button
                          onClick={() => handleReject(app)}
                          disabled={savingId === app.id || !rejectionReasons[app.id]?.trim()}
                          className="btn-danger disabled:opacity-50"
                        >
                          {savingId === app.id ? 'Rejecting...' : 'Reject Application'}
                        </button>
                        <button
                          onClick={() => setReviewingId(null)}
                          disabled={savingId === app.id}
                          className="btn-secondary disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                    </>
                  )}

                  <div className="flex gap-2">
                    {app.status === 'pending' && !isReviewing(app.id) && (
                      <button
                        onClick={() => setReviewingId(`${app.id}`)}
                        className="btn-primary"
                      >
                        Review Application
                      </button>
                    )}
                    {app.status !== 'pending' && (
                      <button disabled className="btn-secondary opacity-50 cursor-not-allowed">
                        Already {app.status}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
