import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, riskAssessmentAPI } from '../../utils/api';
import { calculateRiskScore, calculatePremium, createRiskAssessment, calculateAge } from '../../utils/riskEngine';
import PersonalDetailsStep from './application-steps/PersonalDetailsStep';
import InsuranceSelectionStep from './application-steps/InsuranceSelectionStep';
import HealthDetailsStep from './application-steps/HealthDetailsStep';
import DocumentUploadStep from './application-steps/DocumentUploadStep';

export default function ApplicationForm() {
  const { user } = useAuth();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [errors, setErrors] = useState({});
  
  const isDobLocked = !!user?.dob;
  const userAge = user?.dob ? calculateAge(user.dob) : null;
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    dob: user?.dob || '',
    age: userAge,
    contactInfo: user?.phone || '',
    email: user?.email || '',
    productType: '',
    coverage: '',
    insuranceType: 'health',
    weight: '',
    height: '',
    bmi: null,
    medicalHistory: '',
    preExistingConditions: '',
    currentMedications: '',
    lifestyleHabits: '',
    location: '',
    occupation: '',
    familyHistory: '',
    tobaccoUse: false,
    sumAssured: '',
    monthlyIncome: '',
    drivingExperience: '',
    driverAge: '',
    licenseType: '',
    vehicleDetails: '',
    vehicleAge: '',
    vehicleCC: '',
    vehicleIDV: '',
    drivingHistory: '',
    previousClaims: '',
    claimFrequency: '',
    vehicleLocation: '',
    documents: []
  });

  // Update formData when user profile changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      name: user?.name || '',
      dob: user?.dob || '',
      contactInfo: user?.phone || '',
      email: user?.email || ''
    }));
  }, [user?.name, user?.dob, user?.phone, user?.email]);

  // Calculate BMI when weight or height changes
  useEffect(() => {
    if (formData.weight && formData.height) {
      const heightInMeters = formData.height / 100;
      const bmi = parseFloat(formData.weight) / (heightInMeters * heightInMeters);
      setFormData(prev => ({
        ...prev,
        bmi: Math.round(bmi * 10) / 10
      }));
    }
  }, [formData.weight, formData.height]);

  const validateStep = (currentStep) => {
    const newErrors = {};

    if (currentStep === 1) {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.dob) newErrors.dob = 'Date of birth is required';
      if (!formData.contactInfo) newErrors.contactInfo = 'Contact number is required';
      if (formData.contactInfo && formData.contactInfo.replace(/\D/g, '').length !== 10) {
        newErrors.contactInfo = 'Contact number must be 10 digits';
      }
    }

    if (currentStep === 2) {
      if (!formData.insuranceType) newErrors.insuranceType = 'Insurance type is required';
      if (!formData.coverage) newErrors.coverage = 'Coverage level is required';
    }

    if (currentStep === 3) {
      if (formData.insuranceType === 'health') {
        if (!formData.weight) newErrors.weight = 'Weight is required';
        if (!formData.height) newErrors.height = 'Height is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep(step)) {
      setStep(step + 1);
    }
  };

  const handlePrev = () => {
    setStep(step - 1);
  };

  const handleSubmit = async () => {
    if (!validateStep(step)) return;

    setLoading(true);
    try {
      // Create application
      const application = await applicationAPI.create({
        ...formData,
        customerId: user.id,
        status: 'pending',
        appliedDate: new Date().toISOString(),
        createdAt: new Date().toISOString()
      });

      // Calculate risk score
      const riskScore = calculateRiskScore(formData);
      const premium = calculatePremium(formData, riskScore);
      const riskAssessment = createRiskAssessment(formData, riskScore);

      // Save risk assessment
      await riskAssessmentAPI.create({
        applicationId: application.data.id,
        ...riskAssessment,
        createdAt: new Date().toISOString()
      });

      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/customer/applications';
      }, 2000);
    } catch (err) {
      console.error('Error submitting application:', err);
      setErrors({ submit: 'Failed to submit application. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = ['Personal Details', 'Insurance Selection', 'Health Information', 'Documents'];

  if (success) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-lg border border-gray-200 text-center py-12">
          <div className="text-5xl mb-4">✓</div>
          <h2 className="text-2xl font-bold text-green-600 mb-2">Application Submitted!</h2>
          <p className="text-gray-600">Your application has been successfully submitted for review.</p>
          <p className="text-sm text-gray-500 mt-4">Our underwriting team will review your application within 3-5 business days.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold">Insurance Application</h1>

      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm font-medium text-gray-600">
          {stepTitles.map((title, idx) => (
            <span key={idx} className={idx + 1 <= step ? 'text-blue-600' : ''}>
              Step {idx + 1}
            </span>
          ))}
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div
            className="bg-blue-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Error Message */}
      {errors.submit && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
          <p className="text-red-800 font-medium">{errors.submit}</p>
        </div>
      )}

      {/* Form Steps */}
      <div className="bg-white p-8 rounded-lg border border-gray-200 space-y-6">
        {step === 1 && <PersonalDetailsStep formData={formData} setFormData={setFormData} errors={errors} isDobLocked={isDobLocked} userAge={userAge} />}
        {step === 2 && <InsuranceSelectionStep formData={formData} setFormData={setFormData} errors={errors} />}
        {step === 3 && <HealthDetailsStep formData={formData} setFormData={setFormData} errors={errors} />}
        {step === 4 && <DocumentUploadStep formData={formData} setFormData={setFormData} errors={errors} />}

        {/* Navigation Buttons */}
        <div className="flex gap-4 pt-6 border-t">
          <button
            onClick={handlePrev}
            disabled={step === 1 || loading}
            className="px-6 py-2 border border-gray-300 rounded-lg font-semibold text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            Previous
          </button>
          {step < 4 ? (
            <button
              onClick={handleNext}
              disabled={loading}
              className="ml-auto px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold disabled:opacity-50"
            >
              Next
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={loading || formData.documents.length === 0}
              className="ml-auto px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold disabled:opacity-50"
            >
              {loading ? 'Submitting...' : 'Submit Application'}
            </button>
          )}
        </div>
      </div>

      {/* Form Status */}
      <p className="text-center text-sm text-gray-600">
        Step {step} of 4 - {stepTitles[step - 1]}
      </p>
    </div>
  );
}
