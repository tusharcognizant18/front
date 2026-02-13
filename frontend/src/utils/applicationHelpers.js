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
  return colorMap[type.toLowerCase()] || 'bg-gray-100 text-gray-700';
};

// Get applicable rule for a risk score
export const getApplicableRule = (riskScore, rules) => {
  if (rules.length === 0) return null;
  return rules.find(rule => riskScore >= rule.scoreMin && riskScore <= rule.scoreMax);
};

// Get risk level label
export const getRiskLevelLabel = (riskScore) => {
  if (riskScore > 70) return 'HIGH RISK';
  if (riskScore > 40) return 'MEDIUM RISK';
  return 'LOW RISK';
};

// Get risk level color
export const getRiskLevelColor = (riskScore) => {
  if (riskScore > 70) return 'text-red-700 bg-red-50';
  if (riskScore > 40) return 'text-yellow-700 bg-yellow-50';
  return 'text-green-700 bg-green-50';
};
