Act as a Senior Spring Boot Developer. Generate a complete "Underwriter Service" microservice for the RiskGuard Insurance Platform.

**Service Details:**
* **Name:** `underwriter-service`
* **Port:** 8008
* **Database:** MySQL (riskguard_underwriter) - Production Ready
* **Authentication:** Validates JWT tokens (Stateless). The token contains the role `UNDERWRITER`.
* **CORS:** http://localhost:5173 (Frontend)

**1. Data Model (Entities based on RiskGuard db.json & Frontend Logic):**

Create the following JPA Entities. Use Lombok for getters/setters/constructors.

* **`UnderwritingDecision`** - Record each underwriter's decision on applications:
    * `id` (Long, Generated)
    * `applicationId` (Long, Not Null) - Links to customer application
    * `customerId` (Long, Not Null) - Links to customer
    * `underwriterId` (Long, Not Null) - The ID of the underwriter making the decision
    * `riskScore` (Integer) - Risk score at decision time (0-100)
    * `decision` (Enum: APPROVED, DECLINED, REVIEW_REQUIRED) - Matches ApplicationReview status
    * `reason` (String) - Justification for decision
    * `premiumAdjustment` (Double) - e.g., 1.2 for 20% surcharge, 0.9 for 10% discount
    * `decisionDate` (LocalDateTime) - Set to now() on creation
    * `notes` (String) - Internal notes
    * `createdAt` (LocalDateTime, Auto)
    * `updatedAt` (LocalDateTime, Auto)

* **`UnderwriterPreference`** - Underwriter-specific settings:
    * `id` (Long, Generated)
    * `underwriterId` (Long, Unique) - Links to underwriter
    * `emailNotifications` (Boolean, Default: TRUE) - Notify underwriter of new applications
    * `dailyReportEmail` (Boolean, Default: FALSE) - Send daily summary report
    * `autoApproveThreshold` (Integer, Optional) - e.g., 30 (auto-approve if risk score <= 30)
    * `riskAssessmentLevel` (String, Optional) - "BASIC", "STANDARD", "COMPREHENSIVE"
    * `createdAt` (LocalDateTime, Auto)
    * `updatedAt` (LocalDateTime, Auto)

* **`UnderwriterRule`** - Pre-defined underwriting rules (NOT created via API POST, only updated):
    * `id` (Long, Generated)
    * `underwriterId` (Long) - Rule owner
    * `label` (String) - e.g., "Health Insurance - Low Risk"
    * `productType` (String) - e.g., "health", "motor", "travel"
    * `scoreMin` (Integer) - Minimum risk score range
    * `scoreMax` (Integer) - Maximum risk score range
    * `decision` (Enum: APPROVED, DECLINED, REVIEW_REQUIRED) - Default decision for range
    * `premiumFactor` (String) - e.g., "0.9", "1.0", "1.5", "+20%"
    * `rulesDescription` (String) - Detailed text description
    * `createdAt` (LocalDateTime, Auto)
    * `updatedAt` (LocalDateTime, Auto)

* **`Underwriter`** - Underwriter profile information:
    * `id` (Long, Generated)
    * `userId` (Long, Not Null) - Links to user account
    * `firstName` (String, Not Null)
    * `lastName` (String, Not Null)
    * `email` (String, Not Null, Unique)
    * `specialization` (String) - e.g., "Health", "Motor", "Travel"
    * `yearsExperience` (Integer)
    * `status` (String) - "ACTIVE", "INACTIVE", "ON_LEAVE"
    * `createdAt` (LocalDateTime, Auto)
    * `updatedAt` (LocalDateTime, Auto)

**2. Enums:**
* **`DecisionEnum`**: APPROVED, DECLINED, REVIEW_REQUIRED
* **`RiskAssessmentLevelEnum`**: BASIC, STANDARD, COMPREHENSIVE
* **`UnderwriterStatusEnum`**: ACTIVE, INACTIVE, ON_LEAVE

**3. DTOs (Request/Response Objects):**
* **`DecisionRequest`**: applicationId, customerId, riskScore, decision, reason, premiumAdjustment, notes
* **`DecisionResponse`**: id, applicationId, customerId, underwriterId, riskScore, decision, reason, premiumAdjustment, decisionDate, notes, createdAt
* **`PreferenceRequest`**: emailNotifications, dailyReportEmail, autoApproveThreshold (optional), riskAssessmentLevel (optional)
* **`PreferenceResponse`**: id, underwriterId, emailNotifications, dailyReportEmail, autoApproveThreshold, riskAssessmentLevel
* **`RuleRequest`**: label, productType, scoreMin, scoreMax, decision, premiumFactor, rulesDescription
* **`RuleResponse`**: id, underwriterId, label, productType, scoreMin, scoreMax, decision, premiumFactor, rulesDescription, createdAt
* **`UnderwriterResponse`**: id, userId, firstName, lastName, email, specialization, yearsExperience, status
* **`ApplicationReviewRequest`**: decision, riskScore, reason, premiumAdjustment, notes
* **`DashboardStatsResponse`**: totalApplicationsReviewed, pendingApplications, approvedCount, declinedCount, averageProcessingTime

