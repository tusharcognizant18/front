import React, { useState, useEffect } from 'react';
import { underwriterRulesAPI } from '../../utils/api';

export default function UnderwriterSettings() {
  const [rules, setRules] = useState([]);
  const [editingRuleId, setEditingRuleId] = useState(null);
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  // Load rules from database on mount
  useEffect(() => {
    const loadData = async () => {
      try {
        const rulesResponse = await underwriterRulesAPI.getAll();
        const rulesData = rulesResponse.data || [];
        if (rulesData.length > 0) {
          setRules(rulesData);
        }
      } catch (err) {
        console.error('Failed to load rules:', err);
      }
      setLoading(false);
    };
    loadData();
  }, []);

  const handleRuleChange = (ruleId, field, value) => {
    setRules(prev => prev.map(rule =>
      rule.id === ruleId ? { ...rule, [field]: value } : rule
    ));
  };

  const handleSaveRules = async () => {
    try {
      const editedRule = rules.find(r => r.id === editingRuleId);
      if (editedRule) {
        await underwriterRulesAPI.update(editingRuleId, editedRule);
      }
      
      setEditingRuleId(null);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error('Error saving rules:', err);
      alert('Error saving rules');
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl md:text-3xl font-bold">Decision Rules Settings</h1>

      {saved && <div className="alert alert-success">Rules saved successfully!</div>}

      {/* Decision Rules */}
      <div className="space-y-6">
        {loading ? (
          <p>Loading rules...</p>
        ) : (
          <>
              {rules.length === 0 ? (
                <p className="text-gray-500">No rules loaded. Please check if underwriter_rules table has data.</p>
              ) : (
                <>
                  {/* Group rules by product type */}
                  {['health', 'motor', 'life'].map(productType => {
                    const productRules = rules.filter(r => r.productType?.toLowerCase() === productType);
                    if (productRules.length === 0) return null;

                    return (
                      <div key={productType} className="space-y-4">
                        <h2 className="text-xl font-bold capitalize border-b pb-2 border-gray-300">
                          {productType === 'health' ? 'Health Insurance Rules' :
                           productType === 'motor' ? 'Motor Insurance Rules' :
                           'Life Insurance Rules'}
                        </h2>
                        {productRules.map((rule) => (
                          <div key={rule.id} className="card">
                            <div className="card-header flex justify-between items-center">
                              <h3 className="text-lg font-bold">{rule.label}</h3>
                              <span className={`px-2 py-1 rounded text-xs font-bold ${
                                rule.decision === 'APPROVED' ? 'bg-green-100 text-green-700' :
                                rule.decision === 'DECLINED' ? 'bg-red-100 text-red-700' :
                                'bg-yellow-100 text-yellow-700'
                              }`}>
                                {rule.decision}
                              </span>
                            </div>
                            {editingRuleId !== rule.id ? (
                              <div className="card-body">
                                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                                  <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 text-sm">
                                    <div>
                                      <p className="text-gray-600 font-semibold">Risk Level</p>
                                      <p className="text-gray-900 font-bold">{rule.label}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-600 font-semibold">Score Range</p>
                                      <p className="text-gray-900 font-bold">{rule.scoreMin} - {rule.scoreMax}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-600 font-semibold">Decision</p>
                                      <p className="text-gray-900 font-bold">{String(rule.decision || '').replace(/_/g, ' ')}</p>
                                    </div>
                                    <div>
                                      <p className="text-gray-600 font-semibold">Premium Factor</p>
                                      <p className="text-gray-900 font-bold">{rule.premium}</p>
                                    </div>
                                  </div>
                                  <div className="flex gap-2">
                                    <button
                                      onClick={() => setEditingRuleId(rule.id)}
                                      className="btn-secondary"
                                    >
                                      Edit
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="card-body space-y-4">
                                <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
                                  <div className="form-group">
                                    <label>Min Score</label>
                                    <input
                                      type="number"
                                      value={rule.scoreMin}
                                      onChange={(e) => handleRuleChange(rule.id, 'scoreMin', parseInt(e.target.value))}
                                      className="w-full"
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label>Max Score</label>
                                    <input
                                      type="number"
                                      value={rule.scoreMax}
                                      onChange={(e) => handleRuleChange(rule.id, 'scoreMax', parseInt(e.target.value))}
                                      className="w-full"
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label>Decision</label>
                                    <select
                                      value={rule.decision}
                                      onChange={(e) => handleRuleChange(rule.id, 'decision', e.target.value)}
                                      className="w-full"
                                    >
                                      <option value="APPROVED">APPROVED</option>
                                      <option value="REVIEW_REQUIRED">REVIEW REQUIRED</option>
                                      <option value="DECLINED">DECLINED</option>
                                    </select>
                                  </div>
                                  <div className="form-group">
                                    <label>Premium Factor</label>
                                    <input
                                      type="text"
                                      value={rule.premium}
                                      onChange={(e) => handleRuleChange(rule.id, 'premium', e.target.value)}
                                      className="w-full"
                                      placeholder="e.g., 0.9 or 1.5"
                                    />
                                  </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
                                  <div className="form-group">
                                    <label>Age Limit</label>
                                    <input
                                      type="number"
                                      value={rule.ageLimit || ''}
                                      onChange={(e) => handleRuleChange(rule.id, 'ageLimit', parseInt(e.target.value))}
                                      className="w-full"
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label>Max Risk Score</label>
                                    <input
                                      type="number"
                                      value={rule.maxRiskScore || ''}
                                      onChange={(e) => handleRuleChange(rule.id, 'maxRiskScore', parseInt(e.target.value))}
                                      className="w-full"
                                    />
                                  </div>
                                  <div className="form-group">
                                    <label>Auto-Approve Threshold</label>
                                    <input
                                      type="number"
                                      value={rule.autoApproveThreshold || ''}
                                      onChange={(e) => handleRuleChange(rule.id, 'autoApproveThreshold', parseInt(e.target.value))}
                                      className="w-full"
                                    />
                                  </div>
                                </div>

                                <div className="form-group">
                                  <label>Rules Description</label>
                                  <textarea
                                    value={Array.isArray(rule.rules) ? rule.rules.join('\n') : (rule.rules || '')}
                                    onChange={(e) => handleRuleChange(rule.id, 'rules', e.target.value.split('\n').filter(r => r.trim()))}
                                    rows="3"
                                    className="w-full"
                                    placeholder="Enter rules, one per line"
                                  />
                                </div>

                                <div className="flex gap-2">
                                  <button
                                    onClick={handleSaveRules}
                                    className="btn-primary"
                                  >
                                    Save Rule
                                  </button>
                                  <button
                                    onClick={() => setEditingRuleId(null)}
                                    className="btn-secondary"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    );
                  })}
                </>
              )}
            </>
          )}
        </div>

    </div>
  );
}
