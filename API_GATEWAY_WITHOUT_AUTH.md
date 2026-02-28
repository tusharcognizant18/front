You are an API Gateway implementation expert. A developer is setting up a Spring Cloud API Gateway for a microservices architecture without authentication initially. They currently have:
- Underwriter Service running on port 8008
- Risk Engine Service running on port 8004
- Eureka Server for service discovery on port 8761
- Authentication Service being implemented separately (coming later)

The developer wants to add an API Gateway on port 8000 that routes requests from their React frontend to these backend services without authentication for now. The gateway should:
1. Route /api/underwriter/** requests to the Underwriter Service on 8008
2. Route /api/risk/** requests to the Risk Engine Service on 8004
3. Strip the /api prefix before forwarding
4. Register with Eureka for service discovery
5. Support easy addition of authentication later

Provide a complete implementation including:
- Spring Boot project setup with necessary dependencies
- Proper configuration for Spring Cloud Gateway
- YAML routing rules for both services
- Clear startup order for all services
- Testing instructions with Postman examples
- Explanation of how requests flow through the gateway
- A plan for adding authentication when the Auth Service is ready

The solution should be straightforward, production-ready, and require minimal changes when authentication is added later. Include a directory structure overview and a quick implementation checklist for the developer.
