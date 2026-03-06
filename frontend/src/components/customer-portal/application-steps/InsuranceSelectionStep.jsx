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

  // Extra types/levels from DB products (additive; does not change defaults)
  const [extraInsuranceTypes, setExtraInsuranceTypes] = useState([]);
  const [extraCoverageLevels, setExtraCoverageLevels] = useState({});

  // Hardcoded coverage details from database
  const defaultCoverageDetails = {
    health: {
      basic: {
        name: 'Basic Health Insurance',
        description: 'Basic Health Insurance',
        minCoverage: 100000,
        maxCoverage: 200000,
        features: [
          'Basic Health Insurance',
          'Min Coverage: ₹100000',
          'Max Coverage: ₹200000'
        ]
      },
      standard: {
        name: 'Standard Health Insurance',
        description: 'Standard Health Insurance',
        minCoverage: 200000,
        maxCoverage: 500000,
        features: [
          'Standard Health Insurance',
          'Min Coverage: ₹200000',
          'Max Coverage: ₹500000'
        ]
      },
      premium: {
        name: 'Premium Health Insurance',
        description: 'Premium Health Insurance',
        minCoverage: 300000,
        maxCoverage: 1000000,
        features: [
          'Premium Health Insurance',
          'Min Coverage: ₹300000',
          'Max Coverage: ₹1000000'
        ]
      }
    },
    life: {
      basic: {
        name: 'Basic Life Insurance',
        description: 'Basic Life Insurance',
        minCoverage: 500000,
        maxCoverage: 1000000,
        features: [
          'Basic Life Insurance',
          'Min Coverage: ₹500000',
          'Max Coverage: ₹1000000'
        ]
      },
      standard: {
        name: 'Standard Life Insurance',
        description: 'Standard Life Insurance',
        minCoverage: 1000000,
        maxCoverage: 2000000,
        features: [
          'Standard Life Insurance',
          'Min Coverage: ₹1000000',
          'Max Coverage: ₹2000000'
        ]
      },
      premium: {
        name: 'Premium Life Insurance',
        description: 'Premium Life Insurance',
        minCoverage: 2000000,
        maxCoverage: 5000000,
        features: [
          'Premium Life Insurance',
          'Min Coverage: ₹2000000',
          'Max Coverage: ₹5000000'
        ]
      }
    },
    motor: {
      basic: {
        name: 'Basic Motor Insurance',
        description: 'Basic Motor Insurance',
        minCoverage: 30000,
        maxCoverage: 200000,
        features: [
          'Basic Motor Insurance',
          'Min Coverage: ₹30000',
          'Max Coverage: ₹200000'
        ]
      },
      standard: {
        name: 'Standard Motor Insurance',
        description: 'Standard Motor Insurance',
        minCoverage: 100000,
        maxCoverage: 400000,
        features: [
          'Standard Motor Insurance',
          'Min Coverage: ₹100000',
          'Max Coverage: ₹400000'
        ]
      },
      premium: {
        name: 'Premium Motor Insurance',
        description: 'Premium Motor Insurance',
        minCoverage: 200000,
        maxCoverage: 800000,
        features: [
          'Premium Motor Insurance',
          'Min Coverage: ₹200000',
          'Max Coverage: ₹800000'
        ]
      }
    }
  };

  // Load products from database and create coverage details
  useEffect(() => {
    const loadProducts = async () => {
      try {
        // Always start with defaults (keeps existing functionality)
        setCoverageDetails(defaultCoverageDetails);

        const response = await productAPI.getAll();
        const products = response?.data?.content ?? response?.data ?? [];

        // Build additive details only for products returned by backend
        const defaultTypeIds = new Set(insuranceTypes.map((t) => t.id));
        const labelForType = (type) => `${type.charAt(0).toUpperCase()}${type.slice(1)} Insurance`;

        const newTypes = new Map();
        const newCoverageLevels = {};

        setCoverageDetails((prev) => {
          const next = { ...prev };

          for (const product of products) {
            const typeRaw = product.productType ?? product.type;
            const coverageRaw = product.coverageLevel ?? product.coverage;
            const type = typeof typeRaw === 'string' ? typeRaw.toLowerCase().trim() : typeRaw;
            const coverage = typeof coverageRaw === 'string' ? coverageRaw.toLowerCase().trim() : coverageRaw;
            if (!type || !coverage) continue;

            if (!defaultTypeIds.has(type) && !newTypes.has(type)) {
              newTypes.set(type, { id: type, label: labelForType(type) });
            }

            if (!next[type]) next[type] = {};

            next[type][coverage] = {
              name: product.name || `${type} ${coverage}`,
              description: product.description || `${type} ${coverage}`,
              minCoverage: Number(product.minCoverage ?? 0),
              maxCoverage: Number(product.maxCoverage ?? 0),
              basePrice: Number(product.basePrice ?? 0),
              features: [
                product.name || `${type} ${coverage}`,
                `Min Coverage: ₹${Number(product.minCoverage ?? 0).toLocaleString()}`,
                `Max Coverage: ₹${Number(product.maxCoverage ?? 0).toLocaleString()}`,
              ],
            };

            // Track extra coverage levels not present in the hardcoded list
            const hardcodedLevels = coverageLevels[type] || [];
            if (!hardcodedLevels.includes(coverage)) {
              if (!newCoverageLevels[type]) newCoverageLevels[type] = [];
              if (!newCoverageLevels[type].includes(coverage)) newCoverageLevels[type].push(coverage);
            }
          }

          return next;
        });

        // Update extra UI options (additive)
        setExtraInsuranceTypes(Array.from(newTypes.values()));
        setExtraCoverageLevels(newCoverageLevels);
        setLoading(false);
      } catch (err) {
        console.error('Error loading products:', err);
        // Use defaults on error (existing functionality)
        setCoverageDetails(defaultCoverageDetails);
        setExtraInsuranceTypes([]);
        setExtraCoverageLevels({});
        setLoading(false);
      }
    };
    
    loadProducts();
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

  const selectedDetails = coverageDetails?.[formData.insuranceType]?.[formData.coverage];
  const selectedBasePrice = Number(selectedDetails?.basePrice || 0);
  const maxSumAssured = selectedBasePrice > 0 ? selectedBasePrice * 10 : 0;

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
          {[...insuranceTypes, ...extraInsuranceTypes].map(type => (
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...
              (coverageLevels[formData.insuranceType] || []),
              ...(extraCoverageLevels[formData.insuranceType] || []),
            ].filter((v, i, arr) => arr.indexOf(v) === i).map(level => {
              const details = coverageDetails[formData.insuranceType]?.[level];
              return (
                <div
                  key={level}
                  onClick={() => handleCoverage(level)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all duration-200 hover:shadow-md ${
                    formData.coverage === level
                      ? 'border-emerald-600 bg-emerald-50 shadow-md'
                      : 'border-slate-200 hover:border-emerald-300 bg-white'
                  }`}
                >
                  <p className="font-semibold text-slate-900 capitalize mb-3">{level} Plan</p>
                  
                  {details ? (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-slate-800">{details.name}</h4>
                      <ul className="space-y-1.5">
                        {details.features?.map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-xs text-slate-700">
                            <span className="text-emerald-600 font-bold mt-0.5 flex-shrink-0">✓</span>
                            <span>{feature}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 italic">Loading details...</p>
                  )}
                </div>
              );
            })}
          </div>
          {errors.coverage && <p className="text-red-600 text-xs mt-2 font-medium">{errors.coverage}</p>}
        </div>
      )}

      {/* Coverage Details Card - Removed as details now shown inline in coverage selection */}

      {/* Sum Assured */}
      <div>
        <label className="block text-sm font-semibold text-slate-900 mb-2">Sum Assured (₹) *</label>
        <input
          type="number"
          value={formData.sumAssured}
          onChange={(e) => {
            const raw = e.target.value;
            const numericValue = Number(raw);

            if (!raw) {
              setFormData(prev => ({ ...prev, sumAssured: '' }));
              return;
            }

            if (Number.isNaN(numericValue)) {
              return;
            }

            if (maxSumAssured > 0 && numericValue > maxSumAssured) {
              alert(`Sum Assured cannot be more than 10x the base price.\n\nBase Price: ₹${selectedBasePrice.toLocaleString()}\nMax Allowed Sum Assured: ₹${maxSumAssured.toLocaleString()}`);
              setFormData(prev => ({ ...prev, sumAssured: String(maxSumAssured) }));
              return;
            }

            setFormData(prev => ({ ...prev, sumAssured: raw }));
          }}
          max={maxSumAssured > 0 ? maxSumAssured : undefined}
          className={`w-full px-4 py-2.5 rounded-lg border text-sm transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 ${
            errors.sumAssured ? 'border-red-300 bg-red-50' : 'border-slate-200 bg-white hover:border-slate-300'
          }`}
          placeholder="Amount of coverage needed"
        />
        {maxSumAssured > 0 && (
          <p className="text-xs text-slate-500 mt-2">
            Max allowed based on base price: ₹{maxSumAssured.toLocaleString()}
          </p>
        )}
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
