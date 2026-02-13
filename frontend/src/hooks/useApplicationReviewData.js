import { useEffect, useState } from 'react';
import { applicationAPI, underwriterPreferencesAPI, underwriterRulesAPI } from '../utils/api';

export const useApplicationReviewData = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [preferences, setPreferences] = useState({ autoApproveThreshold: 30 });
  const [rules, setRules] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        // Load preferences
        const prefRes = await underwriterPreferencesAPI.getAll();
        if (prefRes.data && prefRes.data.length > 0) {
          setPreferences(prefRes.data[0]);
        }

        // Load rules
        const rulesRes = await underwriterRulesAPI.getAll();
        if (rulesRes.data && rulesRes.data.length > 0 && rulesRes.data[0].rules) {
          setRules(rulesRes.data[0].rules);
        }

        // Load applications
        const response = await applicationAPI.getAll();
        const data = response.data || [];
        setApplications(data);
      } catch (err) {
        console.error('Failed to load data:', err);
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, []);

  return {
    applications,
    setApplications,
    loading,
    preferences,
    rules
  };
};
