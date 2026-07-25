# LeadDesk Mini - Production-Ready Software Architecture Design

This document details the software architecture, design patterns, database schemas, and engineering standards for building **LeadDesk Mini**—a complete lead capture and admin management product.

---

## 1. Folder Structure

The project root is the existing `CRM/` directory.

```
CRM/ (Root Workspace)
├── .gitignore
├── README.md
├── package.json (Optional root package for task automation)
├── implementation_plan.md (This file)
├── client/ (Vite + React Frontend)
│   ├── .env.example
│   ├── index.html
│   ├── tailwind.config.js
│   ├── vite.config.js
│   ├── package.json
│   ├── src/
│   │   ├── main.jsx (App entrypoint)
│   │   ├── App.jsx (Routing & global context providers wrapper)
│   │   ├── index.css (Tailwind & global styling)
│   │   ├── assets/ (Images, SVGs, static design assets)
│   │   ├── components/ (Reusable UI Components)
│   │   │   ├── common/ (Core design system elements)
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Input.jsx
│   │   │   │   ├── Loader.jsx
│   │   │   │   ├── Toast.jsx
│   │   │   │   └── Modal.jsx
│   │   │   ├── layout/ (Layout containers)
│   │   │   │   ├── Navbar.jsx
│   │   │   │   └── Footer.jsx
│   │   │   ├── dashboard/ (Dashboard specific components)
│   │   │   │   ├── LeadsTable.jsx
│   │   │   │   ├── StatsCard.jsx
│   │   │   │   ├── SearchBar.jsx
│   │   │   │   └── StatusBadge.jsx
│   │   │   └── lead/ (Lead capture components)
│   │   │       └── LeadForm.jsx
│   │   ├── context/ (State management)
│   │   │   └── AuthContext.jsx (Maintains login state and token updates)
│   │   ├── hooks/ (Custom utility hooks)
│   │   │   └── useDebounce.js (For dashboard search query debouncing)
│   │   ├── pages/ (View containers mapped to routing)
│   │   │   ├── Home.jsx (Public Landing Page)
│   │   │   ├── Login.jsx (Admin Login View)
│   │   │   ├── Dashboard.jsx (Admin Dashboard View)
│   │   │   └── NotFound.jsx (Custom 404 View)
│   │   ├── services/ (API communication layer)
│   │   │   └── api.js (Axios instance configured with base URL and interceptors)
│   │   └── utils/ (Helper functions)
│   │       └── validators.js (Client-side validation rules)
└── server/ (Express + Node.js Backend)
    ├── .env.example
    ├── server.js (Server entrypoint & middleware configuration)
    ├── package.json
    ├── config/ (Configuration files)
    │   └── db.js (MongoDB Mongoose connection utility)
    ├── controllers/ (Business logic handlers)
    │   ├── authController.js (Admin registration, login, verification)
    │   └── leadController.js (Lead capture, retrieval, status updates)
    ├── middlewares/ (Express middleware layers)
    │   ├── authMiddleware.js (JWT authentication checks)
    │   ├── errorMiddleware.js (Centralized express error handler)
    │   └── validationMiddleware.js (Express validator schemas)
    ├── models/ (Mongoose schemas)
    │   ├── adminModel.js (Admin user schema)
    │   └── leadModel.js (Lead capture schema)
    ├── routes/ (API endpoints mapping)
    │   ├── authRoutes.js
    │   └── leadRoutes.js
    └── utils/ (Utility functions)
        ├── tokenGenerator.js (JWT signature helpers)
        └── seedAdmin.js (Optional database admin initializer)
```

### Folder Purpose Description
*   `client/`: Handles all visual elements, client validation, local states, and client-side page navigation. Decoupled so that Vite builds a static HTML/JS/CSS bundle that can deploy directly to Vercel CDN.
*   `server/`: Houses the backend API logic. Runs as an Express app that processes CORS requests, validates inputs on the server, hashes/compares passwords, signs JWTs, and interacts with MongoDB Atlas.
*   `controllers/`: Separates routing definitions from business logic. Keeps controllers clean, testable, and focused.
*   `middlewares/`: Guards endpoints, filters malicious inputs, processes errors, and verifies session tokens.
*   `services/`: Encapsulates axios requests so pages/components are agnostic of absolute API URLs and raw HTTP handling. Contains interceptors for injecting JWT headers.

