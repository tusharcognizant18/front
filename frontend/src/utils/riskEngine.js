// Risk Scoring & Rule Engine Module
// Calculates risk scores and applies underwriting rules

/**
 * Calculate age from date of birth
 */
export const calculateAge = (dob) => {
  if (!dob) return null;
  const today = new Date();
  const birthDate = new Date(dob);
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  return age;
};

/**
 * Calculate base risk score (0-100) based on age
 */
const assessAgeRisk = (age) => {
  if (!age) return 20; // Default if age unknown
  if (age < 18) return 50; // Too young
  if (age < 25) return 35; // Young adult
  if (age < 40) return 15; // Optimal age
  if (age < 60) return 25; // Middle age
  if (age < 75) return 40; // Senior
  return 70; // Very senior
};

/**
 * Assess health risk based on medical conditions
 */
const assessHealthRisk = (medicalHistory, preExistingConditions, currentMedications) => {
  let score = 0;

  if (!medicalHistory && !preExistingConditions) {
    return 5; // Excellent health
  }

  // Pre-existing conditions assessment
  if (preExistingConditions) {
    const conditions = preExistingConditions.toLowerCase();
    
    if (conditions.includes('diabetes')) score += 20;
    if (conditions.includes('hypertension') || conditions.includes('high blood pressure')) score += 15;
    if (conditions.includes('heart') || conditions.includes('cardiac')) score += 30;
    if (conditions.includes('cancer')) score += 35;
    if (conditions.includes('stroke')) score += 25;
    if (conditions.includes('asthma')) score += 10;
    if (conditions.includes('kidney')) score += 20;
    if (conditions.includes('liver')) score += 20;
  }

  // Medical history assessment
  if (medicalHistory) {
    const history = medicalHistory.toLowerCase();
    
    if (history.includes('surgery')) score += 5;
    if (history.includes('hospitalization')) score += 10;
    if (history.includes('chronic')) score += 15;
  }

  // Current medications assessment
  if (currentMedications) {
    const meds = currentMedications.toLowerCase().split(',').length;
    score += Math.min(meds * 3, 15); // Up to 15 points for multiple medications
  }

  return Math.min(score, 50); // Cap at 50
};

/**
 * Assess lifestyle risk
 */
const assessLifestyleRisk = (applicationType) => {
  // For insurance types, assess risk
  const type = applicationType?.toLowerCase();
  
  if (type === 'motor') return 20; // Motor insurance inherently risky
  if (type === 'life') return 15; // Moderate risk
  if (type === 'health') return 10; // Lower for health
  
  return 15; // Default
};

/**
 * Assess claim history risk (simulated)
 */
const assessClaimHistoryRisk = (customerId) => {
  // In production, this would query claim history from database
  // For now, generate consistent score based on customer ID
  const hash = customerId.toString().split('').reduce((a, b) => a + b.charCodeAt(0), 0);
  return (hash % 20); // 0-20 points
};

/**
 * Calculate comprehensive risk score based on insurance type and application data
 */
export const calculateRiskScore = (applicationData, customerData) => {
  const { productType } = applicationData;
  
  // Route to type-specific risk calculation
  if (productType === 'motor') {
    return calculateMotorRiskScore(applicationData, customerData);
  } else if (productType === 'health') {
    return calculateHealthRiskScore(applicationData, customerData);
  } else if (productType === 'life') {
    return calculateLifeRiskScore(applicationData, customerData);
  }
  
  // Fallback
  return calculateGeneralRiskScore(applicationData, customerData);
};

/**
 * Calculate Motor Insurance Risk Score
 */
