import React from 'react';

export default function HealthDetailsStep({ formData, setFormData, errors, isOccupationLocked = false }) {
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900">
          {formData.insuranceType === 'health' && 'Your Health Information'}
          {formData.insuranceType === 'life' && 'Life Insurance Details'}
          {formData.insuranceType === 'motor' && 'Vehicle & Driver Information'}
        </h3>
        <p className="text-sm text-slate-600 mt-1">Provide accurate information for proper risk assessment</p>
      </div>

      {/* HEALTH INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'health' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Weight (kg) *</label>
              <input
                type="number"
                name="weight"
                value={formData.weight}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.weight ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Weight in kg"
              />
              {errors.weight && <p className="text-red-600 text-xs mt-2 font-medium">{errors.weight}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Height (cm) *</label>
              <input
                type="number"
                name="height"
                value={formData.height}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.height ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Height in cm"
              />
              {errors.height && <p className="text-red-600 text-xs mt-2 font-medium">{errors.height}</p>}
            </div>
          </div>

          {formData.bmi && (
            <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200">
              <p className="text-sm text-indigo-900">BMI: <span className="font-bold text-lg">{formData.bmi}</span> 
              <span className="text-xs ml-3 text-indigo-700 font-medium">
                {formData.bmi < 18.5 ? '(Underweight)' : formData.bmi < 25 ? '(Healthy)' : formData.bmi < 30 ? '(Overweight)' : formData.bmi < 35 ? '(Obese Class 1)' : '(Obese Class 2+)'}
              </span></p>
            </div>
          )}

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Medical History *</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.medicalHistory ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="e.g., Surgery in 2018, Hospitalization for fever in 2022, Any chronic conditions"
              rows="3"
            />
            {errors.medicalHistory && <p className="text-red-600 text-xs mt-2 font-medium">{errors.medicalHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Pre-existing Conditions *</label>
            <textarea
              name="preExistingConditions"
              value={formData.preExistingConditions}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.preExistingConditions ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="e.g., Diabetes, Hypertension, Heart Disease, Asthma, Kidney Disease, Cancer, Stroke"
              rows="3"
            />
            {errors.preExistingConditions && <p className="text-red-600 text-xs mt-2 font-medium">{errors.preExistingConditions}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Current Medications *</label>
            <textarea
              name="currentMedications"
              value={formData.currentMedications}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.currentMedications ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="List medications separated by comma. e.g., Aspirin, Metformin 500mg, Lisinopril"
              rows="3"
            />
            {errors.currentMedications && <p className="text-red-600 text-xs mt-2 font-medium">{errors.currentMedications}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Lifestyle Habits</label>
            <textarea
              name="lifestyleHabits"
              value={formData.lifestyleHabits}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g., Smoker, Alcohol consumption, Sedentary lifestyle, Active/Exercise regularly"
              rows="2"
            />
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                name="tobaccoUse"
                checked={formData.tobaccoUse}
                onChange={handleChange}
                className="w-5 h-5 rounded border-slate-300 text-indigo-600 mt-0.5"
              />
              <span className="text-sm font-semibold text-slate-900">Do you use tobacco/smoking products?</span>
            </label>
            <p className="text-xs text-slate-600 ml-8 mt-2">Tobacco use significantly increases health risks</p>
          </div>
        </>
      )}

      {/* LIFE INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'life' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Monthly Income (₹) *</label>
              <input
                type="number"
                name="monthlyIncome"
                value={formData.monthlyIncome}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.monthlyIncome ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Monthly income"
              />
              {errors.monthlyIncome && <p className="text-red-600 text-xs mt-2 font-medium">{errors.monthlyIncome}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Occupation *</label>
              <input
                type="text"
                name="occupation"
                value={formData.occupation}
                onChange={handleChange}
                disabled={isOccupationLocked}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  isOccupationLocked
                    ? 'bg-slate-100 cursor-not-allowed border-slate-300'
                    : (errors.occupation ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300')
                }`}
                placeholder="e.g., Software Engineer, Construction Worker, Pilot, Driver, Office Manager"
              />
              {isOccupationLocked && <p className="text-amber-600 text-xs mt-2 font-medium">Locked based on your previous application/profile</p>}
              {errors.occupation && <p className="text-red-600 text-xs mt-2 font-medium">{errors.occupation}</p>}
            </div>
          </div>

          <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
            <label className="block text-sm font-semibold text-slate-900 mb-3">Do you use tobacco/smoking? *</label>
            <select
              name="tobaccoUse"
              value={formData.tobaccoUse}
              onChange={(e) => setFormData(prev => ({ ...prev, tobaccoUse: e.target.value === 'true' }))}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.tobaccoUse ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <option value="">Select...</option>
              <option value="false">No</option>
              <option value="true">Yes</option>
            </select>
            {errors.tobaccoUse && <p className="text-red-600 text-xs mt-2 font-medium">{errors.tobaccoUse}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Medical History *</label>
            <textarea
              name="medicalHistory"
              value={formData.medicalHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.medicalHistory ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="Include any surgeries, hospitalizations, chronic conditions"
              rows="3"
            />
            {errors.medicalHistory && <p className="text-red-600 text-xs mt-2 font-medium">{errors.medicalHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Pre-existing Conditions *</label>
            <textarea
              name="preExistingConditions"
              value={formData.preExistingConditions}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.preExistingConditions ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="e.g., Diabetes, Heart Disease, Hypertension, etc. Write 'None' if no conditions"
              rows="3"
            />
            {errors.preExistingConditions && <p className="text-red-600 text-xs mt-2 font-medium">{errors.preExistingConditions}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Family Health History</label>
            <textarea
              name="familyHistory"
              value={formData.familyHistory}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="e.g., Father had heart disease, Mother had cancer, Sibling with diabetes"
              rows="3"
            />
          </div>
        </>
      )}

      {/* MOTOR INSURANCE SPECIFIC FIELDS */}
      {formData.insuranceType === 'motor' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Driver Age (years) *</label>
              <input
                type="number"
                name="driverAge"
                value={formData.driverAge}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.driverAge ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Age of primary driver"
              />
              {errors.driverAge && <p className="text-red-600 text-xs mt-2 font-medium">{errors.driverAge}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Driving Experience (years) *</label>
              <input
                type="number"
                name="drivingExperience"
                value={formData.drivingExperience}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.drivingExperience ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Years of experience"
              />
              {errors.drivingExperience && <p className="text-red-600 text-xs mt-2 font-medium">{errors.drivingExperience}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">License Type *</label>
              <select
                name="licenseType"
                value={formData.licenseType}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.licenseType ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <option value="">Select...</option>
                <option value="2-wheeler">2-wheeler</option>
                <option value="4-wheeler">4-wheeler</option>
                <option value="commercial">Commercial</option>
              </select>
              {errors.licenseType && <p className="text-red-600 text-xs mt-2 font-medium">{errors.licenseType}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Vehicle Age (years) *</label>
              <input
                type="number"
                name="vehicleAge"
                value={formData.vehicleAge}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.vehicleAge ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Age of vehicle"
              />
              {errors.vehicleAge && <p className="text-red-600 text-xs mt-2 font-medium">{errors.vehicleAge}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Engine Capacity (CC) *</label>
              <input
                type="number"
                name="vehicleCC"
                value={formData.vehicleCC}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.vehicleCC ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Engine CC (e.g., 1200)"
              />
              {errors.vehicleCC && <p className="text-red-600 text-xs mt-2 font-medium">{errors.vehicleCC}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Previous Claims (count) *</label>
              <input
                type="number"
                name="claimFrequency"
                value={formData.claimFrequency}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.claimFrequency ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="Number of claims (0, 1, 2, 3+)"
                min="0"
              />
              {errors.claimFrequency && <p className="text-red-600 text-xs mt-2 font-medium">{errors.claimFrequency}</p>}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Vehicle Location *</label>
              <select
                name="vehicleLocation"
                value={formData.vehicleLocation}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.vehicleLocation ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <option value="">Select...</option>
                <option value="Zone A">Zone A (High traffic urban)</option>
                <option value="Zone B">Zone B (Low traffic/rural)</option>
              </select>
              {errors.vehicleLocation && <p className="text-red-600 text-xs mt-2 font-medium">{errors.vehicleLocation}</p>}
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-900 mb-2">Vehicle Details *</label>
              <input
                type="text"
                name="vehicleDetails"
                value={formData.vehicleDetails}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                  errors.vehicleDetails ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
                placeholder="e.g., Honda City 2020, Maruti Swift 2015"
              />
              {errors.vehicleDetails && <p className="text-red-600 text-xs mt-2 font-medium">{errors.vehicleDetails}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Driving History *</label>
            <textarea
              name="drivingHistory"
              value={formData.drivingHistory}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                errors.drivingHistory ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
              placeholder="e.g., Clean record, No accidents, 1 accident in 2020, Multiple violations"
              rows="3"
            />
            {errors.drivingHistory && <p className="text-red-600 text-xs mt-2 font-medium">{errors.drivingHistory}</p>}
          </div>

          <div>
            <label className="block text-sm font-semibold text-slate-900 mb-2">Previous Claims Details</label>
            <textarea
              name="previousClaims"
              value={formData.previousClaims}
              onChange={handleChange}
              className="w-full px-4 py-2.5 rounded-lg border border-slate-200 bg-white hover:border-slate-300 text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              placeholder="Describe any previous insurance claims"
              rows="3"
            />
          </div>
        </>
      )}
    </div>
  );
}
