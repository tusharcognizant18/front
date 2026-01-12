import React from 'react';

export default function PersonalDetailsStep({ formData, setFormData, errors, isDobLocked, userAge }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Personal Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="form-group">
          <label>Full Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            disabled
            className="w-full bg-gray-100 cursor-not-allowed"
            placeholder="Name from your profile"
          />
          {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
        </div>

        <div className="form-group">
          <label>Date of Birth *</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            disabled={isDobLocked}
            className={isDobLocked ? 'w-full bg-gray-100 cursor-not-allowed' : 'w-full'}
          />
          {isDobLocked && <p className="text-xs text-gray-500 mt-1">Locked to your profile date</p>}
          {errors.dob && <p className="text-red-500 text-sm mt-1">{errors.dob}</p>}
        </div>

        <div className="form-group">
          <label>Age (Auto-calculated)</label>
          <input
            type="number"
            value={userAge || ''}
            disabled
            className="w-full bg-gray-100 cursor-not-allowed"
          />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled
            className="w-full bg-gray-100 cursor-not-allowed"
          />
        </div>

        <div className="form-group">
          <label>Contact Number *</label>
          <input
            type="tel"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            disabled
            className="w-full bg-gray-100 cursor-not-allowed"
            placeholder="Your phone number"
          />
          {errors.contactInfo && <p className="text-red-500 text-sm mt-1">{errors.contactInfo}</p>}
        </div>
      </div>

      <p className="text-xs text-gray-500">All marked fields (*) are required</p>
    </div>
  );
}