---

## 2. Application Flow

The flow diagram below models the sequence of requests, state transitions, and database queries.

```mermaid
sequenceDiagram
    autonumber
    actor Visitor as Visitor Page
    actor Admin as Admin Browser
    participant API as Express API
    participant DB as MongoDB Atlas
    
    %% Visitor Flow
    Note over Visitor, DB: Visitor Form Submission Flow
    Visitor->>Visitor: Validates inputs (name, email, budget, message)
    Visitor->>API: POST /api/leads (payload)
    API->>API: Server-side schema validation (express-validator)
    API->>DB: Lead.create() (status: 'New')
    DB-->>API: Saved Lead Document
    API-->>Visitor: HTTP 201 Created { success: true, lead: {...} }
    Visitor->>Visitor: Show Premium Toast Success UI
    
    %% Admin Authentication
    Note over Admin, DB: Admin Authentication Flow
    Admin->>Admin: Admin visits /admin, redirected to /login
    Admin->>API: POST /api/auth/login (email, password)
    API->>DB: Admin.findOne({ email })
    DB-->>API: Admin Document (with bcrypt password hash)
    API->>API: Compare password via bcrypt.compare()
    API->>API: Generate JWT containing payload { adminId, email }
    API-->>Admin: HTTP 200 OK { token, admin: {...} }
    Admin->>Admin: Save token in LocalStorage / Memory & set auth state
    Admin->>Admin: Redirect to /admin
    
    %% Admin Dashboard Operations
    Note over Admin, DB: Dashboard Listing & Status Update Flow
    Admin->>API: GET /api/leads?search=John (Auth: Bearer JWT)
    API->>API: Verify JWT (authMiddleware)
    API->>DB: Lead.find({ name: /John/i })
    DB-->>API: Array of Leads matching search query
    API-->>Admin: HTTP 200 OK { leads: [...] }
    Admin->>API: PATCH /api/leads/:id (status: 'Contacted', Auth: Bearer JWT)
    API->>API: Verify JWT & Validate status input
    API->>DB: Lead.findByIdAndUpdate(id, { status: 'Contacted' })
    DB-->>API: Updated Lead Document
    API-->>Admin: HTTP 200 OK { success: true, lead: {...} }
    Admin->>Admin: Update state, toggle UI row status
```

---

## 3. Database Design

We will define two Mongoose collections inside MongoDB Atlas: `Admin` (Users) and `Lead` (Form submissions).

### 3.1. Admin Schema
```javascript
const adminSchema = new mongoose.Schema({
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    trim: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [8, 'Password must be at least 8 characters long']
  }
}, {
  timestamps: true
});
```
*   **Indexes**: Unique index on `email` (ascending).
*   **Validation Rules**: System-level standard email regex enforcement, minimum password complexity (enforced pre-hashing).

### 3.2. Lead Schema
```javascript
const leadSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [100, 'Name cannot exceed 100 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    trim: true,
    lowercase: true,
    match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please fill a valid email address']
  },
  budgetRange: {
    type: String,
    required: [true, 'Budget range is required'],
    enum: {
      values: ['Under $5k', '$5k - $10k', '$10k - $25k', '$25k+'],
      message: 'Budget range must be one of: Under $5k, $5k - $10k, $10k - $25k, $25k+'
    }
  },
  message: {
    type: String,
    required: [true, 'Message is required'],
    trim: true,
    minlength: [10, 'Message must be at least 10 characters'],
    maxlength: [1000, 'Message cannot exceed 1000 characters']
  },
  status: {
    type: String,
    required: true,
    enum: ['New', 'Contacted', 'Closed'],
    default: 'New'
  }
}, {
  timestamps: true
});
```
*   **Indexes**:
    *   Compound index on `name` and `email` to speed up searches.
    *   Index on `status` and `createdAt` (descending) to optimize paginated sort queries in the Admin dashboard.
    *   Text index: `{ name: 'text', email: 'text', message: 'text' }` (optional, for full-text search capability).

---