const calculateMotorRiskScore = (applicationData, customerData) => {
  const {
    driverAge,
    drivingExperience,
    licenseType,
    vehicleAge,
    vehicleCC,
    vehicleLocation,
    claimFrequency,
    drivingHistory
  } = applicationData;

  let score = 0;
  const components = {};

  // 1. Driver Age Risk (25%)
  const driverAgeNum = parseInt(driverAge) || 0;
  let driverAgeRisk = 0;
  if (driverAgeNum < 20) driverAgeRisk = 40;
  else if (driverAgeNum < 25) driverAgeRisk = 30;
  else if (driverAgeNum < 35) driverAgeRisk = 15;
  else if (driverAgeNum < 50) driverAgeRisk = 20;
  else if (driverAgeNum < 60) driverAgeRisk = 25;
  else driverAgeRisk = 35;
  components.driverAgeRisk = driverAgeRisk;
  score += driverAgeRisk * 0.25;

  // 2. Driving Experience Risk (20%)
  const expYears = parseInt(drivingExperience) || 0;
  let expRisk = 0;
  if (expYears < 1) expRisk = 45;
  else if (expYears < 2) expRisk = 35;
  else if (expYears < 5) expRisk = 25;
  else if (expYears < 10) expRisk = 15;
  else expRisk = 5;
  components.drivingExperienceRisk = expRisk;
  score += expRisk * 0.20;

  // 3. License Type Risk (10%)
  let licenseRisk = 15;
  if (licenseType === '2-wheeler') licenseRisk = 30;
  else if (licenseType === '4-wheeler') licenseRisk = 15;
  else if (licenseType === 'commercial') licenseRisk = 25;
  components.licenseTypeRisk = licenseRisk;
  score += licenseRisk * 0.10;

  // 4. Vehicle Age Risk (12%)
  const vAge = parseInt(vehicleAge) || 0;
  let vehicleAgeRisk = 0;
  if (vAge < 1) vehicleAgeRisk = 10;
  else if (vAge < 3) vehicleAgeRisk = 12;
  else if (vAge < 7) vehicleAgeRisk = 18;
  else if (vAge < 10) vehicleAgeRisk = 25;
  else vAge < 15 ? (vehicleAgeRisk = 30) : (vehicleAgeRisk = 35);
  components.vehicleAgeRisk = vehicleAgeRisk;
  score += vehicleAgeRisk * 0.12;

  // 5. Engine CC Risk (8%)
  const cc = parseInt(vehicleCC) || 0;
  let ccRisk = 0;
  if (cc < 500) ccRisk = 10;
  else if (cc < 1000) ccRisk = 15;
  else if (cc < 1500) ccRisk = 20;
  else ccRisk = 30;
  components.engineCCRisk = ccRisk;
  score += ccRisk * 0.08;

  // 6. Claim Frequency Risk (15%)
  const claims = parseInt(claimFrequency) || 0;
  let claimRisk = 0;
  if (claims === 0) claimRisk = 10; // Good NCB
  else if (claims === 1) claimRisk = 20;
  else if (claims === 2) claimRisk = 35;
  else claimRisk = 50; // Multiple claims = high risk
  components.claimFrequencyRisk = claimRisk;
  score += claimRisk * 0.15;

  // 7. Location Risk (10%)
  let locationRisk = 15;
  if (vehicleLocation === 'Zone A') locationRisk = 35; // High traffic urban - INCREASED
  else if (vehicleLocation === 'Zone B') locationRisk = 10; // Rural/low traffic
  components.locationRisk = locationRisk;
  score += locationRisk * 0.10;

  // Driving History Quality - SIGNIFICANT IMPACT
  let historyPenalty = 0;
  if (drivingHistory) {
    const history = drivingHistory.toLowerCase();
    if (history.includes('accident')) historyPenalty += 15;
    if (history.includes('violation') || history.includes('fine')) historyPenalty += 12;
    if (history.includes('drunk') || history.includes('dui')) historyPenalty += 25;
  }
  components.drivingHistoryPenalty = historyPenalty;
  score += historyPenalty;

  // COMORBIDITY MULTIPLIER for Motor Insurance
  let motorMultiplier = 1.0;
  if (driverAgeNum < 25 && claims > 0) {
    motorMultiplier = 1.20; // Young + claims = extra risk
  } else if (vAge > 15 && claims > 1) {
    motorMultiplier = 1.15; // Old vehicle + multiple claims
  } else if (cc > 1500 && driverAgeNum < 30) {
    motorMultiplier = 1.10; // High-powered vehicle + young driver
  }
  
  components.motorMultiplier = motorMultiplier;
  score = score * motorMultiplier;

  const finalMotorScore = Math.min(100, Math.round(score));

  return {
    score: finalMotorScore,
    components,
    insuranceType: 'motor',
    riskCategory: finalMotorScore < 40 ? 'LOW' : finalMotorScore < 70 ? 'MODERATE' : 'HIGH'
  };
};

/**
 * Calculate Health Insurance Risk Score - REALISTIC INSURANCE MODEL
 */
