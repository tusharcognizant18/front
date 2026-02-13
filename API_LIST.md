# Complete API List - All Services

## SERVICE 1: AUTH SERVICE (Port 8001)
**Base URL:** `http://localhost:8001/api/auth`

1. `POST /api/auth/login` - Login for all users
2. `POST /api/auth/register` - Register new customer
3. `POST /api/auth/switch-role` - Switch role for multi-role users
4. `GET /api/auth/validate` - Validate JWT token
5. `GET /api/auth/user/{userId}` - Get user profile
6. `POST /api/auth/logout` - Logout user

**Total: 6 endpoints**

---

## SERVICE 2: CUSTOMER SERVICE (Port 8002)
**Base URL:** `http://localhost:8002/api/customers`

1. `GET /api/customers` - Get all customers
2. `GET /api/customers/{customerId}` - Get single customer
3. `POST /api/customers` - Create customer
4. `PUT /api/customers/{customerId}` - Update customer
5. `DELETE /api/customers/{customerId}` - Delete customer
6. `GET /api/customers/search?email=` - Search by email
7. `GET /api/customers/{customerId}/documents` - Get customer documents
8. `POST /api/customers/{customerId}/documents` - Upload document

**Total: 8 endpoints**

---

## SERVICE 3: APPLICATION SERVICE (Port 8003)
**Base URL:** `http://localhost:8003/api/applications`

1. `GET /api/applications` - Get all applications
2. `GET /api/applications/{applicationId}` - Get single application
3. `GET /api/applications?customerId=` - Get by customer
4. `POST /api/applications` - Create application
5. `PUT /api/applications/{applicationId}` - Update application
6. `PATCH /api/applications/{applicationId}` - Update application status
7. `GET /api/applications/{applicationId}/history` - Get application history

**Total: 7 endpoints**

---

## SERVICE 4: RISK SERVICE (Port 8004)
**Base URL:** `http://localhost:8004/api/risk`

### Risk Assessment Endpoints
1. `GET /api/riskAssessments` - Get all risk assessments
2. `GET /api/riskAssessments/{assessmentId}` - Get single assessment
3. `GET /api/riskAssessments?customerId=` - Get by customer
4. `POST /api/riskAssessments` - Create risk assessment
5. `PUT /api/riskAssessments/{assessmentId}` - Update assessment
6. `POST /api/risk/calculate` - Calculate risk score
7. `POST /api/risk/applyRules` - Apply underwriter rules

### Underwriter Rules Endpoints
8. `GET /api/underwriterRules` - Get all rules
9. `POST /api/underwriterRules` - Create rule
10. `PUT /api/underwriterRules/{ruleId}` - Update rule
11. `DELETE /api/underwriterRules/{ruleId}` - Delete rule

**Total: 11 endpoints**

---

## SERVICE 5: PRODUCT SERVICE (Port 8005)
**Base URL:** `http://localhost:8005/api/products`

1. `GET /api/products` - Get all products
2. `GET /api/products/{productId}` - Get single product
3. `POST /api/products` - Create product (Admin)
4. `PUT /api/products/{productId}` - Update product (Admin)
5. `DELETE /api/products/{productId}` - Delete product (Admin)

**Total: 5 endpoints**

---

## SERVICE 6: POLICY SERVICE (Port 8006)
**Base URL:** `http://localhost:8006/api/policies`

1. `GET /api/policies` - Get all policies
2. `GET /api/policies/{policyId}` - Get single policy
3. `GET /api/policies?customerId=` - Get by customer
4. `POST /api/policies` - Create policy
5. `PUT /api/policies/{policyId}` - Update policy
6. `DELETE /api/policies/{policyId}` - Cancel policy
7. `GET /api/policies/{policyId}/documents` - Get policy documents
8. `POST /api/policies/{policyId}/endorsements` - Add endorsement

**Total: 8 endpoints**

---

## SERVICE 7: PAYMENT SERVICE (Port 8007)
**Base URL:** `http://localhost:8007/api/premiumPayments`

