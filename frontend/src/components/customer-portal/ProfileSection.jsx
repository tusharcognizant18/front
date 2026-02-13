
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { applicationAPI, customerAPI } from '../../utils/api';
import { formatDate } from '../../utils/helpers';

export default function ProfileSection() {
  const { user, updateUser } = useAuth();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [errors, setErrors] = useState({});
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dob: user?.dob || ''
  });

  // Check if DOB is already set to lock it
  const isDobLocked = !!user?.dob;

  useEffect(() => {
    const fetchRiskData = async () => {
      try {
        if (user?.id) {
          const response = await applicationAPI.getByCustomer(user.id);
          setApplications(response.data || []);
        }
      } catch (err) {
        console.error("Failed to fetch risk data", err);
      } finally {
        setLoading(false);
      }
    };
    fetchRiskData();
  }, [user?.id]);

  // Validation functions
  const validateName = (value) => {
    if (!value) return 'Full name is required';
    if (!/^[a-zA-Z\s]*$/.test(value)) return 'Full name must contain only letters';
    return '';
  };

  const validatePhone = (value) => {
    if (!value) return 'Phone number is required';
    const digitsOnly = value.replace(/\D/g, '');
    if (digitsOnly.length !== 10) return 'Phone number must be exactly 10 digits';
    return '';
  };

  const validateEmail = (value) => {
    if (!value) return 'Email is required';
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) return 'Please enter a valid email address';
    return '';
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    let error = '';

    if (name === 'name') {
      const validatedLetters = value.replace(/[^a-zA-Z\s]/g, '');
      if (validatedLetters.length > 15) return; 
      error = validateName(validatedLetters);
      setFormData(prev => ({ ...prev, [name]: validatedLetters }));
    } 
    else if (name === 'phone') {
      const digitsOnly = value.replace(/\D/g, '');
      if (digitsOnly.length > 10) return; 
      error = validatePhone(digitsOnly);
      setFormData(prev => ({ ...prev, [name]: digitsOnly }));
    } 
    else {
      if (name === 'email') error = validateEmail(value);
      setFormData(prev => ({ ...prev, [name]: value }));
    }
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const isFormValid = () => {
    const nameError = validateName(formData.name);
    const phoneError = validatePhone(formData.phone);
    const emailError = validateEmail(formData.email);
    const dobError = !formData.dob;
    return !nameError && !phoneError && !emailError && !dobError;
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      // Merge updated fields with all existing user data to preserve password and other fields
      const updateData = {
        ...user,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        dob: formData.dob
      };
      await customerAPI.update(user.id, updateData);
      updateUser(updateData);
      setEditMode(false);
      setErrors({});
      alert('Profile updated successfully!');
    } catch (err) {
      alert('Failed to save profile');
    }
  };

  // Calculate average risk score from all applications
  const averageRisk = applications.length > 0 
    ? Math.round(applications.reduce((acc, curr) => acc + curr.riskScore, 0) / applications.length)
    : 0;

  const [successMessage, setSuccessMessage] = useState('');

  return (
    <div className="space-y-6 px-3 sm:px-4 lg:px-6 pb-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-900">My Profile</h1>
        <p className="text-slate-600 text-sm mt-2">View and manage your personal information</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Personal Information */}
        <div className="lg:col-span-2">
          {successMessage && (
            <div className="mb-6 p-4 bg-emerald-50 border border-emerald-200 rounded-lg animate-slideInRight">
              <p className="text-emerald-700 font-semibold">{successMessage}</p>
            </div>
          )}

          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200 flex justify-between items-center">
              <div>
                <h2 className="text-lg font-bold text-slate-900">Personal Information</h2>
                <p className="text-sm text-slate-600 mt-1">Update your account details</p>
              </div>
              {!editMode && (
                <button
                  onClick={() => setEditMode(true)}
                  className="px-4 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm transition-all duration-200"
                >
                  Edit
                </button>
              )}
            </div>

            <div className="p-5 sm:p-6">
              {editMode ? (
                <form onSubmit={handleSave} className="space-y-5">
                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Full Name</label>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      maxLength="15"
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        errors.name ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {errors.name && <p className="text-red-600 text-xs mt-2 font-medium">{errors.name}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-slate-900 mb-2">Email Address</label>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                        errors.email ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                      }`}
                    />
                    {errors.email && <p className="text-red-600 text-xs mt-2 font-medium">{errors.email}</p>}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
                          errors.phone ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      />
                      {errors.phone && <p className="text-red-600 text-xs mt-2 font-medium">{errors.phone}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-900 mb-2">Date of Birth</label>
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
                      {isDobLocked && (
                        <p className="text-amber-600 text-xs mt-2 font-medium">
                          Note: Date of Birth cannot be changed once saved.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-3 pt-4">
                    <button 
                      type="submit" 
                      className="px-6 py-2.5 rounded-lg bg-gradient-to-r from-emerald-600 to-emerald-700 text-white font-semibold text-sm transition-all duration-200 hover:shadow-lg hover:shadow-emerald-600/30 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                      disabled={!isFormValid()}
                    >
                      Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditMode(false)}
                      className="px-6 py-2.5 rounded-lg border-2 border-slate-300 text-slate-700 font-semibold text-sm hover:bg-slate-50 transition-all duration-200 active:scale-95"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Full Name</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">{formData.name}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Email</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">{formData.email}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Phone</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">{formData.phone || 'Not set'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Date of Birth</p>
                    <p className="text-lg font-semibold text-slate-900 mt-2">{formData.dob ? formatDate(formData.dob) : 'Not set'}</p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Customer ID</p>
                    <p className="font-mono text-sm text-indigo-600 font-semibold mt-2">{user?.id || 'N/A'}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right: Risk Score Card */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm h-full">
            <div className="bg-gradient-to-r from-slate-50 to-slate-100 px-5 sm:px-6 py-4 border-b border-slate-200">
              <h2 className="text-lg font-bold text-slate-900">Risk Assessment</h2>
              <p className="text-sm text-slate-600 mt-1">Your current risk profile</p>
            </div>
            <div className="p-6 flex flex-col items-center justify-center">
              <div className={`w-32 h-32 rounded-full border-8 flex items-center justify-center mb-4 flex-shrink-0 transition-all duration-200 ${
                averageRisk > 70 ? 'border-red-500 bg-red-50' :
                averageRisk > 40 ? 'border-amber-500 bg-amber-50' :
                'border-emerald-500 bg-emerald-50'
              }`}>
                <span className={`text-4xl font-black ${
                  averageRisk > 70 ? 'text-red-600' :
                  averageRisk > 40 ? 'text-amber-600' :
                  'text-emerald-600'
                }`}>{loading ? '...' : averageRisk}</span>
              </div>
              <p className="text-xs font-semibold text-slate-600 uppercase tracking-widest mb-2">Current Risk Score</p>
              <p className="text-sm text-center text-slate-600">
                Based on {applications.length} application{applications.length !== 1 ? 's' : ''}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}