const calculateHealthRiskScore = (applicationData, customerData) => {
  const {
    weight,
    height,
    bmi,
    age,
    lifestyleHabits,
    medicalHistory,
    preExistingConditions,
    currentMedications,
    tobaccoUse
  } = applicationData;

  const { dob } = customerData;
  const userAge = age || calculateAge(dob);

  let score = 0;
  const components = {};

  // 1. Age Risk (18%) - REAL INSURANCE WEIGHTS
  let ageRisk = 0;
  if (!userAge) ageRisk = 20;
  else if (userAge < 18) ageRisk = 60;
  else if (userAge < 25) ageRisk = 35;
  else if (userAge < 35) ageRisk = 15;
  else if (userAge < 45) ageRisk = 18;
  else if (userAge < 55) ageRisk = 28;
  else if (userAge < 65) ageRisk = 45;
  else if (userAge < 75) ageRisk = 65;
  else ageRisk = 85; // Age 75+ is very high risk
  
  components.ageRisk = ageRisk;
  score += ageRisk * 0.18;

  // 2. BMI Risk (22%) - HEALTH INDICATOR
  let bmiRisk = 0;
  const bmiValue = parseFloat(bmi) || 0;
  let bmiStatus = "normal";
  
  if (bmiValue < 18.5) {
    bmiRisk = 25; // Underweight - malnutrition risk
    bmiStatus = "underweight";
  }
  else if (bmiValue < 25) {
    bmiRisk = 5; // Healthy weight - best
    bmiStatus = "healthy";
  }
  else if (bmiValue < 30) {
    bmiRisk = 20; // Overweight - metabolic risk
    bmiStatus = "overweight";
  }
  else if (bmiValue < 35) {
    bmiRisk = 35; // Obese Class 1 - multiple complications
    bmiStatus = "obese1";
  }
  else {
    bmiRisk = 50; // Obese Class 2+ - critical risk
    bmiStatus = "obese2";
  }
  
  components.bmiRisk = bmiRisk;
  components.bmiStatus = bmiStatus;
  score += bmiRisk * 0.22;

  // 3. Pre-existing Conditions Risk (30%) - BIGGEST FACTOR IN HEALTH
  let conditionRisk = 0;
  let conditionCount = 0;
  
  if (preExistingConditions) {
    const conditions = preExistingConditions.toLowerCase();
    
    // Critical conditions
    if (conditions.includes('cancer')) { conditionRisk += 45; conditionCount++; }
    if (conditions.includes('heart') || conditions.includes('cardiac')) { conditionRisk += 40; conditionCount++; }
    if (conditions.includes('stroke')) { conditionRisk += 35; conditionCount++; }
    if (conditions.includes('kidney')) { conditionRisk += 35; conditionCount++; }
    if (conditions.includes('liver')) { conditionRisk += 30; conditionCount++; }
    
    // Serious conditions
    if (conditions.includes('diabetes')) { conditionRisk += 28; conditionCount++; }
    if (conditions.includes('hypertension') || conditions.includes('high blood pressure')) { conditionRisk += 25; conditionCount++; }
    if (conditions.includes('asthma')) { conditionRisk += 18; conditionCount++; }
    
    // Multiple condition penalty - compounds risk
    if (conditionCount > 1) {
      conditionRisk += (conditionCount - 1) * 10; // Extra 10 points per additional condition
    }
    
    conditionRisk = Math.min(conditionRisk, 60); // Cap at 60 (higher than before)
  }
  
  components.preExistingConditionsRisk = conditionRisk;
  components.conditionCount = conditionCount;
  score += conditionRisk * 0.30;

  // 4. Tobacco & Lifestyle Risk (15%)
  let lifestyleRisk = 0;
  
  // Tobacco Use is CRITICAL for health
  if (tobaccoUse) {
    lifestyleRisk += 35; // Tobacco users have 2-3x higher health risk
  }
  
  // Additional lifestyle factors if provided
  if (lifestyleHabits) {
    const habits = lifestyleHabits.toLowerCase();
    if (habits.includes('smoker') || habits.includes('smoking')) lifestyleRisk += 20;
    if (habits.includes('alcohol') || habits.includes('drink')) lifestyleRisk += 15;
    if (habits.includes('sedentary') || habits.includes('inactive')) lifestyleRisk += 12;
  }
  
  lifestyleRisk = Math.min(lifestyleRisk, 45);
  components.lifestyleRisk = lifestyleRisk;
  components.tobaccoUse = tobaccoUse;
  score += lifestyleRisk * 0.15;

  // 5. Medical History & Medications Risk (15%)
  let historyRisk = 0;
  
  if (medicalHistory) {
    const history = medicalHistory.toLowerCase();
    
    if (history.includes('stroke')) historyRisk += 15;
    if (history.includes('surgery')) historyRisk += 8;
    if (history.includes('hospitalization')) historyRisk += 12;
    if (history.includes('bypass')) historyRisk += 20;
    if (history.includes('chronic')) historyRisk += 18;
  }
  
  // Medications indicate health complexity
  if (currentMedications) {
    const medCount = currentMedications.toLowerCase().split(',').length;
    if (medCount <= 1) historyRisk += 3;
    else if (medCount <= 3) historyRisk += 8;
    else if (medCount <= 6) historyRisk += 15;
    else historyRisk += 22; // Complex medical management needed
  }
  
  historyRisk = Math.min(historyRisk, 50);
  components.medicalHistoryRisk = historyRisk;
  score += historyRisk * 0.15;

  // COMORBIDITY MULTIPLIER - Multiple health issues compound
  // If multiple conditions + age > 60 + tobacco = significantly higher risk
  let multiplier = 1.0;
  if (conditionCount >= 2 && userAge > 60 && tobaccoUse) {
    multiplier = 1.35; // 35% higher risk for complex cases
  } else if (conditionCount >= 2 && userAge > 60) {
    multiplier = 1.20;
  } else if (conditionCount >= 3) {
    multiplier = 1.25;
  }
  
  components.comorbidityMultiplier = multiplier;
  score = score * multiplier;

  const finalScore = Math.min(100, Math.round(score));

  return {
    score: finalScore,
    components,
    insuranceType: 'health',
    bmi: bmiValue,
    age: userAge,
    riskCategory: finalScore < 40 ? 'LOW' : finalScore < 70 ? 'MODERATE' : 'HIGH'
  };
};