1. `GET /api/premiumPayments` - Get all payments
2. `GET /api/premiumPayments/{paymentId}` - Get single payment
3. `GET /api/premiumPayments?policyId=` - Get by policy
4. `GET /api/premiumPayments?customerId=` - Get by customer
5. `POST /api/premiumPayments` - Create payment record
6. `PUT /api/premiumPayments/{paymentId}` - Update payment
7. `PUT /api/premiumPayments/{paymentId}/recordPayment` - Record payment (Mark PAID)
8. `GET /api/premiumPayments/{paymentId}/history` - Get payment history
9. `POST /api/refunds` - Initiate refund

**Total: 9 endpoints**

---

## SERVICE 8: UNDERWRITER SERVICE (Port 8008)
**Base URL:** `http://localhost:8008/api/underwriting`

### Underwriting Decisions
1. `GET /api/underwritingDecisions` - Get all decisions
2. `GET /api/underwritingDecisions/{decisionId}` - Get single decision
3. `GET /api/underwritingDecisions?applicationId=` - Get by application
4. `POST /api/underwritingDecisions` - Create decision
5. `PUT /api/underwritingDecisions/{decisionId}` - Update decision

### Underwriter Preferences
6. `GET /api/underwriterPreferences` - Get all preferences
7. `GET /api/underwriterPreferences?underwriterId=` - Get by underwriter
8. `POST /api/underwriterPreferences` - Create preferences
9. `PUT /api/underwriterPreferences/{prefId}` - Update preferences

**Total: 9 endpoints**

---

## SERVICE 9: ANALYTICS SERVICE (Port 8009)
**Base URL:** `http://localhost:8009/api/analytics`

1. `GET /api/riskReports` - Get all risk reports
2. `GET /api/riskReports/{reportId}` - Get single report
3. `POST /api/riskReports` - Create report
4. `GET /api/analytics/dashboard` - Get dashboard summary
5. `GET /api/analytics/trends?period=` - Get trends
6. `GET /api/analytics/performance` - Get underwriter performance

**Total: 6 endpoints**

---

## SERVICE 10: API GATEWAY (Port 8000)
**Base URL:** `http://localhost:8000`

Routes all requests to respective services:

| Route Pattern | Service |
|---|---|
| `/api/auth/**` | Auth Service (8001) |
| `/api/customers/**` | Customer Service (8002) |
| `/api/applications/**` | Application Service (8003) |
| `/api/risk/**` | Risk Service (8004) |
| `/api/riskAssessments/**` | Risk Service (8004) |
| `/api/underwriterRules/**` | Risk Service (8004) |
| `/api/products/**` | Product Service (8005) |
| `/api/policies/**` | Policy Service (8006) |
| `/api/premiumPayments/**` | Payment Service (8007) |
| `/api/refunds` | Payment Service (8007) |
| `/api/underwritingDecisions/**` | Underwriter Service (8008) |
| `/api/underwriterPreferences/**` | Underwriter Service (8008) |
| `/api/riskReports/**` | Analytics Service (8009) |
| `/api/analytics/**` | Analytics Service (8009) |

**Total: 14 route patterns**

---

## SUMMARY

| Service | Port | Endpoints |
|---------|------|-----------|
| Auth Service | 8001 | 6 |
| Customer Service | 8002 | 8 |
| Application Service | 8003 | 7 |
| Risk Service | 8004 | 11 |
| Product Service | 8005 | 5 |
| Policy Service | 8006 | 8 |
| Payment Service | 8007 | 9 |
| Underwriter Service | 8008 | 9 |
| Analytics Service | 8009 | 6 |
| **TOTAL** | - | **69 endpoints** |

---

## API AUTHENTICATION

- **Endpoints requiring Authentication:** 68 (all except login/register)
- **Authentication Type:** JWT Bearer Token
- **Header Format:** `Authorization: Bearer {token}`
- **Token Expiration:** 24 hours
- **Refresh:** New token on role switch

