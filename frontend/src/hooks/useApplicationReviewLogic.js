import { useState } from 'react';
import { applicationAPI, policyAPI, premiumPaymentAPI, underwritingDecisionAPI } from '../utils/api';
import { generatePolicy, createPremiumPayment, createUnderwritingDecision } from '../utils/riskEngine';

export const useApplicationReviewLogic = (setApplications) => {
  const [reviewingId, setReviewingId] = useState(null);
  const [savingId, setSavingId] = useState(null);
  const [premiumAdjustments, setPremiumAdjustments] = useState({});
  const [rejectionReasons, setRejectionReasons] = useState({});

  const handleApprove = async (app) => {
    setSavingId(app.id);
    try {
      const decision = createUnderwritingDecision({ 
        id: `RA-${app.id}`, 
        result: 'APPROVED',
        riskScore: app.riskScore,
        reason: 'Application approved by underwriter',
        exclusions: []
      }, app.customerId);

      await underwritingDecisionAPI.create({
        ...decision,
        applicationId: app.id,
        riskScore: app.riskScore,
      });

      const finalPremium = premiumAdjustments[app.id] || app.premium || 1500;

      // basePremium should be the final approved premium (before tax)
      // NOT a hardcoded value - this was causing confusion with payment amounts
      const premiumBreakdown = {
        basePremium: finalPremium,
        riskFactor: app.riskScore > 70 ? 1.5 : app.riskScore > 40 ? 1.0 : 0.8,
        coverageMultiplier: 1.0,
        finalPremium: finalPremium
      };

      const policy = generatePolicy(app, {
        riskScore: app.riskScore,
        coverageLimits: { maxCoverage: 500000 },
        exclusions: []
      }, premiumBreakdown);

      await policyAPI.create(policy);

      const payment = createPremiumPayment(policy);
      await premiumPaymentAPI.create(payment);

      await applicationAPI.updateStatus(app.id, 'approved');
      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, status: 'approved' } : a));
      setReviewingId(null);
      setPremiumAdjustments(prev => {
        const updated = { ...prev };
        delete updated[app.id];
        return updated;
      });
      alert('✓ Application approved! Policy generated with confirmed premium.');
    } catch (err) {
      console.error('Error approving application:', err);
      alert('Error approving application');
    } finally {
      setSavingId(null);
    }
  };

  const handleReject = async (app) => {
    const rejectionReason = rejectionReasons[app.id];
    if (!rejectionReason || rejectionReason.trim() === '') {
      alert('Please provide a rejection reason');
      return;
    }

    setSavingId(app.id);
    try {
      const decision = createUnderwritingDecision({ 
        id: `RA-${app.id}`, 
        result: 'DECLINED',
        riskScore: app.riskScore,
        reason: rejectionReason,
        exclusions: []
      }, app.customerId);

      await underwritingDecisionAPI.create({
        ...decision,
        applicationId: app.id,
        riskScore: app.riskScore,
      });

      // Pass rejection reason as notes to update the application
      await applicationAPI.updateStatus(app.id, 'rejected', rejectionReason);
      setApplications(prev => prev.map(a => a.id === app.id ? { ...a, status: 'rejected', rejectionReason } : a));
      setReviewingId(null);
      setRejectionReasons(prev => {
        const updated = { ...prev };
        delete updated[app.id];
        return updated;
      });
      alert('Application rejected!');
    } catch (err) {
      console.error('Error rejecting application:', err);
      alert('Error rejecting application');
    } finally {
      setSavingId(null);
    }
  };

  return {
    reviewingId,
    setReviewingId,
    savingId,
    premiumAdjustments,
    setPremiumAdjustments,
    rejectionReasons,
    setRejectionReasons,
    handleApprove,
    handleReject
  };
};