/**
 * Calculate Life Insurance Risk Score
 */
const calculateLifeRiskScore = (applicationData, customerData) => {
  const {
    occupation,
    familyHistory,
    tobaccoUse,
    sumAssured,
    monthlyIncome,
    age,
    medicalHistory,
    preExistingConditions
  } = applicationData;

  const { dob } = customerData;
  const userAge = age || calculateAge(dob);

  let score = 0;
  const components = {};

  // 1. Age Risk (18%) - INCREASED WEIGHT
  let ageRisk = 0;
  if (userAge < 25) ageRisk = 20;
  else if (userAge < 40) ageRisk = 10;
  else if (userAge < 55) ageRisk = 25;
  else if (userAge < 65) ageRisk = 40;
  else if (userAge < 75) ageRisk = 60;
  else ageRisk = 85; // 75+ is CRITICAL
  components.ageRisk = ageRisk;
  score += ageRisk * 0.18;

  // 2. Tobacco Use Risk (22%) - INCREASED WEIGHT & IMPACT
  let tobaccoRisk = 0;
  if (tobaccoUse === 'true' || tobaccoUse === true) {
    tobaccoRisk = 50; // Major risk factor for life insurance
  } else if (tobaccoUse === 'false' || tobaccoUse === false) {
    tobaccoRisk = 5;
  } else {
    tobaccoRisk = 5; // Default to non-smoker if unclear
  }
  components.tobaccoRisk = tobaccoRisk;
  score += tobaccoRisk * 0.22;

  // 3. Family History Risk (18%) - INCREASED WEIGHT
  let familyRisk = 0;
  if (familyHistory) {
    const history = familyHistory.toLowerCase();
    if (history.includes('early heart disease') || history.includes('early death') || history.includes('family died young')) familyRisk = 50;
    else if (history.includes('heart disease') || history.includes('cardiac')) familyRisk = 35;
    else if (history.includes('cancer')) familyRisk = 40;
    else if (history.includes('diabetes')) familyRisk = 25;
    else if (history.includes('stroke')) familyRisk = 30;
    else familyRisk = 15;
  }
  components.familyHistoryRisk = familyRisk;
  score += familyRisk * 0.18;

  // 4. Occupation Risk (17%) - INCREASED WEIGHT
  let occupationRisk = 10;
  if (occupation) {
    const occ = occupation.toLowerCase();
    if (occ.includes('pilot') || occ.includes('mining') || occ.includes('construction')) occupationRisk = 50; // Extremely hazardous
    else if (occ.includes('military') || occ.includes('law enforcement') || occ.includes('police')) occupationRisk = 35;
    else if (occ.includes('driver') || occ.includes('delivery') || occ.includes('taxi')) occupationRisk = 28;
    else if (occ.includes('factory') || occ.includes('manual')) occupationRisk = 20;
    else if (occ.includes('office') || occ.includes('software') || occ.includes('engineer')) occupationRisk = 5;
    else occupationRisk = 12;
  }
  components.occupationRisk = occupationRisk;
  score += occupationRisk * 0.17;

  // 5. Income vs Sum Assured Risk (18%) - INCREASED WEIGHT
  let incomeRisk = 0;
  const income = parseInt(monthlyIncome) || 0;
  const cover = parseInt(sumAssured) || 0;
  if (income > 0 && cover > 0) {
    const incomeToRatio = cover / (income * 12);
    if (incomeToRatio > 100) incomeRisk = 50; // Unrealistic coverage
    else if (incomeToRatio > 50) incomeRisk = 40; // Too much coverage
    else if (incomeToRatio > 20) incomeRisk = 30;
    else if (incomeToRatio > 10) incomeRisk = 15;
    else incomeRisk = 5;
  }
  components.incomeRisk = incomeRisk;
  score += incomeRisk * 0.18;

  // 6. Medical History & Conditions Risk (15%)
  let medicalRisk = 0;
  let conditionCount = 0;
  
  if (preExistingConditions) {
    const conditions = preExistingConditions.toLowerCase();
    if (conditions.includes('cancer')) { medicalRisk += 50; conditionCount++; }
    if (conditions.includes('heart') || conditions.includes('cardiac')) { medicalRisk += 45; conditionCount++; }
    if (conditions.includes('stroke')) { medicalRisk += 40; conditionCount++; }
    if (conditions.includes('diabetes')) { medicalRisk += 30; conditionCount++; }
    if (conditions.includes('hypertension') || conditions.includes('blood pressure')) { medicalRisk += 25; conditionCount++; }
    if (conditions.includes('kidney')) { medicalRisk += 35; conditionCount++; }
    if (conditions.includes('liver')) { medicalRisk += 35; conditionCount++; }
    
    // Multiple conditions compound risk
    if (conditionCount > 1) {
      medicalRisk += (conditionCount - 1) * 15;
    }
  }
  
  if (medicalHistory) {
    const history = medicalHistory.toLowerCase();
    if (history.includes('bypass')) medicalRisk += 20;
    if (history.includes('surgery')) medicalRisk += 10;
    if (history.includes('hospitalization')) medicalRisk += 15;
  }
  
  medicalRisk = Math.min(medicalRisk, 60); // Cap at 60
  components.medicalHistoryRisk = medicalRisk;
  score += medicalRisk * 0.15;

  // COMORBIDITY MULTIPLIER for Life Insurance
  let multiplier = 1.0;
  if (conditionCount >= 2 && userAge > 60 && (tobaccoUse === 'true' || tobaccoUse === true)) {
    multiplier = 1.30;
  } else if (conditionCount >= 2 && userAge > 60) {
    multiplier = 1.20;
  } else if (conditionCount >= 3) {
    multiplier = 1.25;
  } else if (userAge > 70 && (tobaccoUse === 'true' || tobaccoUse === true)) {
    multiplier = 1.15;
  }
  
  components.comorbidityMultiplier = multiplier;
  score = score * multiplier;

  const finalScore = Math.min(100, Math.round(score));

  return {
    score: finalScore,
    components,
    insuranceType: 'life',
    age: userAge,
    riskCategory: finalScore < 40 ? 'LOW' : finalScore < 70 ? 'MODERATE' : 'HIGH'
  };
};