## 4. API Design

All endpoints are prefixed with `/api`.

| Method | Route | Description | Req. Body | Response (200/201) | Auth Required |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **POST** | `/auth/register` | Seeding/creating administrative accounts. | `{ email, password }` | `{ success: true, admin: { id, email } }` | No (To be disabled in production or secure-keyed) |
| **POST** | `/auth/login` | Log admin into dashboard. | `{ email, password }` | `{ success: true, token, admin: { id, email } }` | No |
| **GET** | `/auth/me` | Fetch active admin data to persist dashboard state. | *None* | `{ success: true, admin: { id, email } }` | **Yes (Bearer Token)** |
| **POST** | `/leads` | Public submission of a new contact lead. | `{ name, email, budgetRange, message }` | `{ success: true, lead: { id, name, ... } }` | No |
| **GET** | `/leads` | Fetch all leads (supporting search, status filters, and pagination). | *None* (Query: `?search=xyz&status=New&page=1&limit=10`) | `{ success: true, count, totalPages, currentPage, leads: [...] }` | **Yes (Bearer Token)** |
| **PATCH** | `/leads/:id` | Update lead status. | `{ status }` | `{ success: true, lead: { id, status: 'Contacted', ... } }` | **Yes (Bearer Token)** |
| **DELETE** | `/leads/:id` | Purge lead record. | *None* | `{ success: true, message: "Lead removed" }` | **Yes (Bearer Token)** |

---

## 5. Authentication Flow

```
                      +-------------------+
                      |   Admin Browser   |
                      +---------+---------+
                                |
                   (POST /api/auth/login credentials)
                                |
                                v
                      +-------------------+
                      |   Express Server  |
                      +---------+---------+
                                |
            (Retrieve credentials & query Admin in DB)
                                |
                                v
                      +-------------------+
                      |  Verify & Hash    |
                      +---------+---------+
                                |
            (If validated, generate JWT signed with secret)
                                |
                                v
                      +-------------------+
                      | Response & Token  |
                      +---------+---------+
                                |
            (Response: Send JWT token; Saved in Context/State)
                                |
                                v
                      +-------------------+
                      |  Protected Views  |
                      +---------+---------+
         (Headers: Authorization: Bearer JWT for REST endpoints)
```

1.  **Password Hashing**: When an admin account is created, the system uses `bcrypt` to generate a secure salt (12 rounds) and hashes the raw password before saving it to MongoDB Atlas.
2.  **Login Process**: The client sends user credentials to `/api/auth/login`. The server fetches the user, calls `bcrypt.compare(candidatePassword, storedHash)`, and throws a `401 Unauthorized` error if it doesn't match.
3.  **JWT Generation**: On successful comparison, the server signs a JWT containing the admin's MongoDB primary key (`_id`) and email as payload. The token expires in 24 hours (`JWT_EXPIRES_IN=24h`).
4.  **Token Storage**: To keep the application robust, lightweight, and easy to deploy across Vercel and Render:
    *   The JWT is sent back in the HTTP Response payload.
    *   The client app catches the token, stores it in `localStorage` or `sessionStorage`, and saves the authenticated user details inside a React Context state (`AuthContext`).
5.  **Token Verification (Backend Middleware)**: All `/api/leads` admin requests require an authorization header in the format `Authorization: Bearer <JWT>`. An Express middleware interceptor (`authMiddleware`) decodes the token with the shared server secret (`JWT_SECRET`), loads the user model, and attaches `req.user` to the request chain.
6.  **Protected Routes (Frontend)**: React Router DOM handles route protection using a `<ProtectedRoute>` component wrapper. If the state indicates the user is logged out, React Router redirects page navigation back to `/login` dynamically.
7.  **Logout**: The client clear-wipes the token from local storage and dispatches a reset state to the React context. The user is redirected back to the `/login` screen.

---

## 6. Frontend Pages

*   **Home (`/`)**: High-converting public Landing Page. Built with premium styling, containing the Hero section, product value-prop items, and the main lead-capture form. Displays the mandatory credit block in the footer.
*   **Admin Login (`/login`)**: Secure, minimal administrative login card. Protects access to dashboard settings. Shows standard validation warnings and feedback states.
*   **Admin Dashboard (`/admin`)**: Restricted panel that loads only if authenticated. Features metrics boxes (Total Leads, New, Contacted, Closed), an interactive table with search logic, and status toggles for every lead.
*   **NotFound (`*`)**: Custom error routing view with a redirection back to Home or Login.

