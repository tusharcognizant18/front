import React from 'react';

export default function InsuranceSelectionStep({ formData, setFormData, errors }) {
  const insuranceTypes = [
    { id: 'health', label: 'Health Insurance', icon: '🏥' },
    { id: 'life', label: 'Life Insurance', icon: '❤️' },
    { id: 'motor', label: 'Motor Insurance', icon: '🚗' }
  ];

  const coverageLevels = {
    health: ['Basic', 'Standard', 'Premium'],
    life: ['Term Plan', 'Whole Life', 'Endowment'],
    motor: ['Third Party', 'Comprehensive', 'Add-On Coverage']
  };

  const handleInsuranceType = (type) => {
    setFormData(prev => ({
      ...prev,
      insuranceType: type,
      coverage: '' // Reset coverage when insurance type changes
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
      <h2 className="text-2xl font-bold">Insurance Selection</h2>

      {/* Insurance Type Selection */}
      <div>
        <label className="block font-semibold mb-4">Select Insurance Type *</label>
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
              <div className="text-3xl mb-2">{type.icon}</div>
              <p className="font-semibold">{type.label}</p>
            </div>
          ))}
        </div>
        {errors.insuranceType && <p className="text-red-500 text-sm mt-2">{errors.insuranceType}</p>}
      </div>

      {/* Coverage Level Selection */}
      {formData.insuranceType && (
        <div>
          <label className="block font-semibold mb-4">Select Coverage Level *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coverageLevels[formData.insuranceType].map(level => (
              <div
                key={level}
                onClick={() => handleCoverage(level)}
                className={`p-6 rounded-lg border-2 cursor-pointer transition ${
                  formData.coverage === level
                    ? 'border-green-600 bg-green-50'
                    : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <p className="font-semibold">{level}</p>
              </div>
            ))}
          </div>
          {errors.coverage && <p className="text-red-500 text-sm mt-2">{errors.coverage}</p>}
        </div>
      )}

      {formData.insuranceType && formData.coverage && (
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-sm text-blue-800">
            Selected: <strong>{formData.insuranceType.toUpperCase()}</strong> - <strong>{formData.coverage}</strong>
          </p>
        </div>
      )}
    </div>
  );
}
