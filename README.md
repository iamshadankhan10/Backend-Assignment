# FlowTask — Scalable REST API with RBAC & React Frontend

FlowTask is a production-ready, highly modular task management system. It comprises a secure backend API built using Node.js, Express, and MongoDB, alongside a premium dark-mode glassmorphic React.js frontend built with Vite.

---

## Project Architecture

The codebase utilizes a modular structure designed for scaling to support new modules seamlessly:

### Modular Backend Structure
```
backend/
├── src/
│   ├── config/          # Central configurations (db, swagger, etc.)
│   ├── middleware/      # Global middlewares (auth, errorHandler, validate)
│   ├── modules/         # Modular feature modules
│   │   ├── auth/        # Authentication layer
│   │   ├── task/        # Task CRUD and RBAC logic
│   │   └── user/        # Database User entity
│   ├── app.js           # Express app setup and security configuration
│   └── server.js        # Server initialization and listener
```
Each feature directory under `src/modules/` wraps its own routing, controller, service logic, validation schemas, and database model. Adding new features (e.g., `products/`) requires simply creating a module folder and registering its entry route.

---

## Security Practices

1. **Password Hashing**: Implemented using `bcryptjs` with auto-pre-save middleware on the User schema.
2. **Stateless Authentication**: Session verification via standard JWT tokens parsed from Bearer headers.
3. **Role-Based Access Control (RBAC)**: Route middleware validates user permission roles (`user` vs `admin`).
   - Standard `user` accounts have CRUD ownership boundaries, restricting viewing, updates, and deletes to their own tasks.
   - `admin` accounts bypass ownership bounds to read or manipulate all user tasks.
   - Distinct Admin-only routes (e.g. `/api/v1/admin/stats`) are guarded explicitly to restrict general access.
4. **Input Validation**: Joi middleware filters and validates request payloads (`body`, `query`, or `params`) before reaching controllers.
5. **NoSQL Injection protection**: `express-mongo-sanitize` strips out operator keys like `$` or `.` from queries.
6. **HTTP Header Security**: `helmet` blocks browser vulnerabilities.
7. **Rate Limiting**: `express-rate-limit` prevents brute force and denial of service attacks by capping requests per IP (100 requests per 15 minutes).

---

## API Documentation

FlowTask includes full Swagger API documentation. The specification is auto-generated from JSDoc tags within modules.
- **Swagger UI endpoint**: `http://localhost:5001/api-docs`

---

## Installation & Setup

Ensure you have [Node.js](https://nodejs.org) and [MongoDB](https://www.mongodb.com/) installed and running locally.

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create your environment file from the template:
   ```bash
   cp .env.example .env
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the backend developer server:
   ```bash
   npm run dev
   ```
   *The backend will boot up at `http://localhost:5001`.*

### 2. Frontend Setup
1. Open another terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   *The frontend app will launch at `http://localhost:5173`.*

---

## Scalability Note

For high availability and scalability in heavy production environments, FlowTask can scale horizontally as follows:

### 1. Database Scaling (MongoDB)
- **Replica Sets**: Use replica sets for high availability, failover, and read scaling.
- **Sharding**: Distribute heavy user data collections (like `tasks` or `users`) across multiple database nodes by partitioning based on a shard key (e.g., `createdBy` or `userId`).

### 2. API Gateways & Microservices
- As the application grows, the modular folders under `src/modules` (e.g., `auth`, `tasks`) can easily be split into independent microservices, each sitting behind an API Gateway (like Kong or AWS API Gateway) which handles rate-limiting, CORS, and request forwarding.

### 3. Caching (Redis)
- Cache frequent read results (such as system statistics `/admin/stats` or user details `/auth/me`) in Redis with short time-to-live (TTL) to offload database load.

### 4. Load Balancing & Clustering
- Implement a load balancer (such as NGINX or AWS ALB) to distribute incoming HTTP requests across a cluster of Node.js API instances running in Docker containers. Utilize PM2 clustering locally to utilize all CPU cores.
# Backend-Assignment
# Backend-Assignment
# Backend-Assignment
