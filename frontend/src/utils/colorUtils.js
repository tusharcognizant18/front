/**
 * Color utility for status, risk, and badge styling
 * Centralizes color mappings to avoid duplication across components
 */

export const getStatusColor = (status) => {
  const colors = {
    'pending': { bg: 'bg-yellow-100', text: 'text-yellow-700' },
    'approved': { bg: 'bg-green-100', text: 'text-green-700' },
    'rejected': { bg: 'bg-red-100', text: 'text-red-700' },
    'review_required': { bg: 'bg-blue-100', text: 'text-blue-700' },
    'active': { bg: 'bg-green-100', text: 'text-green-700' },
    'inactive': { bg: 'bg-gray-100', text: 'text-gray-700' }
  };
  return colors[status] || colors['inactive'];
};

export const getRiskColor = (riskScore) => {
  if (riskScore < 30) return { bg: 'bg-green-100', text: 'text-green-700', label: 'Low Risk' };
  if (riskScore < 50) return { bg: 'bg-blue-100', text: 'text-blue-700', label: 'Moderate Risk' };
  if (riskScore < 70) return { bg: 'bg-yellow-100', text: 'text-yellow-700', label: 'Elevated Risk' };
  if (riskScore < 85) return { bg: 'bg-orange-100', text: 'text-orange-700', label: 'High Risk' };
  return { bg: 'bg-red-100', text: 'text-red-700', label: 'Critical Risk' };
};

export const getDecisionColor = (decision) => {
  const colors = {
    'APPROVED': 'bg-green-100 text-green-700',
    'REVIEW_REQUIRED': 'bg-yellow-100 text-yellow-700',
    'DECLINED': 'bg-red-100 text-red-700'
  };
  return colors[decision] || 'bg-gray-100 text-gray-700';
};

export const getStatusClass = (status) => `${getStatusColor(status).bg} ${getStatusColor(status).text}`;
export const getRiskClass = (riskScore) => `${getRiskColor(riskScore).bg} ${getRiskColor(riskScore).text}`;