---

## 7. React Components (Design System)

To build a premium glassmorphic UI, we will organize components logically:

### 7.1. Common components
*   `Navbar`: Global top navigation bar containing links and log-out toggles for the admin view.
*   `Footer`: Standard footer containing links, credits, and the mandatory Digital Heroes tag.
*   `Button`: Custom Tailwind button with loading spinners, secondary design variants, and hover animations.
*   `Input`: Standard form input containing custom CSS states (Active, Focus, Error, Valid) and error feedback lines.
*   `Loader`: Full-screen glass overlay loader and layout spinners.
*   `Toast`: Responsive popup toast container handling success, warn, and error alerts.
*   `Modal`: Dialog box overlays for lead deletion confirmations or full detail reviews.

### 7.2. Lead capture components
*   `LeadForm`: Main form holding name, email, budget dropdown, and message fields, equipped with real-time UI state validations.

### 7.3. Dashboard components
*   `SearchBar`: Input bar with debounced handlers to update dynamic backend queries.
*   `StatusBadge`: Pill badge styled dynamically by status type (`New` = Yellow, `Contacted` = Blue, `Closed` = Green).
*   `StatsCard`: Overview grid cards showcasing counts (New, Contacted, Total).
*   `LeadsTable`: Data table holding user name, emails, dates, budget ranges, and statuses.

---

## 8. Backend Architecture

We implement a modular **Model-View-Controller (MVC)** routing configuration:

```
                  +-------------------------+
                  |      Incoming HTTP      |
                  +------------+------------+
                               |
                               v
                  +-------------------------+
                  |  Middleware: CORS/Rate  |
                  +------------+------------+
                               |
                               v
                  +-------------------------+
                  |     Router mapping      |
                  +------------+------------+
                               |
                   +-----------+-----------+
                   |                       |
            (Auth required)        (Public Route)
                   |                       |
                   v                       v
        +--------------------+   +-------------------+
        | Middleware: JWT me |   | Middleware: custom|
        +----------+---------+   +---------+---------+
                   |                       |
                   v                       v
        +--------------------+   +-------------------+
        | Schema validation  |   | Schema validation |
        +----------+---------+   +---------+---------+
                   |                       |
                   v                       v
        +--------------------+   +-------------------+
        |  Controller logic  |   |  Controller logic |
        +----------+---------+   +---------+---------+
                   |                       |
                   +-----------+-----------+
                               |
                               v
                  +-------------------------+
                  |      Mongoose query     |
                  +------------+------------+
                               |
                               v
                  +-------------------------+
                  |   MongoDB Atlas Store   |
                  +-------------------------+
```

*   `server.js`: Central orchestrator mapping JSON parsers, CORS handlers, Helmet parameters, Rate Limits, routing scripts, and the dynamic `errorMiddleware`.
*   `routes/`: Clean mapping files matching endpoints to controllers.
*   `controllers/`: Holds asynchronous function logic. Interacts with standard Mongoose methods to retrieve, delete, edit, or insert details. Does not handle HTTP-specific formatting directly, returning structured JSON packages instead.
*   `middlewares/`: Acts as gatekeepers. Filters input validation failures, checks headers for correct JWT tags, and sanitizes payloads.
*   `config/db.js`: Contains connection pools to Mongoose, ensuring server-start blocks until connection is successfully established.

---

## 9. Validation Strategy

### 9.1. Client-Side Validation
*   **Name**: Cannot be empty. Must exceed 2 characters. Strips extra whitespace.
*   **Email**: Format verified via standard regex: `/^\S+@\S+\.\S+$/`. Matches common formats.
*   **Budget Range**: Must match a dropdown value. Cannot remain empty.
*   **Message**: Must exceed 10 characters and remain under 1000 characters.
*   **UI feedback**: Submitting invalid fields blocks the submit request and paints inputs in red warning styles. Focus transitions to the first failed field.

