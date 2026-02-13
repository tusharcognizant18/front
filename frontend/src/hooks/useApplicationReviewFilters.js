import { useMemo } from 'react';

export const useApplicationReviewFilters = (applications, filter, insuranceTypeFilter) => {
  const filtered = useMemo(() => {
    return applications.filter(app => {
      if (filter === 'all') {
        // Include all applications
      } else if (filter === 'highRisk') {
        if (app.riskScore <= 70) return false;
      } else {
        if (app.status !== filter) return false;
      }
      
      if (insuranceTypeFilter !== 'all') {
        if ((app.insuranceType || app.productType) !== insuranceTypeFilter) return false;
      }
      
      return true;
    });
  }, [applications, filter, insuranceTypeFilter]);

  const getStatusCount = (status) => {
    if (status === 'all') {
      return applications.filter(a => 
        insuranceTypeFilter === 'all' || (a.insuranceType || a.productType) === insuranceTypeFilter
      ).length;
    }
    if (status === 'highRisk') {
      return applications.filter(a => 
        a.riskScore > 70 && (insuranceTypeFilter === 'all' || (a.insuranceType || a.productType) === insuranceTypeFilter)
      ).length;
    }
    return applications.filter(a => 
      a.status === status && (insuranceTypeFilter === 'all' || (a.insuranceType || a.productType) === insuranceTypeFilter)
    ).length;
  };

  const getInsuranceTypeCount = (type) => {
    if (type === 'all') {
      return applications.filter(a => 
        filter === 'all' || filter === 'highRisk' ? a.riskScore > 70 : a.status === filter
      ).length;
    }
    let typeApps = applications.filter(a => (a.insuranceType || a.productType) === type);
    if (filter === 'all') return typeApps.length;
    if (filter === 'highRisk') return typeApps.filter(a => a.riskScore > 70).length;
    return typeApps.filter(a => a.status === filter).length;
  };

  return {
    filtered,
    getStatusCount,
    getInsuranceTypeCount
  };
};
