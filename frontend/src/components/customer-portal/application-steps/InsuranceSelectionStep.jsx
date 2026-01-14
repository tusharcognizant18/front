import React from 'react';

const COVERAGE_DETAILS = {
  health: {
    basic: { name: 'Basic Health Coverage', features: ['Hospital admission cover', 'Basic medical tests', 'Emergency care', 'Max limit: 2,00,000'], premium: 'Starting from 1,500/month' },
    standard: { name: 'Standard Health Coverage', features: ['Hospital + Cashless facilities', 'Preventive care', 'Maternity coverage', 'Max limit: 5,00,000'], premium: 'Starting from 3,500/month' },
    premium: { name: 'Premium Health Coverage', features: ['Full hospital care', 'International treatment', 'Pre & post hospitalization', 'Max limit: 10,00,000'], premium: 'Starting from 7,500/month' }
  },
  life: {
    basic: { name: 'Basic Life Cover', features: ['Death benefit coverage', 'Accidental death benefit', 'Term: 10 years', 'Min coverage: 5,00,000'], premium: 'Starting from 1,200/month' },
    standard: { name: 'Standard Life Cover', features: ['Death + Disability cover', 'Critical illness benefit', 'Term: 20 years', 'Min coverage: 15,00,000'], premium: 'Starting from 3,000/month' },
    premium: { name: 'Premium Life Cover', features: ['Comprehensive life protection', 'Bonus accumulation', 'Flexible term options', 'Min coverage: 25,00,000'], premium: 'Starting from 6,500/month' }
  },
  motor: {
    basic: { name: 'Third Party Liability', features: ['Legal liability cover', 'No own damage cover', 'Mandatory by law', 'Max claim: As per regulations'], premium: 'Starting from 800/month' },
    standard: { name: 'Comprehensive Coverage', features: ['Third party + Own damage', 'Theft protection', 'Natural calamities', 'Deductible: 500-1000'], premium: 'Starting from 2,000/month' },
    premium: { name: 'Premium Coverage', features: ['Full coverage', 'Personal accident cover', 'Road side assistance', 'Zero depreciation'], premium: 'Starting from 4,000/month' }
  }
};

export default function InsuranceSelectionStep({ formData, setFormData, errors }) {
  const insuranceTypes = [
    { id: 'health', label: 'Health Insurance' },
    { id: 'life', label: 'Life Insurance' },
    { id: 'motor', label: 'Motor Insurance' }
  ];

  const coverageLevels = {
    health: ['basic', 'standard', 'premium'],
    life: ['basic', 'standard', 'premium'],
    motor: ['basic', 'standard', 'premium']
  };

  const handleInsuranceType = (type) => {
    setFormData(prev => ({
      ...prev,
      insuranceType: type,
      coverage: ''
    }));
  };

  const handleCoverage = (coverage) => {
    setFormData(prev => ({
      ...prev,
      coverage: coverage
    }));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-gray-800">Insurance Selection & Coverage Options</h2>

      {/* Insurance Type Selection */}
      <div>
        <label className="block font-semibold text-gray-700 mb-4">Select Insurance Type *</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {insuranceTypes.map(type => (
            <div
              key={type.id}
              onClick={() => handleInsuranceType(type.id)}
              className={`p-6 rounded-lg border-2 cursor-pointer transition ${
                formData.insuranceType === type.id
                  ? 'border-blue-600 bg-blue-50'
                  : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <p className="font-semibold text-gray-800">{type.label}</p>
            </div>
          ))}
        </div>
        {errors.insuranceType && <p className="text-red-500 text-sm mt-2">{errors.insuranceType}</p>}
      </div>

      {/* Coverage Level Selection */}
      {formData.insuranceType && (
        <div>
          <label className="block font-semibold text-gray-700 mb-4">Select Coverage Level *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coverageLevels[formData.insuranceType]?.map(level => (
              <div
                key={level}
                onClick={() => handleCoverage(level)}
                className={`p-6 rounded-lg border-2 cursor-pointer transition ${
                  formData.coverage === level
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <p className="font-semibold text-gray-800 capitalize">{level}</p>
              </div>
            ))}
          </div>
          {errors.coverage && <p className="text-red-500 text-sm mt-2">{errors.coverage}</p>}
        </div>
      )}

      {/* Coverage Details Card */}
      {formData.insuranceType && formData.coverage && COVERAGE_DETAILS[formData.insuranceType]?.[formData.coverage] && (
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

      {/* Sum Assured */}
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">Sum Assured (₹) *</label>
        <input
          type="number"
          value={formData.sumAssured}
          onChange={(e) => {
            setFormData(prev => ({ ...prev, sumAssured: e.target.value }));
          }}
          className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
            errors.sumAssured ? 'border-red-500' : 'border-gray-300'
          }`}
          placeholder="Amount of coverage needed"
        />
        {errors.sumAssured && <p className="text-red-500 text-xs mt-1">{errors.sumAssured}</p>}
      </div>

      {/* Motor Vehicle Details */}
      {formData.insuranceType === 'motor' && (
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-2">Vehicle Details *</label>
          <input
            type="text"
            value={formData.vehicleDetails}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, vehicleDetails: e.target.value }));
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
  );
}
