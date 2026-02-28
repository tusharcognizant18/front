# API Gateway Setup WITHOUT Authentication (For Now)

## Quick Answer: YES, you can add gateway now without auth!

You have:
- ✅ Underwriter Service (8008)
- ✅ Risk Engine Service (8004)
- ⏳ Auth Service (Coming later)

Gateway setup will work perfectly. Just skip the JWT validation for now.

---

## 1. API GATEWAY - SIMPLE SETUP (No Auth Yet)

### Step 1: Create New Spring Boot Project

**Project Name:** `api-gateway`
**Port:** 8000

### Step 2: pom.xml

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0 
         http://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.riskguard</groupId>
    <artifactId>api-gateway</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <name>api-gateway</name>
    <description>API Gateway for RiskGuard Microservices</description>

    <parent>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-starter-parent</artifactId>
        <version>3.1.5</version>
        <relativePath/>
    </parent>

    <properties>
        <java.version>17</java.version>
        <spring-cloud.version>2022.0.4</spring-cloud.version>
    </properties>

    <dependencies>
        <!-- Spring Cloud Gateway -->
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-gateway</artifactId>
        </dependency>

        <!-- Eureka Client (for service discovery) -->
        <dependency>
            <groupId>org.springframework.cloud</groupId>
            <artifactId>spring-cloud-starter-netflix-eureka-client</artifactId>
        </dependency>

        <!-- Spring Boot Web -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-web</artifactId>
        </dependency>

        <!-- Spring Boot Actuator (for health checks) -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-actuator</artifactId>
        </dependency>

        <!-- Testing -->
        <dependency>
            <groupId>org.springframework.boot</groupId>
            <artifactId>spring-boot-starter-test</artifactId>
            <scope>test</scope>
        </dependency>
    </dependencies>

    <dependencyManagement>
        <dependencies>
            <dependency>
                <groupId>org.springframework.cloud</groupId>
                <artifactId>spring-cloud-dependencies</artifactId>
                <version>${spring-cloud.version}</version>
                <type>pom</type>
                <scope>import</scope>
            </dependency>
        </dependencies>
    </dependencyManagement>

    <build>
        <plugins>
            <plugin>
                <groupId>org.springframework.boot</groupId>
                <artifactId>spring-boot-maven-plugin</artifactId>
            </plugin>
        </plugins>
    </build>
</project>
```

### Step 3: ApiGatewayApplication.java

```java
package com.riskguard.gateway;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.client.discovery.EnableDiscoveryClient;

@SpringBootApplication
@EnableDiscoveryClient  // Connects to Eureka
public class ApiGatewayApplication {