/**
 * Calculate General Risk Score (Fallback)
 */
const calculateGeneralRiskScore = (applicationData, customerData) => {
  const {
    productType,
    medicalHistory,
    preExistingConditions,
    currentMedications,
  } = applicationData;

  const { dob, id: customerId } = customerData;

  const age = calculateAge(dob);
  const ageRisk = assessAgeRisk(age);
  const healthRisk = assessHealthRisk(medicalHistory, preExistingConditions, currentMedications);
  const lifestyleRisk = assessLifestyleRisk(productType);
  const claimHistoryRisk = assessClaimHistoryRisk(customerId);

  // Weighted calculation
  const totalRisk = (
    ageRisk * 0.25 +
    healthRisk * 0.35 +
    lifestyleRisk * 0.20 +
    claimHistoryRisk * 0.20
  );

  return {
    score: Math.round(totalRisk),
    components: {
      ageRisk,
      healthRisk,
      lifestyleRisk,
      claimHistoryRisk
    },
    age
  };
};

/**
 * Risk Assessment Rules Engine
 * DYNAMIC RULES - Uses database rules from underwriter_rules table
 *
 * @param {number} riskScore - The calculated risk score (0-100)
 * @param {number} age - Applicant's age
 * @param {object} applicationData - Application details including productType
 * @param {array} dbRules - Rules array from database (underwriter_rules table)
 * @returns {object} Assessment result with decision, reason, rules applied, etc.
 */
