import React from 'react';

export default function PersonalDetailsStep({ formData, setFormData, errors, isDobLocked, userAge, isOccupationLocked = false }) {
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  return (
    <div className="space-y-5">
      <div>
        <h3 className="text-lg font-bold text-slate-900">Enter Your Personal Information</h3>
        <p className="text-sm text-slate-600 mt-1">Your basic details from your profile</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Full Name *</label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2.5 bg-slate-100 cursor-not-allowed border border-slate-300 rounded-lg text-slate-700 font-medium"
            placeholder="Name from your profile"
          />
          {errors.name && <p className="text-red-600 text-xs mt-2 font-medium">{errors.name}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Date of Birth *</label>
          <input
            type="date"
            name="dob"
            value={formData.dob}
            onChange={handleChange}
            disabled={isDobLocked}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              isDobLocked ? 'bg-slate-100 cursor-not-allowed border-slate-300' : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
          />
          {isDobLocked && <p className="text-amber-600 text-xs mt-2 font-medium">Locked to your profile date</p>}
          {errors.dob && <p className="text-red-600 text-xs mt-2 font-medium">{errors.dob}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Age (Auto-calculated)</label>
          <input
            type="number"
            value={userAge || ''}
            disabled
            className="w-full px-4 py-2.5 bg-slate-100 cursor-not-allowed border border-slate-300 rounded-lg text-slate-700 font-medium"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2.5 bg-slate-100 cursor-not-allowed border border-slate-300 rounded-lg text-slate-700 font-medium"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Contact Number *</label>
          <input
            type="tel"
            name="contactInfo"
            value={formData.contactInfo}
            onChange={handleChange}
            disabled
            className="w-full px-4 py-2.5 bg-slate-100 cursor-not-allowed border border-slate-300 rounded-lg text-slate-700 font-medium"
            placeholder="Your phone number"
          />
          {errors.contactInfo && <p className="text-red-600 text-xs mt-2 font-medium">{errors.contactInfo}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Occupation</label>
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
            placeholder="Your occupation"
          />
          {isOccupationLocked && <p className="text-amber-600 text-xs mt-2 font-medium">Locked based on your previous application/profile</p>}
          {errors.occupation && <p className="text-red-600 text-xs mt-2 font-medium">{errors.occupation}</p>}
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Location</label>
          <input
            type="text"
            name="location"
            value={formData.location}
            onChange={handleChange}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              errors.location ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
            placeholder="City/State"
          />
          {errors.location && <p className="text-red-600 text-xs mt-2 font-medium">{errors.location}</p>}
        </div>
      </div>

      <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 mt-6">
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Note</p>
        <p className="text-sm text-slate-700 mt-2">Fields marked with <span className="font-bold">*</span> are required. Your basic profile information cannot be changed during application.</p>
      </div>
    </div>
  );
}