    public static void main(String[] args) {
        SpringApplication.run(ApiGatewayApplication.class, args);
    }
}
```

### Step 4: application.yml

```yaml
spring:
  application:
    name: api-gateway
  
  cloud:
    gateway:
      # Define routes
      routes:
        # Underwriter Service Route
        - id: underwriter-service
          uri: http://localhost:8008
          predicates:
            - Path=/api/underwriter/**
          filters:
            - StripPrefix=1
        
        # Risk Engine Service Route
        - id: risk-service
          uri: http://localhost:8004
          predicates:
            - Path=/api/risk/**
          filters:
            - StripPrefix=1

server:
  port: 8000

# Connect to Eureka
eureka:
  client:
    service-url:
      defaultZone: http://localhost:8761/eureka/
  instance:
    instance-id: api-gateway:8000

# Logging
logging:
  level:
    root: INFO
    org.springframework.cloud.gateway: DEBUG
```

---

## 2. STARTUP ORDER

### Start in this order:

**1️⃣ Eureka Server**
```bash
cd eureka-server
mvn spring-boot:run
```
✅ Running on port 8761

**2️⃣ Risk Engine Service**
```bash
cd risk-service
mvn spring-boot:run
```
✅ Registers with Eureka on port 8004

**3️⃣ Underwriter Service**
```bash
cd underwriter-service
mvn spring-boot:run
```
✅ Registers with Eureka on port 8008

**4️⃣ API Gateway (NEW)**
```bash
cd api-gateway
mvn spring-boot:run
```
✅ Discovers services from Eureka on port 8000

---

## 3. HOW IT WORKS (Without Auth)

```
Frontend (React)
     ↓
     │ Calls: http://localhost:8000/api/underwriter/applications
     │
API Gateway (Port 8000)
     ├─ Path: /api/underwriter/applications
     ├─ Matches route: /api/underwriter/**
     ├─ Target: http://localhost:8008/underwriter/applications
     ├─ Strips prefix /api (StripPrefix=1)
     └─ Forwards to Underwriter Service
     │
Underwriter Service (Port 8008)
     ├─ Receives: GET /underwriter/applications
     ├─ Processes request
     └─ Returns response
     │
Gateway returns response to Frontend
```

---

## 4. TESTING WITH POSTMAN

### Test 1: Call Underwriter through Gateway

**Request:**
```
GET http://localhost:8000/api/underwriter/applications
```

**What happens:**
1. Gateway receives request
2. Matches path /api/underwriter/**
3. Routes to: http://localhost:8008/underwriter/applications
4. Strips /api prefix
5. Service responds

**Expected Response (200 OK):**
```json
[
  { id: 1, applicationId: 1, decision: "PENDING" },
  { id: 2, applicationId: 2, decision: "APPROVED" }
]
```

### Test 2: Call Risk Engine through Gateway

**Request:**
```
GET http://localhost:8000/api/risk/assessments
```

**What happens:**
1. Gateway receives request
2. Matches path /api/risk/**
3. Routes to: http://localhost:8004/assessments
4. Strips /api prefix
5. Service responds

**Expected Response (200 OK):**
```json
[
  { id: 1, riskScore: 26, riskLevel: "LOW" },
  { id: 2, riskScore: 60, riskLevel: "MODERATE" }
]
```

### Test 3: Call Service Directly (Still Works)

**Can still call services directly:**
```
GET http://localhost:8008/api/underwriter/applications
GET http://localhost:8004/api/risk/assessments
```

Both work ✅

---

## 5. LATER - WHEN AUTH SERVICE IS READY

When Auth Service is added, you just need to:

1. Add auth route to gateway:
```yaml
- id: auth-service
  uri: http://localhost:8001
  predicates:
    - Path=/api/auth/**
  filters:
    - StripPrefix=1
```

2. Add JWT filter to gateway (I'll provide code)

3. Enable auth filter for protected routes

That's it! No changes needed to Underwriter or Risk Engine services.

---

## 6. BENEFITS RIGHT NOW (Without Auth)

✅ **Single Entry Point** - Frontend calls localhost:8000 instead of multiple URLs
✅ **Centralized Routing** - Add/remove services easily in gateway config
✅ **Easy to Test** - Postman can test all services through one URL
✅ **Ready for Auth** - Just add JWT filter when Auth Service is ready
✅ **Eureka Integration** - Services auto-discovered
✅ **Logging** - Central logging point

---

## 7. DIRECTORY STRUCTURE

```
RiskGuardProject/
├── eureka-server/              (Already have)
├── underwriter-service/        (Already have)
├── risk-service/               (Already have - port 8004)
│
└── api-gateway/                (NEW - port 8000)
    ├── src/main/java/
    │   └── com/riskguard/gateway/
    │       └── ApiGatewayApplication.java
    ├── src/main/resources/
    │   └── application.yml
    └── pom.xml
```

---

## 8. COMPARISON

| Without Gateway | With Gateway |
|---|---|
| Frontend calls: localhost:8008 | Frontend calls: localhost:8000 |
| Frontend calls: localhost:8004 | Gateway routes to 8008 |
| Frontend knows all URLs | Gateway handles routing |
| If port changes → Update frontend | If port changes → Update gateway only |

---

## 9. QUICK CHECKLIST

- [ ] Create api-gateway project
- [ ] Copy pom.xml from above
- [ ] Create ApiGatewayApplication.java
- [ ] Copy application.yml
- [ ] Run: `mvn spring-boot:run`
- [ ] Test endpoints through localhost:8000
- [ ] Verify services still work on direct ports (8008, 8004)

---

## 10. WHEN AUTH SERVICE JOINS (Later)

```yaml
routes:
  # Existing routes (no auth needed yet)
  - id: underwriter-service
    uri: http://localhost:8008
    predicates:
      - Path=/api/underwriter/**
    filters:
      - StripPrefix=1
  
  - id: risk-service
    uri: http://localhost:8004
    predicates:
      - Path=/api/risk/**
    filters:
      - StripPrefix=1
  
  # New Auth route (added later)
  - id: auth-service
    uri: http://localhost:8001
    predicates:
      - Path=/api/auth/**
    filters:
      - StripPrefix=1
```

Then add JWT filter to protected routes only.

---

## Summary

**Can you add gateway now without auth?**
✅ **YES! 100%**

**Will it work?**
✅ **YES! Perfectly**

**When auth is ready, will you need to change gateway code?**
✅ **Minimal changes - just add routes and JWT filter**

**Will existing services need changes?**
❌ **No changes at all**

**Frontend change?**
✅ **Just change URLs from localhost:8008 to localhost:8000**

You're good to go! 🚀
