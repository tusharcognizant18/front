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
    <div className="space-y-5">
      <h2 className="text-2xl font-bold text-gray-800">Personal Details</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Full Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2 bg-gray-100 cursor-not-allowed border border-gray-300 rounded-lg"
            placeholder="Name from your profile"
          />
          {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Date of Birth *</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            disabled={isDobLocked}
            className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
              isDobLocked ? 'bg-gray-100 cursor-not-allowed border-gray-300' : 'border-gray-300'
            }`}
          />
          {isDobLocked && <p className="text-xs text-gray-500 mt-1">Locked to your profile date</p>}
          {errors.dob && <p className="text-red-500 text-xs mt-1">{errors.dob}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Age (Auto-calculated)</label>
          <input
            type="number"
            value={userAge || ''}
            disabled
            className="w-full px-4 py-2 bg-gray-100 cursor-not-allowed border border-gray-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2 bg-gray-100 cursor-not-allowed border border-gray-300 rounded-lg"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Contact Number *</label>
          <input
            type="tel"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2 bg-gray-100 cursor-not-allowed border border-gray-300 rounded-lg"
            placeholder="Your phone number"
          />
          {errors.contactInfo && <p className="text-red-500 text-xs mt-1">{errors.contactInfo}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Occupation</label>
          <input
            type="text"
            name="occupation"
            value={formData.occupation}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Your occupation"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="City/State"
          />
        </div>
      </div>

      <p className="text-xs text-gray-500">All marked fields (*) are required</p>
    </div>
  );
}
