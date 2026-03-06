import axios from 'axios';

const API_BASE = import.meta.env?.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 10000,
});

// Axios request interceptor: attach JWT token to every request
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// AUTH OPERATIONS (Auth Service - port 8081)
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (payload) => api.post('/auth/register', payload),
  verifyOtp: (email, otp) => api.post('/auth/verify-otp', { email, otp }),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (email, otp, newPassword) => api.post('/auth/reset-password', { email, otp, newPassword }),
  changePassword: (email, currentPassword, newPassword) => api.post('/auth/change-password', { email, currentPassword, newPassword }),
  me: () => api.get('/auth/me'),
  getAllUsers: () => api.get('/auth/users'),
  validateForgotPasswordOtp: (email, otp) => api.post('/auth/forgot-password/validate-otp', { email, otp }),
};

// APPLICATION OPERATIONS (Application Service - port 8003 via Gateway)
export const applicationAPI = {
  getAll: () => api.get('/api/applications').then(res => {
    // Spring Page returns { content: [...], totalPages, totalElements, ... }
    // Normalize so .data is always an array
    if (res.data && res.data.content) {
      return { ...res, data: res.data.content };
    }
    return res;
  }),
  getById: (id) => api.get(`/api/applications/${id}`),
  getByCustomer: (customerId) => api.get(`/api/applications/customer/${customerId}`).then(res => {
    if (res.data && res.data.content) {
      return { ...res, data: res.data.content };
    }
    return res;
  }),
  getByStatus: (status) => api.get(`/api/applications/status/${status}`).then(res => {
    if (res.data && res.data.content) {
      return { ...res, data: res.data.content };
    }
    return res;
  }),
  create: (data) => {
    // Map frontend field names to backend field names
    const payload = { ...data };
    if (payload.contactInfo && !payload.phone) {
      payload.phone = payload.contactInfo;
    }
    return api.post('/api/applications', payload);
  },
  update: (id, data) => api.put(`/api/applications/${id}`, data),
  updateStatus: (id, status, notes) => api.patch(`/api/applications/${id}`, {
    status,
    notes,
    updatedAt: new Date().toISOString(),
  }),
};