export const applyUnderwritingRules = (riskScore, age, applicationData, dbRules = []) => {
  const rulesApplied = [];
  const exclusions = [];
  const limits = {};

  // Get product type from application data
  const productType = (applicationData?.productType || applicationData?.insuranceType || 'health').toLowerCase();

  // Filter rules for this product type
  const productRules = dbRules.filter(rule =>
    !rule.productType || rule.productType.toLowerCase() === productType
  );

  // Sort rules by scoreMin to ensure proper matching order
  const sortedRules = [...productRules].sort((a, b) => (a.scoreMin || 0) - (b.scoreMin || 0));

  // Check age limits from rules first
  if (age !== null && age !== undefined) {
    // Find any rule with age limit
    const ruleWithAgeLimit = sortedRules.find(rule => rule.ageLimit && age > rule.ageLimit);
    if (ruleWithAgeLimit) {
      rulesApplied.push('AGE_LIMIT_EXCEEDED');
      return {
        result: 'REVIEW_REQUIRED',
        reason: `Applicant age (${age}) exceeds age limit (${ruleWithAgeLimit.ageLimit}) for ${productType} insurance.`,
        rules: rulesApplied,
        exclusions,
        limits: { coverage: 'LIMITED', premiumFactor: 1.5 }
      };
    }

    // Under 18 check
    if (age < 18) {
      rulesApplied.push('UNDER_MINIMUM_AGE');
      return {
        result: 'DECLINED',
        reason: 'Applicant is under minimum age requirement (18)',
        rules: rulesApplied,
        exclusions,
        limits
      };
    }
  }

  // Find matching rule based on risk score range
  const matchingRule = sortedRules.find(rule => {
    const scoreMin = rule.scoreMin ?? 0;
    const scoreMax = rule.scoreMax ?? 100;
    return riskScore >= scoreMin && riskScore <= scoreMax;
  });

  if (matchingRule) {
    // Parse premium factor from rule
    let premiumFactor = 1.0;
    if (matchingRule.premium) {
      const premiumStr = matchingRule.premium.toString();
      const match = premiumStr.match(/([+-]?\d+(?:\.\d+)?)/);
      if (match) {
        if (premiumStr.includes('%')) {
          // Format: "+10%" or "-5%"
          premiumFactor = 1 + (parseFloat(match[1]) / 100);
        } else {
          // Format: "1.1" or "0.9"
          premiumFactor = parseFloat(match[1]);
          if (premiumFactor === 0) premiumFactor = 1.0;
        }
      }
    }

    // Build rules label
    rulesApplied.push(matchingRule.label || `RULE_${matchingRule.id}`);

    // Set limits based on decision
    const decision = matchingRule.decision || 'APPROVED';
    limits.coverage = decision === 'DECLINED' ? 'NONE' :
                      decision === 'REVIEW_REQUIRED' ? 'LIMITED' : 'STANDARD';
    limits.premiumFactor = premiumFactor;

    // Add exclusions for high risk scores
    if (riskScore > 70) {
      exclusions.push('Pre-existing conditions (waiting period applies)');
      exclusions.push('High-risk activities');
    }

    // Check maxRiskScore from rule
    if (matchingRule.maxRiskScore && riskScore > matchingRule.maxRiskScore) {
      return {
        result: 'REVIEW_REQUIRED',
        reason: `Risk score (${riskScore}) exceeds maximum threshold (${matchingRule.maxRiskScore}). Manual review required.`,
        rules: rulesApplied,
        exclusions,
        limits
      };
    }

    return {
      result: decision,
      reason: matchingRule.label || `Assessment: ${decision} based on risk score ${riskScore}`,
      rules: rulesApplied,
      exclusions,
      limits
    };
  }

  // NO MATCHING RULE FOUND - Return REVIEW_REQUIRED (not hardcoded decision)
  rulesApplied.push('NO_MATCHING_RULE');
  return {
    result: 'REVIEW_REQUIRED',
    reason: `No matching rule found for risk score ${riskScore} and product type ${productType}. Manual review required.`,
    rules: rulesApplied,
    exclusions,
    limits: { coverage: 'STANDARD', premiumFactor: 1.0 }
  };
};

/**
 * Calculate premium based on base amount, risk score, and coverage
 */
