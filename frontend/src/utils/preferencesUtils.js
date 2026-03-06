/**
 * Underwriter Preferences Utility Functions
 * Implements Risk Assessment Level, Decision Templates, and Case Assignment logic
 */

// ============================================================
// RISK ASSESSMENT LEVEL
// Controls how detailed the risk components are displayed
// ============================================================

export const RISK_ASSESSMENT_LEVELS = {
  basic: {
    label: 'Basic Assessment',
    showComponents: ['riskScore'],
    showDetails: false,
    showRecommendations: false,
    description: 'Shows only the overall risk score'
  },
  standard: {
    label: 'Standard Assessment',
    showComponents: ['riskScore', 'ageRisk', 'healthRisk'],
    showDetails: true,
    showRecommendations: false,
    description: 'Shows risk score and main risk factors'
  },
  comprehensive: {
    label: 'Comprehensive Assessment',
    showComponents: ['riskScore', 'ageRisk', 'healthRisk', 'lifestyleRisk', 'claimHistoryRisk'],
    showDetails: true,
    showRecommendations: true,
    description: 'Shows all risk components with details'
  },
  expert: {
    label: 'Expert Review',
    showComponents: ['riskScore', 'ageRisk', 'healthRisk', 'lifestyleRisk', 'claimHistoryRisk', 'vehicleRisk', 'drivingHistoryRisk'],
    showDetails: true,
    showRecommendations: true,
    showRawData: true,
    description: 'Full detailed analysis with all data points'
  }
};

export const getAssessmentConfig = (level) => {
  return RISK_ASSESSMENT_LEVELS[level] || RISK_ASSESSMENT_LEVELS.comprehensive;
};

export const shouldShowComponent = (level, componentName) => {
  const config = getAssessmentConfig(level);
  return config.showComponents.includes(componentName);
};

// ============================================================
// DECISION TEMPLATES
// Controls the format of decision messages
// ============================================================

export const DECISION_TEMPLATES = {
  standard: {
    label: 'Standard Template',
    approved: (app, rule) => `Application approved. Risk Score: ${app.riskScore}. ${rule?.label || 'Standard terms apply.'}`,
    review: (app, rule) => `Application requires review. Risk Score: ${app.riskScore}. ${rule?.label || 'Manual assessment needed.'}`,
    declined: (app, rule) => `Application declined. Risk Score: ${app.riskScore}. ${rule?.label || 'Does not meet criteria.'}`,
  },
  detailed: {
    label: 'Detailed Template',
    approved: (app, rule) =>
      `✅ APPROVED\n\n` +
      `Customer: ${app.name || 'N/A'}\n` +
      `Product: ${app.productType || app.insuranceType || 'N/A'}\n` +
      `Risk Score: ${app.riskScore}/100\n` +
      `Category: ${rule?.label || 'Standard'}\n` +
      `Premium Factor: ${rule?.premium || '1.0'}\n\n` +
      `Decision: Application meets all underwriting criteria.`,
    review: (app, rule) =>
      `⚠️ REVIEW REQUIRED\n\n` +
      `Customer: ${app.name || 'N/A'}\n` +
      `Product: ${app.productType || app.insuranceType || 'N/A'}\n` +
      `Risk Score: ${app.riskScore}/100\n` +
      `Category: ${rule?.label || 'Medium Risk'}\n\n` +
      `Reason: Manual review required due to elevated risk factors.\n` +
      `Action: Senior underwriter approval needed.`,
    declined: (app, rule) =>
      `❌ DECLINED\n\n` +
      `Customer: ${app.name || 'N/A'}\n` +
      `Product: ${app.productType || app.insuranceType || 'N/A'}\n` +
      `Risk Score: ${app.riskScore}/100\n` +
      `Category: ${rule?.label || 'High Risk'}\n\n` +
      `Reason: Application does not meet minimum underwriting standards.\n` +
      `Risk factors exceed acceptable thresholds.`,
  },
  brief: {
    label: 'Brief Template',
    approved: (app) => `Approved - Score: ${app.riskScore}`,
    review: (app) => `Review needed - Score: ${app.riskScore}`,
    declined: (app) => `Declined - Score: ${app.riskScore}`,
  },
  custom: {
    label: 'Custom Template',
    approved: (app, rule) => rule?.label || 'Application approved.',
    review: (app, rule) => rule?.label || 'Review required.',
    declined: (app, rule) => rule?.label || 'Application declined.',
  }
};

