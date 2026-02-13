import React, { useState, useEffect } from 'react';
import { productAPI } from '../../../utils/api';

export default function InsuranceSelectionStep({ formData, setFormData, errors }) {
  const [coverageDetails, setCoverageDetails] = useState({});
  const [loading, setLoading] = useState(true);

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

  // Load products from database and create coverage details
  useEffect(() => {
    const loadProducts = async () => {
      try {
        setLoading(true);
        const response = await productAPI.getAll();
        const products = Array.isArray(response.data) ? response.data : (Array.isArray(response) ? response : []);
        
        // Map products to coverage details structure
        const details = {};
        
        products.forEach((product) => {
          const type = product.type || 'health';
          if (!details[type]) {
            details[type] = {};
          }
          
          // Use the coverage field from product (basic, standard, premium)
          const level = product.coverage || 'basic';
          
          details[type][level] = {
            name: product.name,
            features: [
              product.description || 'Standard coverage',
              `Min Coverage: ₹${product.minCoverage}`,
              `Max Coverage: ₹${product.maxCoverage}`
            ],
            premium: `Starting from ₹${product.basePrice}/month`
          };
        });
        
        setCoverageDetails(details);
      } catch (err) {
        console.error('Failed to load products:', err);
        // Fallback to empty
        setCoverageDetails({});
      } finally {
        setLoading(false);
      }
    };

    loadProducts();
    const interval = setInterval(loadProducts, 5000);
    return () => clearInterval(interval);
  }, []);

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
      <div>
        <h3 className="text-lg font-bold text-slate-900">Select Your Insurance Type & Coverage</h3>
        <p className="text-sm text-slate-600 mt-1">Choose the right insurance plan for your needs</p>
      </div>

      {/* Insurance Type Selection */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-3">Select Insurance Type *</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {insuranceTypes.map(type => (
            <div
              key={type.id}
              onClick={() => handleInsuranceType(type.id)}
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                formData.insuranceType === type.id
                  ? 'border-indigo-600 bg-indigo-50 shadow-md'
                  : 'border-slate-200 hover:border-indigo-300 bg-white'
              }`}
            >
              <p className="font-semibold text-slate-900">{type.label}</p>
            </div>
          ))}
        </div>
        {errors.insuranceType && <p className="text-red-600 text-xs mt-2 font-medium">{errors.insuranceType}</p>}
      </div>

      {/* Coverage Level Selection */}
      {formData.insuranceType && (
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-3">Select Coverage Level *</label>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {coverageLevels[formData.insuranceType]?.map(level => (
              <div
                key={level}
                onClick={() => handleCoverage(level)}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 ${
                  formData.coverage === level
                    ? 'border-emerald-600 bg-emerald-50 shadow-md'
                    : 'border-slate-200 hover:border-emerald-300 bg-white'
                }`}
              >
                <p className="font-semibold text-slate-900 capitalize">{level}</p>
              </div>
            ))}
          </div>
          {errors.coverage && <p className="text-red-600 text-xs mt-2 font-medium">{errors.coverage}</p>}
        </div>
      )}

      {/* Coverage Details Card */}
      {formData.insuranceType && formData.coverage && coverageDetails[formData.insuranceType]?.[formData.coverage] && (
        <div className="border-l-4 border-indigo-600 bg-indigo-50 p-5 rounded-lg border border-indigo-200">
          <h3 className="text-lg font-bold text-slate-900 mb-4">
            {coverageDetails[formData.insuranceType][formData.coverage].name}
          </h3>
          
          <div className="space-y-4">
            <div>
              <h4 className="font-semibold text-slate-900 mb-3">Key Features:</h4>
              <ul className="space-y-2">
                {coverageDetails[formData.insuranceType][formData.coverage].features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-slate-700">
                    <span className="text-indigo-600 font-bold mt-0.5 flex-shrink-0">✓</span>
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-indigo-200">
              <p className="text-sm font-semibold text-indigo-700">
                {coverageDetails[formData.insuranceType][formData.coverage].premium}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Sum Assured */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">Sum Assured (₹) *</label>
        <input
          type="number"
          value={formData.sumAssured}
          onChange={(e) => {
            setFormData(prev => ({ ...prev, sumAssured: e.target.value }));
          }}
          className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
            errors.sumAssured ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
          placeholder="Amount of coverage needed"
        />
        {errors.sumAssured && <p className="text-red-600 text-xs mt-2 font-medium">{errors.sumAssured}</p>}
      </div>

      {/* Motor Vehicle Details */}
      {formData.insuranceType === 'motor' && (
        <div>
          <label className="block text-sm font-semibold text-slate-900 mb-2">Vehicle Details *</label>
          <input
            type="text"
            value={formData.vehicleDetails}
            onChange={(e) => {
              setFormData(prev => ({ ...prev, vehicleDetails: e.target.value }));
            }}
            className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
              errors.vehicleDetails ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
            }`}
            placeholder="Make, Model, Year"
          />
          {errors.vehicleDetails && <p className="text-red-600 text-xs mt-2 font-medium">{errors.vehicleDetails}</p>}
        </div>
      )}
    </div>
  );
}