export const calculatePremium = (basePremium, riskScore, coverageLevel = 'standard') => {
  // Base assessment
  const assessment = applyUnderwritingRules(riskScore, 0, {});
  const premiumFactor = assessment.limits.premiumFactor || 1.0;

  // Coverage multiplier
  const coverageMultiplier = {
    'basic': 0.8,
    'standard': 1.0,
    'premium': 1.5
  }[coverageLevel?.toLowerCase()] || 1.0;

  const finalPremium = Math.round(basePremium * premiumFactor * coverageMultiplier);

  return {
    basePremium,
    riskFactor: premiumFactor,
    coverageMultiplier,
    finalPremium,
    breakdown: {
      base: basePremium,
      riskAdjustment: Math.round(basePremium * (premiumFactor - 1)),
      coverageAdjustment: Math.round(basePremium * (coverageMultiplier - 1)),
      total: finalPremium
    }
  };
};

/**
 * Create Risk Assessment Record
 */
export const createRiskAssessment = (applicationData, customerData) => {
  const riskCalculation = calculateRiskScore(applicationData, customerData);
  const assessment = applyUnderwritingRules(riskCalculation.score, riskCalculation.age, applicationData);

  return {
    id: `RA-${Date.now()}`,
    customerId: customerData.id,
    applicationId: applicationData.id,
    riskScore: riskCalculation.score,
    riskComponents: riskCalculation.components,
    rulesApplied: assessment.rules,
    exclusions: assessment.exclusions,
    coverageLimits: assessment.limits,
    result: assessment.result,
    reason: assessment.reason,
    assessmentDate: new Date().toISOString().split('T')[0],
    assessedBy: 'AUTOMATED_SYSTEM',
    status: 'COMPLETED'
  };
};

/**
 * Create Underwriting Decision
 */
export const createUnderwritingDecision = (riskAssessment, customerId) => {
  return {
    id: `UD-${Date.now()}`,
    customerId,
    assessmentId: riskAssessment.id,
    status: riskAssessment.result === 'APPROVED' ? 'APPROVED' : 
            riskAssessment.result === 'DECLINED' ? 'DECLINED' : 'PENDING_REVIEW',
    decisionDate: new Date().toISOString().split('T')[0],
    decisionReason: riskAssessment.reason,
    reviewRequired: riskAssessment.result === 'REVIEW_REQUIRED',
    createdAt: new Date().toISOString()
  };
};

/**
 * Generate Policy Document from Approved Application
 * Creates policy record with all coverage details and premium
 */
export const generatePolicy = (applicationData, riskAssessment, premiumCalculation) => {
  const today = new Date();
  const startDate = today.toISOString().split('T')[0];
  
  // Calculate end date (12 months from start)
  const endDate = new Date(today.setFullYear(today.getFullYear() + 1));
  const endDateStr = endDate.toISOString().split('T')[0];
  
  // Calculate renewal date (11 months from start, reminder before expiry)
  const renewalDate = new Date(today.setMonth(today.getMonth() + 11));
  const renewalDateStr = renewalDate.toISOString().split('T')[0];

  return {
    id: `POL-${Date.now()}`,
    applicationId: applicationData.id,
    customerId: applicationData.customerId,
    productType: applicationData.productType,
    insuranceType: applicationData.insuranceType,
    coverage: applicationData.coverage,
    coverageAmount: riskAssessment.coverageLimits?.maxCoverage || 500000,
    premium: premiumCalculation.basePremium,  // Use basePremium (before tax), not finalPremium
    basePremium: premiumCalculation.basePremium,
    riskFactor: premiumCalculation.riskFactor,
    coverageMultiplier: premiumCalculation.coverageMultiplier,
    startDate: startDate,
    endDate: endDateStr,
    renewalDate: renewalDateStr,
    status: 'ACTIVE',
    riskScore: riskAssessment.riskScore,
    exclusions: riskAssessment.exclusions || [],
    termsAccepted: true,
    issuedDate: new Date().toISOString().split('T')[0],
    issueBy: 'UNDERWRITING_SYSTEM',
    createdAt: new Date().toISOString()
  };
};

/**
 * Create Premium Payment Record
 * Tracks payment status and schedule for the policy
 * IMPORTANT: Tax and FinalAmount MUST be calculated from basePremium (the underwriter-approved amount)
 */