---

## RESPONSE FORMAT (All Services)

```json
{
  "success": true/false,
  "data": {},
  "message": "string",
  "error": "string"
}
```

---

## HTTP METHODS BREAKDOWN

- **GET** - 26 endpoints (Retrieve data)
- **POST** - 27 endpoints (Create data)
- **PUT** - 12 endpoints (Update data)
- **PATCH** - 2 endpoints (Partial update)
- **DELETE** - 2 endpoints (Delete data)

**Total: 69 endpoints**

---

## QUICK ACCESS BY OPERATION

### CREATE Operations
- POST /api/auth/register
- POST /api/customers
- POST /api/applications
- POST /api/riskAssessments
- POST /api/risk/calculate
- POST /api/underwriterRules
- POST /api/products
- POST /api/policies
- POST /api/premiumPayments
- POST /api/refunds
- POST /api/underwritingDecisions
- POST /api/underwriterPreferences
- POST /api/riskReports
- POST /api/customers/{customerId}/documents
- POST /api/policies/{policyId}/endorsements
- POST /api/auth/switch-role
- POST /api/auth/logout
- POST /api/risk/applyRules

**Total: 18 CREATE endpoints**

### READ Operations
- GET /api/auth/validate
- GET /api/auth/user/{userId}
- GET /api/customers
- GET /api/customers/{customerId}
- GET /api/customers/search
- GET /api/customers/{customerId}/documents
- GET /api/applications
- GET /api/applications/{applicationId}
- GET /api/applications?customerId=
- GET /api/applications/{applicationId}/history
- GET /api/riskAssessments
- GET /api/riskAssessments/{assessmentId}
- GET /api/riskAssessments?customerId=
- GET /api/underwriterRules
- GET /api/products
- GET /api/products/{productId}
- GET /api/policies
- GET /api/policies/{policyId}
- GET /api/policies?customerId=
- GET /api/policies/{policyId}/documents
- GET /api/premiumPayments
- GET /api/premiumPayments/{paymentId}
- GET /api/premiumPayments?policyId=
- GET /api/premiumPayments?customerId=
- GET /api/premiumPayments/{paymentId}/history
- GET /api/underwritingDecisions
- GET /api/underwritingDecisions/{decisionId}
- GET /api/underwritingDecisions?applicationId=
- GET /api/underwriterPreferences
- GET /api/underwriterPreferences?underwriterId=
- GET /api/riskReports
- GET /api/riskReports/{reportId}
- GET /api/analytics/dashboard
- GET /api/analytics/trends

**Total: 34 READ endpoints**

### UPDATE Operations
- PUT /api/customers/{customerId}
- PUT /api/applications/{applicationId}
- PATCH /api/applications/{applicationId}
- PUT /api/riskAssessments/{assessmentId}
- PUT /api/underwriterRules/{ruleId}
- PUT /api/products/{productId}
- PUT /api/policies/{policyId}
- PUT /api/premiumPayments/{paymentId}
- PUT /api/premiumPayments/{paymentId}/recordPayment
- PUT /api/underwritingDecisions/{decisionId}
- PUT /api/underwriterPreferences/{prefId}

**Total: 11 UPDATE endpoints**

### DELETE Operations
- DELETE /api/customers/{customerId}
- DELETE /api/policies/{policyId}
- DELETE /api/underwriterRules/{ruleId}
- DELETE /api/products/{productId}

**Total: 4 DELETE endpoints**

### LOGIN
- POST /api/auth/login

**Total: 1 LOGIN endpoint**

---

## ENDPOINT COUNT BY HTTP METHOD

- **POST**: 18 create + 1 login + 1 switch role + 1 logout = **21 endpoints**
- **GET**: **34 endpoints**
- **PUT**: **11 endpoints**
- **PATCH**: **2 endpoints**
- **DELETE**: **4 endpoints**

**Grand Total: 72 endpoints**
