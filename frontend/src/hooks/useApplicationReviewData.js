import { useEffect, useState } from 'react';
import { applicationAPI, underwriterRulesAPI } from '../utils/api';

export const useApplicationReviewData = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      // Load rules independently
      try {
        const rulesRes = await underwriterRulesAPI.getAll();
        if (rulesRes.data && rulesRes.data.length > 0) {
          setRules(rulesRes.data);
        }
      } catch (err) {
        console.error('Failed to load rules:', err);
      }

      // Load applications independently
      try {
        const response = await applicationAPI.getAll();
        const data = response.data || [];
        setApplications(data);
      } catch (err) {
        console.error('Failed to load applications:', err);
      }

      setLoading(false);
    };
    loadData();
  }, []);

  return {
    applications,
    setApplications,
    loading,
    rules
  };
};
