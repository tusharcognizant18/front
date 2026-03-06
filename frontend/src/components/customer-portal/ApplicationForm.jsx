import React, { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, riskAssessmentAPI, customerAPI } from '../../utils/api';
import { calculateRiskScore, createRiskAssessment, calculateAge } from '../../utils/riskEngine';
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
  const [isOccupationLocked, setIsOccupationLocked] = useState(false);
  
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

  // Lock occupation after the first saved occupation (from profile or any prior application)
  useEffect(() => {
    const loadSavedOccupation = async () => {
      if (!user?.id) return;

      try {
        let savedOccupation = '';

        try {
          const profileRes = await customerAPI.getProfile(user.id);
          savedOccupation = (profileRes?.data?.occupation || '').trim();
        } catch (profileErr) {
          console.warn('Failed to load customer profile for occupation lock:', profileErr);
        }

        if (!savedOccupation) {
          try {
            const appsRes = await applicationAPI.getByCustomer(user.id);
            const apps = appsRes?.data || [];
            const firstOccApp = apps.find(a => typeof a?.occupation === 'string' && a.occupation.trim());
            savedOccupation = (firstOccApp?.occupation || '').trim();
          } catch (appsErr) {
            console.warn('Failed to load applications for occupation lock:', appsErr);
          }
        }

        if (savedOccupation) {
          setIsOccupationLocked(true);
          setFormData(prev => ({
            ...prev,
            occupation: (prev.occupation || '').trim() ? prev.occupation : savedOccupation,
          }));
        } else {
          setIsOccupationLocked(false);
        }
      } catch (err) {
        console.warn('Occupation lock check failed:', err);
        setIsOccupationLocked(false);
      }
    };

    loadSavedOccupation();
  }, [user?.id]);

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
        premium: null, // Premium will be calculated by backend when underwriter approves
        appliedDate: new Date().toISOString().split('T')[0],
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
      const applicationResponse = await applicationAPI.create(applicationData);
      const applicationId = applicationResponse.data?.id || applicationResponse.id;
      
      if (!applicationId) {
        throw new Error('Failed to create application - no ID returned');
      }
      
      console.log('Application created with ID:', applicationId);

      // Create risk assessment with the correct application ID
      // createRiskAssessment expects (applicationData, customerData) where customerData has .id
      const riskAssessment = createRiskAssessment(
        { ...formData, id: applicationId, age, productType: formData.insuranceType },
        customerData   // customerData already has { id: user.id, ... }
      );
      await riskAssessmentAPI.create({
        applicationId: applicationId,
        customerId: user.id,
        assessmentType: formData.insuranceType || 'GENERAL',
        applicationData: {
          ...formData,
          id: applicationId,
          applicationId: applicationId,
          customerId: user.id,
          age: age,
          insuranceType: formData.insuranceType,
          productType: formData.insuranceType,
        }
      });

      // Update customer profile with occupation from application
      if (formData.occupation) {
        try {
          await customerAPI.updateProfile(user.id, {
            occupation: formData.occupation,
            dob: formData.dob,
            phone: formData.contactInfo
          });
        } catch (profileErr) {
          console.warn('Failed to update customer profile:', profileErr);
          // Don't fail the application if profile update fails
        }
      }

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
      <div className="px-3 sm:px-4 lg:px-6 pb-8">
        <div className="max-w-2xl mx-auto bg-white p-6 sm:p-8 rounded-xl border border-slate-200 text-center shadow-sm animate-fadeIn">
          <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center bg-emerald-100 rounded-full">
            <svg className="w-8 h-8 text-emerald-600" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-emerald-600 mb-2">Application Submitted Successfully!</h2>
          <p className="text-slate-700 mb-4">Your application has been submitted for review and saved to our database.</p>
          <p className="text-sm text-slate-600">Our underwriting team will review your application within 3-5 business days.</p>
          <div className="mt-6 inline-block">
            <div className="animate-spin h-4 w-4 border-2 border-slate-300 border-t-emerald-600 rounded-full"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="px-3 sm:px-4 lg:px-6 pb-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">Insurance Application</h1>
        <p className="text-slate-600 text-sm mt-2">Complete all steps to submit your application</p>
      </div>

      {/* Progress Steps */}
      <div className="space-y-3">
        <div className="flex justify-between gap-2">
          {stepTitles.map((title, idx) => (
            <div key={idx} className="flex-1 text-center">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm transition-all duration-200 mx-auto mb-2 ${
                idx + 1 < step ? 'bg-emerald-100 text-emerald-700' :
                idx + 1 === step ? 'bg-indigo-600 text-white ring-2 ring-indigo-600/20 ring-offset-2' :
                'bg-slate-100 text-slate-500'
              }`}>
                {idx + 1 < step ? '✓' : idx + 1}
              </div>
              <p className={`text-xs font-semibold ${
                idx + 1 <= step ? 'text-slate-900' : 'text-slate-500'
              } truncate`}>{title}</p>
            </div>
          ))}
        </div>
        <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
          <div
            className="bg-gradient-to-r from-indigo-600 to-indigo-700 h-2 rounded-full transition-all duration-300"
            style={{ width: `${(step / 4) * 100}%` }}
          />
        </div>
      </div>

      {/* Error Message */}
      {errors.submit && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg animate-slideInRight">
          <p className="text-red-700 font-semibold text-sm">{errors.submit}</p>
        </div>
      )}

      {/* Form Container */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
          <h2 className="text-lg font-bold text-slate-900">{stepTitles[step - 1]}</h2>
          <p className="text-sm text-slate-600 mt-1">Step {step} of 4</p>
        </div>

        <div className="p-5 sm:p-6">
          {step === 1 && (
            <PersonalDetailsStep 
              formData={formData}
              setFormData={setFormData}
              errors={errors}
              isDobLocked={!!user?.dob}
              userAge={userAge}
              isOccupationLocked={isOccupationLocked}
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
              isOccupationLocked={isOccupationLocked}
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
          <div className="flex gap-3 pt-6 border-t border-slate-200 mt-6">
            <button
              onClick={handlePrev}
              disabled={step === 1 || loading}
              className="px-6 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
            >
              Previous
            </button>
            {step < 4 ? (
              <button
                onClick={handleNext}
                disabled={loading || !isCurrentStepValid()}
                className="ml-auto px-6 py-2.5 rounded-lg bg-gradient-to-r from-indigo-600 to-indigo-700 text-white font-semibold text-sm hover:shadow-lg hover:shadow-indigo-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading || formData.documents.length === 0}
                className="ml-auto px-6 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold text-sm hover:shadow-lg hover:shadow-emerald-600/30 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200 active:scale-95"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="inline-block w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                    Submitting...
                  </span>
                ) : (
                  'Submit Application'
                )}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