// UNDERWRITER PROFILE OPERATIONS (Underwriter Service - port 8008)
export const underwriterAPI = {
  getAll: () => api.get('/api/underwriters'),
  getById: (id) => api.get(`/api/underwriters/${id}`),
  update: (id, data) => api.put(`/api/underwriters/${id}`, data),
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// UNDERWRITER PREFERENCES OPERATIONS (Underwriter Service - port 8008)
export const underwriterPreferencesAPI = {
  getAll: () => api.get('/api/underwriter-preferences'),
  getByUnderwriterId: (underwriterId) => api.get(`/api/underwriter-preferences/${underwriterId}`),
  create: (data) => api.post('/api/underwriter-preferences', data),
  update: (id, data) => api.put(`/api/underwriter-preferences/${id}`, data),
};

// UNDERWRITER RULES OPERATIONS (Underwriter Service - port 8008)
export const underwriterRulesAPI = {
  getAll: () => api.get('/api/underwriter-rules'),
  getByUnderwriterId: (underwriterId) => api.get(`/api/underwriter-rules/${underwriterId}`),
  create: (data) => api.post('/api/underwriter-rules', data),
  update: (id, data) => api.put(`/api/underwriter-rules/${id}`, data),
};

// UNDERWRITER DECISION OPERATIONS (Underwriter Service - port 8008)
export const underwritingDecisionAPI = {
  getAll: () => api.get('/api/underwriter/decisions'),
  getById: (id) => api.get(`/api/underwriter/decisions/${id}`),
  getByApplication: (applicationId) => api.get(`/api/underwriter/decisions/application/${applicationId}`),
  getHistory: () => api.get('/api/underwriter/decisions/history'),
  create: (data) => api.post('/api/underwriter/decisions', data),
};

// UNDERWRITER DASHBOARD (Underwriter Service - port 8008)
export const underwriterDashboardAPI = {
  getStats: () => api.get('/api/underwriter/dashboard'),
};

// RISK ASSESSMENT OPERATIONS (Risk Engine Service - port 8004)
export const riskAssessmentAPI = {
  getAll: () => api.get('/api/risk/assessments'),
  getById: (id) => api.get(`/api/risk/assessments/${id}`),
  getByCustomer: (customerId) => api.get(`/api/risk/assessments/customer/${customerId}`),
  getByApplication: (applicationId) => api.get(`/api/risk/assessments/application/${applicationId}`),
  create: (data) => api.post('/api/risk/assessments', data),
  update: (id, data) => api.put(`/api/risk/assessments/${id}`, data),
};

// RISK RULE OPERATIONS (Risk Engine Service - port 8004)
export const riskRuleAPI = {
  getAll: () => api.get('/api/risk/rules'),
  getById: (id) => api.get(`/api/risk/rules/${id}`),
  getByProductType: (type) => api.get(`/api/risk/rules/by-type/${type}`),
  update: (id, data) => api.put(`/api/risk/rules/${id}`, data),
  evaluate: (data) => api.post('/api/risk/rules/evaluate', data),
};

// POLICY OPERATIONS (Policy Service - port 8007 via Gateway)
export const policyAPI = {
  getAll: () => api.get('/api/policies'),
  getById: (id) => api.get(`/api/policies/${id}`),
  getByCustomer: (customerId) => api.get(`/api/policies/customer/${customerId}`),
  getByStatus: (status) => api.get(`/api/policies/status/${status}`),
  create: (data) => {
    // Backend expects exclusions as String, frontend sends as array
    const payload = { ...data };
    if (Array.isArray(payload.exclusions)) {
      payload.exclusions = JSON.stringify(payload.exclusions);
    }
    return api.post('/api/policies', payload);
  },
  update: (id, data) => api.put(`/api/policies/${id}`, data),
  updateStatus: (policyId, newStatus) => api.put(`/api/policies/${policyId}/status`, null, { params: { newStatus } }),
  getRenewalDates: (policyId) => api.get(`/api/policies/${policyId}/renewal-dates`),
};

// PREMIUM PAYMENT OPERATIONS (Payment Service - port 8082 via Gateway)
export const premiumPaymentAPI = {
  getAll: (customerId) => api.get('/premiumPayments', { params: customerId ? { customerId } : undefined }),
  // Backward-compatible alias used in customer UI
  getByCustomer: (customerId) => api.get('/premiumPayments', { params: { customerId } }),
  getById: (id) => api.get(`/premiumPayments/${id}`),
  getByPolicyId: (policyId) => api.get(`/premiumPayments/policy/${policyId}`),
  create: (data) => api.post('/premiumPayments', data),
  // Pay/update a premium payment (backend expects PaymentRequestDTO)
  pay: (id, data) => api.put(`/premiumPayments/${id}`, data),
  // Backward-compatible name used by older code
  update: (id, data) => api.put(`/premiumPayments/${id}`, data),
};

// CUSTOMER OPERATIONS (Customer Service - port 8002 via Gateway)
export const customerAPI = {
  getAll: () => api.get('/api/customers'),
  getById: (id) => api.get(`/api/customers/${id}`),
  getProfile: (id) => api.get(`/api/customers/profile/${id}`),
  create: (data) => api.post('/api/customers', data),
  update: (id, data) => api.put(`/api/customers/${id}`, data),
  updateProfile: (id, data) => api.put(`/api/customers/${id}`, data),
  // Verify password via Auth Service (used by Settings page)
  login: (email, password) => api.post('/auth/login', { email, password }),
};

// PRODUCT OPERATIONS
export const productAPI = {
  getAll: () => api.get('/api/products'),
  getById: (id) => api.get(`/api/products/${id}`),
  create: (data) => api.post('/api/products', data),
  update: (id, data) => api.put(`/api/products/${id}`, data),
  delete: (id) => api.delete(`/api/products/${id}`),
};

// RISK REPORT OPERATIONS (Risk Report Service - port 8006 via Gateway)
export const riskReportAPI = {
  getAll: () => api.get('/api/riskReports'),
  getById: (id) => api.get(`/api/riskReports/${id}`),
  create: (data) => api.post('/api/riskReports', data),
};

// ADMIN OPERATIONS
export const adminAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
};

export default api;

