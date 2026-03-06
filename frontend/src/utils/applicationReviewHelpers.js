// Helper function to format insurance type consistently
export const formatInsuranceType = (type) => {
  if (!type) return 'N/A';
  const typeMap = {
    'health': 'HEALTH',
    'life': 'LIFE',
    'motor': 'MOTOR'
  };
  return typeMap[type.toLowerCase()] || type.toUpperCase();
};

// Helper function to get insurance type badge color
export const getInsuranceTypeBadgeColor = (type) => {
  const colorMap = {
    'health': 'bg-green-100 text-green-700',
    'life': 'bg-blue-100 text-blue-700',
    'motor': 'bg-orange-100 text-orange-700'
  };
  return colorMap[type?.toLowerCase()] || 'bg-gray-100 text-gray-700'; //working
};

// Get applicable rule based on risk score
export const getApplicableRule = (riskScore, rules) => {
  if (!rules || rules.length === 0) return null;
  return rules.find(rule => riskScore >= rule.scoreMin && riskScore <= rule.scoreMax);
};

// Calculate suggested premium based on risk score and application data
// app: application object (may contain premium field)
// rules: underwriting rules array
// basePremium: optional base premium (defaults to 5000 as per ApplicationForm)
export const calculateSuggestedPremium = (riskScore, rules, app, basePremium = 5000) => {
  // Use provided base premium or default to 5000
  const base = basePremium || 5000;

  // If app has premium already, use it as reference
  const appPremium = app?.premium ? Number(app.premium) : null;

  const rule = getApplicableRule(riskScore, rules);
  
  if (!rule) {
    // No specific rule found, apply default adjustments
    if (riskScore > 70) return Math.round(base * 1.5);
    if (riskScore > 40) return base;
    return Math.round(base * 0.9);
  }

  const premiumStr = rule.premium;
  const match = premiumStr.match(/([+-]?\d+(?:\.\d+)?)/);
  if (match && premiumStr.includes('%')) {
    const percentage = parseInt(match[1]) / 100;
    return Math.round(base * (1 + percentage));
  }
  return base;
};

// Check if application is auto-approvable
export const isAutoApprovable = (app, rules, autoApproveThreshold) => {
  const rule = getApplicableRule(app.riskScore, rules);
  return rule && rule.decision === 'APPROVED' && app.riskScore <= autoApproveThreshold;
};
