import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, riskAssessmentAPI } from '../../utils/api';
import { calculateRiskScore, calculatePremium, createRiskAssessment, calculateAge } from '../../utils/riskEngine';

// Coverage details configuration
const COVERAGE_DETAILS = {
  health: {
    basic: {
      name: 'Basic Health Coverage',
      features: ['Hospital admission cover', 'Basic medical tests', 'Emergency care', 'Max limit: 2,00,000'],
      premium: 'Starting from 1,500/month'
    },
    standard: {
      name: 'Standard Health Coverage',
      features: ['Hospital + Cashless facilities', 'Preventive care', 'Maternity coverage', 'Max limit: 5,00,000'],
      premium: 'Starting from 3,500/month'
    },
    premium: {
      name: 'Premium Health Coverage',
      features: ['Full hospital care', 'International treatment', 'Pre & post hospitalization', 'Max limit: 10,00,000'],
      premium: 'Starting from 7,500/month'
    }
  },
  life: {
    basic: {
      name: 'Basic Life Cover',
      features: ['Death benefit coverage', 'Accidental death benefit', 'Term: 10 years', 'Min coverage: 5,00,000'],
      premium: 'Starting from 1,200/month'
    },
    standard: {
      name: 'Standard Life Cover',
      features: ['Death + Disability cover', 'Critical illness benefit', 'Term: 20 years', 'Min coverage: 15,00,000'],
      premium: 'Starting from 3,000/month'
    },
    premium: {
      name: 'Premium Life Cover',
      features: ['Comprehensive life protection', 'Bonus accumulation', 'Flexible term options', 'Min coverage: 25,00,000'],
      premium: 'Starting from 6,500/month'
    }
  },
  motor: {
    basic: {
      name: 'Third Party Liability',
      features: ['Legal liability cover', 'No own damage cover', 'Mandatory by law', 'Max claim: As per regulations'],
      premium: 'Starting from 800/month'
    },
    standard: {
      name: 'Comprehensive Coverage',
      features: ['Third party + Own damage', 'Theft protection', 'Natural calamities', 'Deductible: 500-1000'],
      premium: 'Starting from 2,500/month'
    },
    premium: {
      name: 'Full Coverage Plus',
      features: ['Comprehensive + Personal accident', 'Zero deductible add-on', 'Emergency roadside assistance', 'Deductible: 0-250'],
      premium: 'Starting from 5,000/month'
    }
  }
};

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
    }

    if (currentStep === 3) {
      if (formData.insuranceType === 'health') {
        if (!formData.weight) newErrors.weight = 'Weight is required';
        if (!formData.height) newErrors.height = 'Height is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
        if (!formData.preExistingConditions) newErrors.preExistingConditions = 'Pre-existing conditions info is required';
      } else if (formData.insuranceType === 'life') {
        if (!formData.monthlyIncome) newErrors.monthlyIncome = 'Monthly income is required';
        if (!formData.medicalHistory) newErrors.medicalHistory = 'Medical history is required';
      } else if (formData.insuranceType === 'motor') {
        if (!formData.drivingExperience) newErrors.drivingExperience = 'Driving experience is required';
        if (!formData.vehicleAge) newErrors.vehicleAge = 'Vehicle age is required';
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

  const fileInputRef = useRef(null);

  const handleDocumentUpload = (e) => {
    const files = Array.from(e.target.files || []);
    const allowedFormats = ['pdf', 'doc', 'docx', 'jpg', 'jpeg', 'png'];
    
    files.forEach(file => {
      const fileExtension = file.name.split('.').pop().toLowerCase();
      
      if (!allowedFormats.includes(fileExtension)) {
        alert(`File format .${fileExtension} not supported.`);
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        alert('File size exceeds 5MB limit');
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const newDoc = {
          name: file.name,
          size: file.size,
          type: file.type,
          content: event.target.result
        };
        setFormData(prev => ({
          ...prev,
          documents: [...prev.documents, newDoc]
        }));
      };
      reader.readAsDataURL(file);
    });

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeDocument = (index) => {
    setFormData(prev => ({
      ...prev,
      documents: prev.documents.filter((_, i) => i !== index)
    }));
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

      // Prepare application data for db.json
      const applicationData = {
        ...formData,
        age: age,
        productType: formData.insuranceType,
        customerId: user.id,
        status: 'pending',
        riskScore: riskScore,
        premium: premium,
        appliedDate: new Date().toISOString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        riskComponents: {
          ageRisk: age > 50 ? 35 : age > 40 ? 25 : 15,
          healthRisk: formData.medicalHistory || formData.preExistingConditions ? 25 : 5,
          lifestyleRisk: formData.tobaccoUse ? 30 : 10,
          claimHistoryRisk: formData.previousClaims && formData.previousClaims !== 'none' ? 20 : 0
        }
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
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-800">Personal Details</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Enter your full name"
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Date of Birth</label>
                <input
                  type="date"
                  value={formData.dob}
                  onChange={(e) => setFormData(prev => ({ ...prev, dob: e.target.value }))}
                  disabled={!!user?.dob}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                    errors.dob ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.email ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="your@email.com"
                />
                {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Contact Number</label>
                <input
                  type="tel"
                  value={formData.contactInfo}
                  onChange={(e) => setFormData(prev => ({ ...prev, contactInfo: e.target.value }))}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.contactInfo ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="10 digit number"
                />
                {errors.contactInfo && <p className="text-red-500 text-xs mt-1">{errors.contactInfo}</p>}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Occupation</label>
                <input
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData(prev => ({ ...prev, occupation: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Your occupation"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
                <input
                  type="text"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="City/State"
                />
              </div>
            </div>
          </div>
        )}
        
        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-800">Insurance Selection & Coverage Options</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Insurance Type</label>
                <select
                  value={formData.insuranceType}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, insuranceType: e.target.value, coverage: 'basic' }));
                    setErrors(prev => ({ ...prev, insuranceType: '' }));
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.insuranceType ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="health">Health Insurance</option>
                  <option value="life">Life Insurance</option>
                  <option value="motor">Motor Insurance</option>
                </select>
                {errors.insuranceType && <p className="text-red-500 text-xs mt-1">{errors.insuranceType}</p>}
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Coverage Level</label>
                <select
                  value={formData.coverage}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, coverage: e.target.value }));
                    setErrors(prev => ({ ...prev, coverage: '' }));
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.coverage ? 'border-red-500' : 'border-gray-300'
                  }`}
                >
                  <option value="basic">Basic</option>
                  <option value="standard">Standard</option>
                  <option value="premium">Premium</option>
                </select>
                {errors.coverage && <p className="text-red-500 text-xs mt-1">{errors.coverage}</p>}
              </div>
            </div>

            {/* Coverage Details Card */}
            {COVERAGE_DETAILS[formData.insuranceType] && COVERAGE_DETAILS[formData.insuranceType][formData.coverage] && (
              <div className="border-l-4 border-blue-500 bg-blue-50 p-6 rounded-lg">
                <h3 className="text-lg font-bold text-gray-800 mb-3">
                  {COVERAGE_DETAILS[formData.insuranceType][formData.coverage].name}
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-semibold text-gray-700 mb-2">Key Features:</h4>
                    <ul className="space-y-2">
                      {COVERAGE_DETAILS[formData.insuranceType][formData.coverage].features.map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-gray-700">
                          <span className="text-blue-600 font-bold mt-0.5">+</span>
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="pt-4 border-t border-blue-200">
                    <p className="text-sm font-semibold text-gray-700">
                      {COVERAGE_DETAILS[formData.insuranceType][formData.coverage].premium}
                    </p>
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Sum Assured (₹)</label>
              <input
                type="number"
                value={formData.sumAssured}
                onChange={(e) => {
                  setFormData(prev => ({ ...prev, sumAssured: e.target.value }));
                  setErrors(prev => ({ ...prev, sumAssured: '' }));
                }}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.sumAssured ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Amount of coverage needed"
              />
              {errors.sumAssured && <p className="text-red-500 text-xs mt-1">{errors.sumAssured}</p>}
            </div>

            {formData.insuranceType === 'motor' && (
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Details</label>
                <input
                  type="text"
                  value={formData.vehicleDetails}
                  onChange={(e) => {
                    setFormData(prev => ({ ...prev, vehicleDetails: e.target.value }));
                    setErrors(prev => ({ ...prev, vehicleDetails: '' }));
                  }}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                    errors.vehicleDetails ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Make, Model, Year"
                />
                {errors.vehicleDetails && <p className="text-red-500 text-xs mt-1">{errors.vehicleDetails}</p>}
              </div>
            )}
          </div>
        )}
        
        {step === 3 && (
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-800">
              {formData.insuranceType === 'health' && 'Health Information'}
              {formData.insuranceType === 'life' && 'Life Insurance Details'}
              {formData.insuranceType === 'motor' && 'Vehicle Information'}
            </h2>

            {formData.insuranceType === 'health' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Weight (kg)</label>
                    <input
                      type="number"
                      value={formData.weight}
                      onChange={(e) => setFormData(prev => ({ ...prev, weight: e.target.value }))}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.weight ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Weight in kg"
                    />
                    {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Height (cm)</label>
                    <input
                      type="number"
                      value={formData.height}
                      onChange={(e) => setFormData(prev => ({ ...prev, height: e.target.value }))}
                      className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.height ? 'border-red-500' : 'border-gray-300'
                      }`}
                      placeholder="Height in cm"
                    />
                    {errors.height && <p className="text-red-500 text-xs mt-1">{errors.height}</p>}
                  </div>
                </div>

                {formData.bmi && (
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm text-blue-800">BMI: <span className="font-bold">{formData.bmi}</span></p>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Medical History</label>
                  <textarea
                    value={formData.medicalHistory}
                    onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.medicalHistory ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="Describe your medical history"
                    rows="3"
                  />
                  {errors.medicalHistory && <p className="text-red-500 text-xs mt-1">{errors.medicalHistory}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Pre-existing Conditions</label>
                  <textarea
                    value={formData.preExistingConditions}
                    onChange={(e) => setFormData(prev => ({ ...prev, preExistingConditions: e.target.value }))}
                    className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.preExistingConditions ? 'border-red-500' : 'border-gray-300'
                    }`}
                    placeholder="List any pre-existing conditions"
                    rows="3"
                  />
                  {errors.preExistingConditions && <p className="text-red-500 text-xs mt-1">{errors.preExistingConditions}</p>}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Current Medications</label>
                  <textarea
                    value={formData.currentMedications}
                    onChange={(e) => setFormData(prev => ({ ...prev, currentMedications: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="List current medications"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={formData.tobaccoUse}
                      onChange={(e) => setFormData(prev => ({ ...prev, tobaccoUse: e.target.checked }))}
                      className="w-4 h-4 rounded border-gray-300"
                    />
                    <span className="text-sm font-semibold text-gray-700">Do you use tobacco products?</span>
                  </label>
                </div>
              </>
            )}

            {formData.insuranceType === 'life' && (
              <>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Monthly Income (₹)</label>
                  <input
                    type="number"
                    value={formData.monthlyIncome}
                    onChange={(e) => setFormData(prev => ({ ...prev, monthlyIncome: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Monthly income"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Medical History</label>
                  <textarea
                    value={formData.medicalHistory}
                    onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Medical history"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Family Health History</label>
                  <textarea
                    value={formData.familyHistory}
                    onChange={(e) => setFormData(prev => ({ ...prev, familyHistory: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Family health history"
                    rows="3"
                  />
                </div>
              </>
            )}

            {formData.insuranceType === 'motor' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Driving Experience (years)</label>
                    <input
                      type="number"
                      value={formData.drivingExperience}
                      onChange={(e) => setFormData(prev => ({ ...prev, drivingExperience: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Years of experience"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Age (years)</label>
                    <input
                      type="number"
                      value={formData.vehicleAge}
                      onChange={(e) => setFormData(prev => ({ ...prev, vehicleAge: e.target.value }))}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Age of vehicle"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Driving History</label>
                  <textarea
                    value={formData.drivingHistory}
                    onChange={(e) => setFormData(prev => ({ ...prev, drivingHistory: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Describe your driving history"
                    rows="3"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Previous Claims</label>
                  <textarea
                    value={formData.previousClaims}
                    onChange={(e) => setFormData(prev => ({ ...prev, previousClaims: e.target.value }))}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="List any previous claims"
                    rows="3"
                  />
                </div>
              </>
            )}
          </div>
        )}

        {step === 4 && (
          <div className="space-y-5">
            <h2 className="text-2xl font-bold text-gray-800">Upload Documents</h2>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <p className="text-sm text-blue-800">
                <strong>Supported formats:</strong> PDF, DOC, DOCX, JPG, JPEG, PNG (Max 5MB per file)
              </p>
            </div>

            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-400 hover:bg-blue-50 transition cursor-pointer"
                 onClick={() => fileInputRef.current?.click()}>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                onChange={handleDocumentUpload}
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                className="hidden"
              />
              <div className="text-2xl mb-2">FILE</div>
              <p className="font-semibold text-gray-700">Click to upload documents</p>
              <p className="text-sm text-gray-500 mt-1">or drag and drop your files here</p>
            </div>

            {errors.documents && <p className="text-red-500 text-sm">{errors.documents}</p>}

            {formData.documents.length > 0 && (
              <div className="space-y-3">
                <h3 className="font-semibold text-lg">Uploaded Documents ({formData.documents.length})</h3>
                <div className="space-y-2">
                  {formData.documents.map((doc, idx) => (
                    <div key={idx} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        <span className="text-xl font-bold text-gray-600">@</span>
                        <div className="min-w-0">
                          <p className="font-medium text-gray-800 truncate">{doc.name}</p>
                          <p className="text-xs text-gray-500">{(doc.size / 1024).toFixed(2)} KB</p>
                        </div>
                      </div>
                      <button
                        onClick={() => removeDocument(idx)}
                        className="text-red-500 hover:text-red-700 font-semibold text-sm ml-4"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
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
