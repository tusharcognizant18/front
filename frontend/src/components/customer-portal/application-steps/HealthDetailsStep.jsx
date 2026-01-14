import React from 'react';

export default function HealthDetailsStep({ formData, setFormData, errors }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-gray-800">
        {formData.insuranceType === 'health' && 'Health Information'}
        {formData.insuranceType === 'life' && 'Life Insurance Details'}
        {formData.insuranceType === 'motor' && 'Vehicle Information'}
      </h2>

      {/* HEALTH INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'health' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Weight (kg) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.weight ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Weight in kg"
              />
              {errors.weight && <p className="text-red-500 text-xs mt-1">{errors.weight}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Height (cm) *</label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">Medical History *</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.medicalHistory ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Describe your medical history"
              rows="3"
            />
            {errors.medicalHistory && <p className="text-red-500 text-xs mt-1">{errors.medicalHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Pre-existing Conditions *</label>
            <textarea
              name="preExistingConditions"
              value={formData.preExistingConditions}
              onChange={handleChange}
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
              name="currentMedications"
              value={formData.currentMedications}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="List current medications"
              rows="3"
            />
          </div>

          <div>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                name="tobaccoUse"
                checked={formData.tobaccoUse}
                onChange={handleChange}
                className="w-4 h-4 rounded border-gray-300"
              />
              <span className="text-sm font-semibold text-gray-700">Do you use tobacco products?</span>
            </label>
          </div>
        </>
      )}

      {/* LIFE INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'life' && (
        <>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Monthly Income (₹) *</label>
            <input
              type="number"
              name="monthlyIncome"
              value={formData.monthlyIncome}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.monthlyIncome ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Monthly income"
            />
            {errors.monthlyIncome && <p className="text-red-500 text-xs mt-1">{errors.monthlyIncome}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Medical History *</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.medicalHistory ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Medical history"
              rows="3"
            />
            {errors.medicalHistory && <p className="text-red-500 text-xs mt-1">{errors.medicalHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Family Health History</label>
            <textarea
              name="familyHistory"
              value={formData.familyHistory}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Family health history"
              rows="3"
            />
          </div>
        </>
      )}

      {/* MOTOR INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'motor' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Driving Experience (years) *</label>
              <input
                type="number"
                name="drivingExperience"
                value={formData.drivingExperience}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.drivingExperience ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Years of experience"
              />
              {errors.drivingExperience && <p className="text-red-500 text-xs mt-1">{errors.drivingExperience}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Vehicle Age (years) *</label>
              <input
                type="number"
                name="vehicleAge"
                value={formData.vehicleAge}
                onChange={handleChange}
                className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                  errors.vehicleAge ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="Age of vehicle"
              />
              {errors.vehicleAge && <p className="text-red-500 text-xs mt-1">{errors.vehicleAge}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Driving History *</label>
            <textarea
              name="drivingHistory"
              value={formData.drivingHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.drivingHistory ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Describe your driving history"
              rows="3"
            />
            {errors.drivingHistory && <p className="text-red-500 text-xs mt-1">{errors.drivingHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Previous Claims</label>
            <textarea
              name="previousClaims"
              value={formData.previousClaims}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="List any previous claims"
              rows="3"
            />
          </div>
        </>
      )}
    </div>
  );
}
