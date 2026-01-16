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
  
  const [formData, setFormData] = useState({
    name: user?.name || '',
    dob: user?.dob || '',
    contactInfo: user?.phone || '',
    email: user?.email || '',
    productType: '',
    coverage: 'basic',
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
      if (!formData.email) newErrors.email = 'Email is required';
    }

    if (currentStep === 2) {
      if (!formData.insuranceType) newErrors.insuranceType = 'Insurance type is required';
      if (!formData.coverage) newErrors.coverage = 'Coverage level is required';
      if (!formData.sumAssured) newErrors.sumAssured = 'Sum assured is required';
      if (formData.insuranceType === 'motor' && !formData.vehicleDetails) newErrors.vehicleDetails = 'Vehicle details are required';
    }

    if (currentStep === 3) {
      if (formData.insuranceType === 'health') {
        if (!formData.weight) newErrors.weight = 'Weight is required';
        if (!formData.height) newErrors.height = 'Height is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
        if (!formData.preExistingConditions) newErrors.preExistingConditions = 'Pre-existing conditions info is required';
        if (!formData.currentMedications) newErrors.currentMedications = 'Current medications info is required';
      } else if (formData.insuranceType === 'life') {
        if (!formData.monthlyIncome) newErrors.monthlyIncome = 'Monthly income is required';
        if (!formData.occupation) newErrors.occupation = 'Occupation is required';
        if (formData.tobaccoUse === '') newErrors.tobaccoUse = 'Tobacco use status is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
        if (!formData.preExistingConditions) newErrors.preExistingConditions = 'Pre-existing conditions info is required';
      } else if (formData.insuranceType === 'motor') {
        if (!formData.driverAge) newErrors.driverAge = 'Driver age is required';
        if (!formData.drivingExperience) newErrors.drivingExperience = 'Driving experience is required';
        if (!formData.licenseType) newErrors.licenseType = 'License type is required';
        if (!formData.vehicleAge) newErrors.vehicleAge = 'Vehicle age is required';
        if (!formData.vehicleCC) newErrors.vehicleCC = 'Engine capacity is required';
        if (formData.claimFrequency === '') newErrors.claimFrequency = 'Previous claims count is required';
        if (!formData.vehicleLocation) newErrors.vehicleLocation = 'Vehicle location is required';
        if (!formData.vehicleDetails) newErrors.vehicleDetails = 'Vehicle details are required';
        if (!formData.drivingHistory) newErrors.drivingHistory = 'Driving history is required';
      }
    }

    if (currentStep === 4) {
      if (formData.documents.length === 0) {
        newErrors.documents = 'At least one document is required';
      }
    }

    if (currentStep === step) {
      setErrors(newErrors);
    }
    
    return Object.keys(newErrors).length === 0;
  };

  // Check if current step is valid without updating state
  const isCurrentStepValid = () => {
    const newErrors = {};

    if (step === 1) {
      if (!formData.name) newErrors.name = 'Name is required';
      if (!formData.dob) newErrors.dob = 'Date of birth is required';
      if (!formData.contactInfo) newErrors.contactInfo = 'Contact number is required';
      if (formData.contactInfo && formData.contactInfo.replace(/\D/g, '').length !== 10) {
        newErrors.contactInfo = 'Contact number must be 10 digits';
      }
      if (!formData.email) newErrors.email = 'Email is required';
    }

    if (step === 2) {
      if (!formData.insuranceType) newErrors.insuranceType = 'Insurance type is required';
      if (!formData.coverage) newErrors.coverage = 'Coverage level is required';
      if (!formData.sumAssured) newErrors.sumAssured = 'Sum assured is required';
      if (formData.insuranceType === 'motor' && !formData.vehicleDetails) newErrors.vehicleDetails = 'Vehicle details are required';
    }

    if (step === 3) {
      if (formData.insuranceType === 'health') {
        if (!formData.weight) newErrors.weight = 'Weight is required';
        if (!formData.height) newErrors.height = 'Height is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
        if (!formData.preExistingConditions) newErrors.preExistingConditions = 'Pre-existing conditions info is required';
        if (!formData.currentMedications) newErrors.currentMedications = 'Current medications info is required';
      } else if (formData.insuranceType === 'life') {
        if (!formData.monthlyIncome) newErrors.monthlyIncome = 'Monthly income is required';
        if (!formData.occupation) newErrors.occupation = 'Occupation is required';
        if (formData.tobaccoUse === '') newErrors.tobaccoUse = 'Tobacco use status is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
        if (!formData.preExistingConditions) newErrors.preExistingConditions = 'Pre-existing conditions info is required';
      } else if (formData.insuranceType === 'motor') {
        if (!formData.driverAge) newErrors.driverAge = 'Driver age is required';
        if (!formData.drivingExperience) newErrors.drivingExperience = 'Driving experience is required';
        if (!formData.licenseType) newErrors.licenseType = 'License type is required';
        if (!formData.vehicleAge) newErrors.vehicleAge = 'Vehicle age is required';
        if (!formData.vehicleCC) newErrors.vehicleCC = 'Engine capacity is required';
        if (formData.claimFrequency === '') newErrors.claimFrequency = 'Previous claims count is required';
        if (!formData.vehicleLocation) newErrors.vehicleLocation = 'Vehicle location is required';
        if (!formData.vehicleDetails) newErrors.vehicleDetails = 'Vehicle details are required';
        if (!formData.drivingHistory) newErrors.drivingHistory = 'Driving history is required';
      }
    }

    if (step === 4) {
      if (formData.documents.length === 0) {
        newErrors.documents = 'At least one document is required';
      }
    }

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
    // Validate all steps before submitting
    for (let i = 1; i <= 4; i++) {
      if (!validateStep(i)) {
        setErrors(prev => ({ ...prev, submit: `Please complete step ${i} correctly` }));
        return;
      }
    }

    setLoading(true);
    try {
      // Calculate age from DOB
      const age = calculateAge(formData.dob);
      
      // Prepare customer data for risk calculation
      const customerData = {
        id: user.id,
        dob: formData.dob,
        email: formData.email,
        name: formData.name
      };

      // Calculate risk score - calculateRiskScore expects (applicationData, customerData)
      const riskScoreResult = calculateRiskScore({ ...formData, productType: formData.insuranceType }, customerData);
      const riskScore = riskScoreResult.score || riskScoreResult;
      
      // Calculate premium - it returns an object with finalPremium
      const premiumResult = calculatePremium(5000, riskScore, formData.coverage); // Base premium of 5000
      const premium = premiumResult.finalPremium || premiumResult;

      // Filter application data based on insurance type - ONLY SAVE RELEVANT FIELDS
      let filteredData = {
        // Common fields for all insurance types
        name: formData.name,
        dob: formData.dob,
        age: age,
        contactInfo: formData.contactInfo,
        email: formData.email,
        insuranceType: formData.insuranceType,
        productType: formData.insuranceType, // Add productType for display in underwriter dashboard
        coverage: formData.coverage,
        sumAssured: formData.sumAssured,
        customerId: user.id,
        status: 'pending',
        riskScore: riskScore,
        premium: premium,
        appliedDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Add insurance-type-specific fields ONLY
      if (formData.insuranceType === 'health') {
        filteredData = {
          ...filteredData,
          weight: formData.weight,
          height: formData.height,
          bmi: formData.bmi,
          medicalHistory: formData.medicalHistory,
          preExistingConditions: formData.preExistingConditions,
          currentMedications: formData.currentMedications,
          lifestyleHabits: formData.lifestyleHabits,
          tobaccoUse: formData.tobaccoUse,
          documents: formData.documents
        };
      } else if (formData.insuranceType === 'life') {
        filteredData = {
          ...filteredData,
          monthlyIncome: formData.monthlyIncome,
          occupation: formData.occupation,
          familyHistory: formData.familyHistory,
          tobaccoUse: formData.tobaccoUse,
          medicalHistory: formData.medicalHistory,
          preExistingConditions: formData.preExistingConditions,
          documents: formData.documents
        };
      } else if (formData.insuranceType === 'motor') {
        filteredData = {
          ...filteredData,
          driverAge: formData.driverAge,
          drivingExperience: formData.drivingExperience,
          licenseType: formData.licenseType,
          vehicleAge: formData.vehicleAge,
          vehicleCC: formData.vehicleCC,
          vehicleIDV: formData.vehicleIDV,
          vehicleLocation: formData.vehicleLocation,
          claimFrequency: formData.claimFrequency,
          vehicleDetails: formData.vehicleDetails,
          drivingHistory: formData.drivingHistory,
          documents: formData.documents
        };
      }

      const applicationData = {
        ...filteredData,
        riskComponents: riskScoreResult.components || {}
      };

      console.log('Submitting application:', applicationData);

      // Create application in database
      const application = await applicationAPI.create(applicationData);
      
      console.log('Application created:', application);

      // Create risk assessment
      const riskAssessment = createRiskAssessment({ ...formData, age, productType: formData.insuranceType }, riskScore);
      await riskAssessmentAPI.create({
        applicationId: application.data.id || application.data.id,
        ...riskAssessment,
        createdAt: new Date().toISOString()
      });

      setSuccess(true);
      setTimeout(() => {
        window.location.href = '/customer/dashboard';
      }, 2000);
    } catch (err) {
      console.error('Error submitting application:', err);
      setErrors({ submit: err.response?.data?.message || 'Failed to submit application. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const stepTitles = ['Personal Details', 'Insurance Selection', 'Health Information', 'Documents'];

  // Calculate age from DOB
  const userAge = formData.dob ? calculateAge(formData.dob) : null;

  if (success) {
    return (
      <div className="max-w-3xl mx-auto">
        <div className="bg-white p-8 rounded-lg border border-gray-200 text-center py-12">
          <div className="w-16 h-16 mx-auto mb-4 flex items-center justify-center bg-green-100 rounded-full">
            <span className="text-3xl text-green-600 font-bold">✓</span>
          </div>
          <h2 className="text-2xl font-bold text-green-600 mb-2">Application Submitted Successfully!</h2>
          <p className="text-gray-600 mb-2">Your application has been submitted for review and saved to our database.</p>
          <p className="text-sm text-gray-500">Our underwriting team will review your application within 3-5 business days.</p>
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
        {step === 1 && (
          <PersonalDetailsStep 
            formData={formData}
            setFormData={setFormData}
            errors={errors}
            isDobLocked={!!user?.dob}
            userAge={userAge}
          />
        )}
        
        {step === 2 && (
          <InsuranceSelectionStep
            formData={formData}
            setFormData={setFormData}
            errors={errors}
          />
        )}

        {step === 3 && (
          <HealthDetailsStep
            formData={formData}
            setFormData={setFormData}
            errors={errors}
          />
        )}

        {step === 4 && (
          <DocumentUploadStep
            formData={formData}
            setFormData={setFormData}
            errors={errors}
          />
        )}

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
              disabled={loading || !isCurrentStepValid()}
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