export const getDecisionMessage = (templateType, decision, app, rule) => {
  const template = DECISION_TEMPLATES[templateType] || DECISION_TEMPLATES.standard;

  switch (decision?.toUpperCase()) {
    case 'APPROVED':
      return template.approved(app, rule);
    case 'REVIEW_REQUIRED':
    case 'REVIEW':
      return template.review(app, rule);
    case 'DECLINED':
      return template.declined(app, rule);
    default:
      return template.review(app, rule);
  }
};

// ============================================================
// CASE ASSIGNMENT METHOD
// Controls how applications are assigned to underwriters
// ============================================================

export const CASE_ASSIGNMENT_METHODS = {
  'round-robin': {
    label: 'Round-Robin',
    description: 'Assigns cases evenly to all underwriters in rotation',
    assign: (applications, underwriters) => {
      if (!underwriters || underwriters.length === 0) return applications;
      return applications.map((app, index) => ({
        ...app,
        assignedTo: underwriters[index % underwriters.length]
      }));
    }
  },
  'skill-based': {
    label: 'Skill-Based',
    description: 'Assigns based on underwriter expertise in product type',
    assign: (applications, underwriters, skillMap = {}) => {
      return applications.map(app => {
        const productType = app.productType || app.insuranceType || 'general';
        const expert = underwriters.find(u => skillMap[u.id]?.includes(productType));
        return {
          ...app,
          assignedTo: expert || underwriters[0]
        };
      });
    }
  },
  'workload-balanced': {
    label: 'Workload Balanced',
    description: 'Assigns to underwriter with least pending cases',
    assign: (applications, underwriters, currentWorkload = {}) => {
      const workload = { ...currentWorkload };
      return applications.map(app => {
        // Find underwriter with minimum workload
        const minWorkloadUnderwriter = underwriters.reduce((min, u) =>
          (workload[u.id] || 0) < (workload[min.id] || 0) ? u : min
        , underwriters[0]);

        // Increment workload
        workload[minWorkloadUnderwriter.id] = (workload[minWorkloadUnderwriter.id] || 0) + 1;

        return {
          ...app,
          assignedTo: minWorkloadUnderwriter
        };
      });
    }
  }
};

export const getAssignmentMethod = (method) => {
  return CASE_ASSIGNMENT_METHODS[method] || CASE_ASSIGNMENT_METHODS['round-robin'];
};

export const assignCases = (method, applications, underwriters, extraData = {}) => {
  const assignmentMethod = getAssignmentMethod(method);
  return assignmentMethod.assign(applications, underwriters, extraData);
};

// ============================================================
// HELPER: Get risk level label based on assessment level
// ============================================================

export const getRiskLevelLabel = (riskScore, assessmentLevel) => {
  const config = getAssessmentConfig(assessmentLevel);

  if (config.showDetails) {
    if (riskScore <= 35) return { label: 'Low Risk', color: 'green', icon: '✓' };
    if (riskScore <= 60) return { label: 'Medium Risk', color: 'yellow', icon: '⚠' };
    return { label: 'High Risk', color: 'red', icon: '✕' };
  }

  // Basic level - just show score category
  if (riskScore <= 35) return { label: 'Low', color: 'green' };
  if (riskScore <= 60) return { label: 'Medium', color: 'yellow' };
  return { label: 'High', color: 'red' };
};

