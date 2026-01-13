export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD'
  }).format(amount);
};

export const getPremiumValue = (premium) => {
  if (!premium) return 0;
  if (typeof premium === 'object' && premium.finalPremium) {
    return premium.finalPremium;
  }
  if (typeof premium === 'number') {
    return premium;
  }
  return 0;
};

export const formatDate = (date) => {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
};

export const getStatusBadge = (status) => {
  const badges = {
    'pending': 'badge-warning',
    'approved': 'badge-success',
    'rejected': 'badge-danger',
    'review_required': 'badge-info',
    'active': 'badge-success',
    'inactive': 'badge-danger'
  };
  return badges[status] || 'badge-info';
};

export const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

// Validation helpers
export const validateEmail = (value) => {
  if (!value) return 'Email is required';
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) return 'Please enter a valid email address';
  return '';
};

export const validatePhone = (value) => {
  if (!value) return 'Contact phone is required';
  const digitsOnly = value.replace(/\D/g, '');
  if (digitsOnly.length !== 10) return 'Contact number must be exactly 10 digits';
  return '';
};

export const validateName = (value) => {
  if (!value) return 'Name is required';
  if (!/^[a-zA-Z\s]*$/.test(value)) return 'Name must contain only letters';
  if (value.length > 15) return 'Name must not exceed 15 characters';
  return '';
};