**4. Repository Layer:**
* Create `JpaRepository` interfaces for all entities: `UnderwritingDecisionRepository`, `UnderwriterPreferenceRepository`, `UnderwriterRuleRepository`, `UnderwriterRepository`
* Add methods:
    * `UnderwritingDecisionRepository`: `findByApplicationId()`, `findByUnderwriterId()`, `findByUnderwriterIdOrderByDecisionDateDesc()`
    * `UnderwriterPreferenceRepository`: `findByUnderwriterId()`, `existsByUnderwriterId()`
    * `UnderwriterRuleRepository`: `findByUnderwriterId()`, `findByUnderwriterIdAndProductType()`
    * `UnderwriterRepository`: `findById()`, `findAll()`, `findByUserId()`, `findBySpecialization()`

**5. Service Layer (`UnderwriterService`):**
* **Decisions:**
    * `saveDecision(Long underwriterId, DecisionRequest)`: Validate input, save UnderwritingDecision with decisionDate = now()
    * `getHistory(Long underwriterId)`: Return list of decisions ordered by date DESC
    * `getAllDecisions()`: Return all decisions (Admin view)
* **Preferences:**
    * `getPreferences(Long underwriterId)`: Return preferences or create default if none exist
    * `updatePreferences(Long underwriterId, PreferenceRequest)`: Update/Save settings
* **Rules:**
    * `getRules(Long underwriterId)`: Return all rules for this underwriter
    * `getRuleById(Long ruleId)`: Get specific rule
    * `updateRule(Long ruleId, RuleRequest)`: Update rule (ONLY UPDATE, NO CREATE/DELETE)
* **Underwriter Profile:**
    * `getUnderwriterById(Long id)`: Get underwriter info
    * `getAllUnderwriters()`: List all underwriters
    * `updateUnderwriter(Long id, UnderwriterUpdateRequest)`: Update profile (admin only)
* **Dashboard:**
    * `getDashboardStats(Long underwriterId)`: Get dashboard statistics

**6. Controller Layer (`UnderwriterController`):**
* Extract `userId` from JWT token (set by JwtRequestFilter in request attribute)

**Endpoints for Underwriter Profile:**
* `GET /api/underwriters/{id}` - Get underwriter info
* `GET /api/underwriters` - List all underwriters
* `PUT /api/underwriters/{id}` - Update profile 

**Endpoints for Preferences:**
* `GET /api/underwriter-preferences` - Get all preferences (admin view)
* `GET /api/underwriter-preferences/{id}` - Get my preferences
* `POST /api/underwriter-preferences` - Create preferences for a new underwriter
* `PUT /api/underwriter-preferences/{id}` - Update my preferences

**Endpoints for Rules (Read & Update Only):**
* `GET /api/underwriter-rules` - Get my rules
* `GET /api/underwriter-rules/{id}` - Get specific rule
* `PUT /api/underwriter-rules/{id}` - Update rule (ONLY UPDATE, NO CREATE)

**Endpoints for Application Review:**
* `GET /api/underwriter/applications` - List applications to review
* `GET /api/underwriter/applications/{id}` - Get application details
* `POST /api/underwriter/applications/{id}/approve` - Approve application (calls saveDecision internally)
* `POST /api/underwriter/applications/{id}/reject` - Reject application (calls saveDecision internally)
* `GET /api/underwriter/dashboard` - Dashboard stats

**Endpoints for Decisions (Legacy):**
* `GET /api/underwriter/decisions` - Get all decisions
* `POST /api/underwriter/decisions` - Create a decision
* `GET /api/underwriter/decisions/history` - Get decision history for authenticated underwriter

**7. Security Configuration:**
* **CORS**: Allow `http://localhost:5173` with GET, POST, PUT, DELETE, OPTIONS methods
* **JWT Filter** (`JwtRequestFilter`):
    * Parse "Authorization: Bearer <token>" header
    * Use `io.jsonwebtoken.Jwts` to parse claims with same Secret Key as Auth Service
    * Extract `userId` and `role` from claims
    * Set request attributes: `userId`, `role`
    * Create `UsernamePasswordAuthenticationToken` with extracted role as authority
    * Set SecurityContext
    * **IMPORTANT: Do NOT generate tokens here, only validate them**
* **SecurityConfig**:
    * Allow unauthenticated access to all endpoints EXCEPT `/api/underwriter/**` and `/api/underwriter-*/**`
    * Set session creation policy to STATELESS
    * Register JwtRequestFilter before UsernamePasswordAuthenticationFilter
    * Enable CORS

**8. Configuration Files:**
* **`pom.xml`**: Spring Boot 3.1.5, MySQL 8.0 connector, JPA, Security, JJWT (io.jsonwebtoken 0.12.3), Lombok, Jackson
* **`application.properties`**:
    * Server port: 8008
    * MySQL: riskguard_underwriter database
    * JPA: hibernate.ddl-auto=update, dialect=MySQL8Dialect
    * JWT secret key configuration (min 32 characters for production)
    * Logging levels: root=INFO, com.riskguard=DEBUG

**Output:**
Provide complete, production-ready code for:
1. `pom.xml` (all dependencies)
2. `application.properties`
3. Enums: `DecisionEnum`, `RiskAssessmentLevelEnum`, `UnderwriterStatusEnum`
4. Entities: `UnderwritingDecision`, `UnderwriterPreference`, `UnderwriterRule`, `Underwriter`
5. DTOs: All request/response classes
6. Repositories: All JpaRepository interfaces
7. Service: `UnderwriterService` with all methods
8. Controller: `UnderwriterController` with all endpoints
9. Security: `JwtUtil`, `JwtRequestFilter`, `SecurityConfig`
10. SQL schema for all tables (MySQL)