export const createPremiumPayment = (policyData) => {
  // Use basePremium as the approved premium amount
  const basePremium = policyData.basePremium || policyData.premium || 0;
  const taxAmount = Math.round(basePremium * 0.18); // 18% tax on approved amount
  const finalAmount = basePremium + taxAmount;
  
  return {
    // IMPORTANT: id is generated by the Payment service
    policyId: policyData.id,
    customerId: policyData.customerId,
    amount: basePremium,
    basePremium: basePremium,
    taxAmount: taxAmount,
    finalAmount: finalAmount,
    status: 'UNPAID',
    dueDate: policyData.startDate,
  };
};

/**
 * Generate Risk Report for Analytics
 * Creates monthly/quarterly reports on risk metrics
 */
export const generateRiskReport = (applications, policies, metrics = {}) => {
  const now = new Date();
  const reportMonth = now.toLocaleString('default', { month: 'long', year: 'numeric' });
  
  // Calculate metrics
  const totalApplications = applications.length;
  const approvedCount = applications.filter(a => a.status === 'approved').length;
  const rejectedCount = applications.filter(a => a.status === 'rejected').length;
  const pendingCount = applications.filter(a => a.status === 'pending').length;
  const averageRiskScore = applications.length > 0 
    ? (applications.reduce((sum, a) => sum + (a.riskScore || 0), 0) / applications.length).toFixed(2)
    : 0;
  
  const lowRisk = applications.filter(a => a.riskScore < 40).length;
  const mediumRisk = applications.filter(a => a.riskScore >= 40 && a.riskScore < 70).length;
  const highRisk = applications.filter(a => a.riskScore >= 70).length;
  
  const approvalRate = totalApplications > 0 
    ? ((approvedCount / totalApplications) * 100).toFixed(2)
    : 0;

  return {
    id: `RPT-${Date.now()}`,
    month: reportMonth,
    metrics: {
      totalApplications,
      approvedCount,
      rejectedCount,
      pendingCount,
      averageRiskScore,
      approvalRate: `${approvalRate}%`,
      lowRiskCount: lowRisk,
      mediumRiskCount: mediumRisk,
      highRiskCount: highRisk,
      activePolicies: policies.filter(p => p.status === 'ACTIVE').length,
      totalCoverageAmount: policies.reduce((sum, p) => sum + (p.coverageAmount || 0), 0),
      totalPremiumCollected: policies.reduce((sum, p) => sum + (p.premium || 0), 0),
    },
    riskDistribution: {
      low: lowRisk,
      medium: mediumRisk,
      high: highRisk
    },
    statusDistribution: {
      approved: approvedCount,
      rejected: rejectedCount,
      pending: pendingCount
    },
    fraudFlags: [],
    recommendations: generateRecommendations(averageRiskScore, approvalRate, highRisk),
    generatedDate: new Date().toISOString().split('T')[0],
    generatedBy: 'ANALYTICS_ENGINE'
  };
};

/**
 * Generate recommendations based on current metrics
 */
const generateRecommendations = (avgRisk, approvalRate, highRiskCount) => {
  const recommendations = [];
  
  if (parseFloat(avgRisk) > 60) {
    recommendations.push('High average risk detected. Consider stricter underwriting rules.');
  }
  if (parseFloat(approvalRate) > 80) {
    recommendations.push('Approval rate is very high. Review underwriting criteria.');
  }
  if (highRiskCount > 20) {
    recommendations.push('High number of high-risk profiles. Consider enhanced due diligence.');
  }
  if (parseFloat(approvalRate) < 30) {
    recommendations.push('Low approval rate. Consider if rules are too strict.');
  }
  
  if (recommendations.length === 0) {
    recommendations.push('Portfolio metrics are within acceptable ranges.');
  }
  
  return recommendations;
};

/**
 * Flag High-Risk Profile for Manual Review
 * Creates alert for underwriter to manually review
 */
export const flagHighRiskProfile = (applicationData, riskAssessment, reason) => {
  return {
    id: `FLAG-${Date.now()}`,
    applicationId: applicationData.id,
    customerId: applicationData.customerId,
    riskScore: riskAssessment.riskScore,
    flagReason: reason,
    flagType: riskAssessment.riskScore > 85 ? 'CRITICAL' : 'HIGH_RISK',
    priority: riskAssessment.riskScore > 85 ? 'URGENT' : 'HIGH',
    status: 'PENDING',
    assignedTo: null,
    flaggedDate: new Date().toISOString().split('T')[0],
    createdAt: new Date().toISOString()
  };
};

export default {
  calculateAge,
  calculateRiskScore,
  applyUnderwritingRules,
  calculatePremium,
  createRiskAssessment,
  createUnderwritingDecision,
  generatePolicy,
  createPremiumPayment,
  generateRiskReport,
  flagHighRiskProfile
};