### 9.2. Server-Side Validation
*   Uses `express-validator` schemas mapped on target endpoints.
*   Inputs undergo the same checks as client-side rules, with the addition of **escaping inputs** to prevent raw script injections.
*   Failed validation checks trigger a `400 Bad Request` code returning a structured error schema listing missing or invalid fields:
    ```json
    {
      "success": false,
      "errors": [
        { "field": "email", "message": "Please enter a valid email" }
      ]
    }
    ```

---

## 10. Error Handling Strategy

Centralized error handling keeps applications stable and prevents leak of sensitive database details to client clients.

```
       [ Route Controller ] ---> catches DB / Operation failures
                |
                v
        [ next(error) ]
                |
                v
     [ errorMiddleware.js ] <--- Global express catcher
                |
     +----------+----------+
     |                     |
(Dev Env)             (Prod Env)
     |                     |
     v                     v
Raw Stack Trace       Standardized JSON
                      - 400 Bad Request (Invalid validation)
                      - 401 Unauthorized (Auth failures)
                      - 404 Not Found (Missing lead)
                      - 500 Server Error (Unhandled bugs)
```

### 10.1. Backend Global Catcher
A custom `errorMiddleware.js` handles failures globally. Standard responses use this format:
```json
{
  "success": false,
  "message": "Detailed error summary here",
  "errors": []
}
```
*   Special Mongoose Errors:
    *   `ValidationError` outputs clean 400 tags highlighting invalid keys.
    *   `CastError` (incorrect ID lookups) translates to a `404 Not Found`.
    *   Duplicate keys (Code `11000`) maps directly to client-facing messages like `"Email already registered"`.

### 10.2. Frontend Axios Handlers
Axios is configured with interceptors:
*   **Response Interceptor**: Intercepts unhandled errors. If it catches a `401 Unauthorized`, the token is erased, and the client redirects directly to the `/login` view.
*   **UI Alerts**: Translates backend response error messages directly into user-friendly toasts using toast libraries (e.g. `react-hot-toast` or similar).

---

## 11. Security

We will implement the following security layers:

*   **JWT Security**: Uses 256-bit algorithms for key signatures. Tokens expire in 24 hours.
*   **Password Hashing**: Uses `bcrypt` with 12 salt rounds, protecting against brute-force table attacks.
*   **CORS Configuration**: Restricts access in production. The backend rejects all request Origins except the client domain hosted on Vercel.
*   **Helmet Headers**: Mounts standard HTTP headers (e.g. Content-Security-Policy, X-Frame-Options) to protect against clickjacking, script injection, and MIME types changes.
*   **Rate Limiting**: Protects backend APIs using `express-rate-limit`:
    *   `/api/auth/login`: Limited to 5 requests per 15 minutes.
    *   `/api/leads` (POST): Limited to 10 submissions per hour per IP (protecting against spam).
*   **NoSQL Injection Protection**:
    *   Utilizes Mongoose schemas (implicitly casting values to defined types, preventing JSON injection parameters).
    *   Implements `express-mongo-sanitize` to strip all incoming keys prefixed with `$` or `.`.
*   **Input Sanitization**: Rejects and sanitizes raw HTML/JS content, rendering script tags harmless.

---

## 12. Environment Variables

### 12.1. Server Env (`server/.env`)
```ini
# Execution details
PORT=5000
NODE_ENV=production

# Database configs
MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/leaddesk?retryWrites=true&w=majority

# Security Details
JWT_SECRET=super_secret_cryptographic_key_here
JWT_EXPIRES_IN=24h

# CORS details
CLIENT_URL=https://leaddesk-mini-client.vercel.app
```

### 12.2. Client Env (`client/.env`)
```ini
# API Root Address
VITE_API_URL=https://leaddesk-mini-api.onrender.com
```

---

## 13. Deployment Architecture

```
                    +-----------------------------+
                    |    Client (React + Vite)    |
                    |     Hosted on Vercel CDN    |
                    +--------------+--------------+
                                   |
                               (HTTPS)
                                   |
                                   v
                    +-----------------------------+
                    |    Backend (Express API)    |
                    |       Hosted on Render      |
                    +--------------+--------------+
                                   |
                                (HTTPS)
                                   |
                                   v
                    +-----------------------------+
                    |   Database (MongoDB Atlas)  |
                    |     Cloud Cluster Store     |
                    +-----------------------------+
```

