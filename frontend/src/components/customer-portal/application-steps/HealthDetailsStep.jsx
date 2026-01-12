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
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Health Information</h2>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="form-group">
          <label>Height (cm) *</label>
          <input
            type="number"
            name="height"
            value={formData.height}
            onChange={handleChange}
            placeholder="e.g., 175"
            className="w-full"
          />
          {errors.height && <p className="text-red-500 text-sm mt-1">{errors.height}</p>}
        </div>

        <div className="form-group">
          <label>Weight (kg) *</label>
          <input
            type="number"
            name="weight"
            value={formData.weight}
            onChange={handleChange}
            placeholder="e.g., 75"
            className="w-full"
          />
          {errors.weight && <p className="text-red-500 text-sm mt-1">{errors.weight}</p>}
        </div>

        <div className="form-group">
          <label>BMI (Auto-calculated)</label>
          <input
            type="text"
            value={formData.bmi ? formData.bmi.toFixed(1) : ''}
            disabled
            className="w-full bg-gray-100 cursor-not-allowed"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        <div className="form-group">
          <label>Medical History *</label>
          <textarea
            name="medicalHistory"
            value={formData.medicalHistory}
            onChange={handleChange}
            placeholder="e.g., Diabetes, Hypertension, etc."
            rows="4"
            className="w-full"
          />
          {errors.medicalHistory && <p className="text-red-500 text-sm mt-1">{errors.medicalHistory}</p>}
        </div>

        <div className="form-group">
          <label>Pre-existing Conditions *</label>
          <textarea
            name="preExistingConditions"
            value={formData.preExistingConditions}
            onChange={handleChange}
            placeholder="Describe any ongoing medical conditions"
            rows="4"
            className="w-full"
          />
          {errors.preExistingConditions && <p className="text-red-500 text-sm mt-1">{errors.preExistingConditions}</p>}
        </div>

        <div className="form-group">
          <label>Current Medications *</label>
          <textarea
            name="currentMedications"
            value={formData.currentMedications}
            onChange={handleChange}
            placeholder="List all medications you're taking"
            rows="4"
            className="w-full"
          />
          {errors.currentMedications && <p className="text-red-500 text-sm mt-1">{errors.currentMedications}</p>}
        </div>

        <div className="form-group">
          <label>Lifestyle Habits</label>
          <textarea
            name="lifestyleHabits"
            value={formData.lifestyleHabits}
            onChange={handleChange}
            placeholder="Smoking, alcohol use, exercise habits, etc."
            rows="3"
            className="w-full"
          />
        </div>

        <div className="form-group">
          <label>Location (City Tier)</label>
          <select
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full"
          >
            <option value="">Select city tier...</option>
            <option value="tier1">Tier 1 (Metro)</option>
            <option value="tier2">Tier 2 (Major)</option>
            <option value="tier3">Tier 3 (Other)</option>
          </select>
        </div>
      </div>
    </div>
  );
}