*   **Frontend**: Hosted on **Vercel** as static SPA assets. Vite creates a production build folder (`dist`), which Vercel serves from edge servers worldwide.
*   **Backend**: Hosted on **Render** (Web Service). Since Render's free tier spins down on inactivity, a loader state will be displayed in the frontend during cold starts.
*   **Database**: Managed **MongoDB Atlas** M0 free tier cluster.

---

## 14. Folder Naming Conventions

*   **Directories**: `camelCase` (e.g. `authMiddleware`, `statsCard`).
*   **React Components**: `PascalCase` (e.g. `LeadsTable.jsx`, `LeadForm.jsx`).
*   **JavaScript/Express Files**: `camelCase` (e.g. `authController.js`, `leadModel.js`).
*   **CSS Styles/Variables**: `kebab-case` inside Tailwind classes and configurations.

---

## 15. Coding Standards

*   **ES6+ Standard**: Uses arrow functions, destructured variables, template literals, and async/await syntax.
*   **Linting & Formatting**: Follows clean structures (ESLint config + Prettier formatting).
*   **Strict Imports**: Standardizes paths using components, routers, and configurations.
*   **Pure Functions**: Controllers should remain pure helpers. State components should use clean React hook logic.

---

## 16. Scalability Plan

If traffic increases to thousands of leads:

1.  **Paginated Queries**: Database queries use `.skip()` and `.limit()` parameters. The UI loads data in batches of 10 or 25, preventing large array queries from exhausting server memory.
2.  **Database Indexing**: Compound indexing on queries (like `{ status: 1, createdAt: -1 }`) ensures fast lookups, keeping query execution times at O(log N) rather than O(N) full-table scans.
3.  **Caching**: Integrate Redis on Render to cache analytical counters (e.g., Total Leads counter), avoiding slow DB queries on page reload.
4.  **Bulk Export**: Move heavy tasks (like CSV compilation) to async jobs, keeping the server responsive to new form entries.

---

## 17. Performance Optimizations

*   **Client Loading**: Code-splitting views via React `lazy` and `Suspense` ensures users load page assets only when navigating to specific routes.
*   **Image Compression**: Form assets and logo designs use WebP/SVG formats to minimize loading times.
*   **Search Debouncing**: Admin queries use a `useDebounce` hook (500ms delay). This prevents keypress changes from triggering redundant API requests.
*   **Database Connection Pooling**: Mongoose reuse connections, avoiding overhead on new client submissions.

---

## 18. Final Development Roadmap

```
Phase 1: Setup & Config       Phase 2: Database & Models   Phase 3: Auth & Admin Setup
[1-2 Days]                    [1 Day]                      [2 Days]
├── Setup Client & Server     ├── Connect MongoDB Atlas    ├── Setup Bcrypt & JWT
└── Configure Tailwind CSS    └── Define Admin/Lead Schema └── Write Admin Seed Script

Phase 4: API & Middlewares    Phase 5: Lead Form & Home    Phase 6: Dashboard & Search
[2 Days]                      [2 Days]                     [2 Days]
├── POST /leads endpoint      ├── Implement LeadForm.jsx   ├── Build LeadsTable.jsx
└── Express validations       └── Footer credit check      └── Status update hooks

Phase 7: Routing & Guards     Phase 8: Audit & Deploy
[1 Day]                       [2 Days]
├── Protect /admin route      ├── Implement Rate Limiters
└── Setup AuthContext state   └── Vercel & Render Deploy
```

---

## Verification Plan

### Automated Tests
*   `npm run lint`: Verify code style consistency.
*   Postman API Tests: Verify authentication rules, validate correct responses on invalid requests, and test state toggling.

### Manual Verification
*   Verify form behavior with valid and invalid details.
*   Confirm redirect behavior when accessing `/admin` as an unauthenticated user.
*   Verify status updates persist across browser reloads.
*   Test client display in multiple viewports (Mobile, Tablet, Desktop).
