# LeadDesk Mini - CRM Application

A professional, production-ready full-stack lead capture and administrative CRM application built using the MERN stack (MongoDB, Express, React, Node.js). 

This project consists of:
1. **Public Landing Page:** A high-converting lead submission form with interactive features and client-side validation.
2. **Admin Panel Dashboard:** A secure panel for reviewing leads, searching/filtering, and updating their status in real time.

---

## 1. Project Folder Structure

```
CRM/ (Root Workspace)
├── client/                  # Frontend SPA (React + Vite + Tailwind CSS v4)
│   ├── .env                 # Environment variables (Backend API base URL)
│   ├── index.html           # Main HTML index template
│   ├── vite.config.js       # Vite configuration with Tailwind CSS v4 plugin
│   ├── src/
│   │   ├── main.jsx         # React application entrypoint
│   │   ├── App.jsx          # App shell, routing definition, and protected route wrapper
│   │   ├── index.css        # Global CSS stylesheet & Tailwind imports
│   │   ├── components/      # Reusable UI components
│   │   │   ├── layout/      # Shared layout components (Navbar, Footer with credits)
│   │   │   └── lead/        # Lead-capture form component (LeadForm)
│   │   ├── context/         # AuthContext state provider (JWT authentication sync)
│   │   ├── pages/           # Routed view pages (Home, Login, Dashboard, NotFound)
│   │   └── services/        # Axios API client setup and secure authorization headers
│   └── package.json         # Frontend dependencies
│
├── server/                  # Backend REST API (Node.js + Express + MongoDB Atlas)
│   ├── config/              # Configuration files (Database mongoose connector)
│   ├── controllers/         # Business logic handlers (auth, leads)
│   ├── middleware/          # Security, auth protector, input validation, and global error catchers
│   ├── models/              # Mongoose DB models (Admin, Lead)
│   ├── routes/              # Express endpoint maps (authRoutes, leadRoutes)
│   ├── utils/               # DB seed scripts and token generator helper utilities
│   ├── validations/         # Express-validator schemas (CORS & inputs security filters)
│   ├── app.js               # Express application settings
│   ├── server.js            # Server launcher entrypoint
│   └── package.json         # Backend dependencies
│
├── README.md                # Project documentation (This file)
└── implementation_plan.md   # Architectural design specification
```

---

## 2. Database Architecture & Data Models

We utilize **Mongoose** to define schemas and store data in MongoDB Atlas. There are two primary collections:

### 2.1. Admin Model (`Admin.js`)
Stores administrator credentials for dashboard access.
* **email** (String, Required, Unique): Normalized, validated via a regex, lowercase.
* **password** (String, Required): Hashed using Bcrypt.
* **Timestamps**: Automatically records `createdAt` and `updatedAt`.

### 2.2. Lead Model (`Lead.js`)
Stores visitor details captured from the public form.
* **name** (String, Required): Trimmed, between 2 and 100 characters.
* **email** (String, Required): Normalized, lowercase, validated using email format regex.
* **budget** (String, Required): Project budget range (e.g. `Under $5k`, `$5k - $10k`, etc.).
* **message** (String, Required): Project requirements description, between 10 and 1000 characters.
* **status** (String, Required): Progress stage. Enum: `['New', 'Contacted', 'Closed']` (Defaults to `New`).
* **Timestamps**: Records creation and modification times.
* **Indexes**: 
  - Compound Index: `status` (ascending) + `createdAt` (descending) to optimize paginated admin queries.
  - Text Index: `{ name: 'text', email: 'text', message: 'text' }` for case-insensitive text search.

---

## 3. Authentication Approach

1. **Password Hashing:**
   When an admin account is created or updated, a pre-save Mongoose hook automatically salts (12 rounds) and hashes the raw password using `bcryptjs` before committing it to the database.
2. **Session / Token Generation:**
   On a successful login request (`POST /api/auth/login`), the backend signs a JSON Web Token (JWT) with the admin ID as payload, using a strong cryptographic key (`JWT_SECRET`). The token is returned in the API payload and has a validity of 24 hours.
3. **Session Verification (Backend Guard):**
   Secure endpoints (like fetching leads list and updating status) are guarded by an authentication middleware (`protect`). It checks the incoming `Authorization` request header for a `Bearer <token>` token, verifies its signature, loads the admin profile, and adds it to the request cycle.
4. **Client Auth Context (`AuthContext.jsx`):**
   The React frontend uses Context API to share authentication state. On startup, it checks `localStorage` for a saved JWT and validates it against `/api/auth/me`.
5. **Secure API Transport (`api.js`):**
   Axios instance utilizes request interceptors to automatically fetch the token from `localStorage` and inject it as `Authorization: Bearer <token>` in every outgoing API call.
6. **Protected Views (Frontend Guard):**
   The `/admin` route is wrapped inside a `<ProtectedRoute>` component. Unauthenticated attempts are immediately redirected to the `/login` view.

---

## 4. Getting Started Guide

### 4.1. Prerequisites
* [Node.js](https://nodejs.org) (v18 or higher)
* [MongoDB Atlas Account](https://www.mongodb.com/cloud/atlas)

### 4.2. Backend Setup
1. Navigate to the `server/` directory and install packages:
   ```bash
   cd server
   npm install
   ```
2. Create your environment config file:
   ```bash
   cp .env.example .env
   ```
3. Open `server/.env` and update variables:
   * `MONGO_URI`: Your MongoDB Atlas cluster connection string.
   * `JWT_SECRET`: A secure random cryptographic key.
   * `CLIENT_URL`: `http://localhost:5173` (Frontend dev server URL).
   * `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Core credentials to seed your admin account.
4. Seed the administrator user in the database:
   ```bash
   npm run seed
   ```
5. Run the backend development server:
   ```bash
   npm run dev
   ```
   The API will start at: `http://localhost:5000`

### 4.3. Frontend Setup
1. Navigate to the `client/` directory and install packages:
   ```bash
   cd client
   npm install
   ```
2. Create the `.env` configuration file:
   ```bash
   # Create a .env file and add the backend endpoint url:
   VITE_API_URL=http://localhost:5000/api
   ```
3. Start the Vite React development server:
   ```bash
   npm run dev
   ```
   The site will load at: `http://localhost:5173`

---

## 5. Deployment Guide

### 5.1. Backend on Render
1. Create a new **Web Service** pointing to your Github repo.
2. Set the **Build Command** to: `npm install` (if deploying from a root monorepo, configure root directory path to `server`).
3. Set the **Start Command** to: `node server.js`
4. Under the **Environment** tab, manually configure your variables:
   - `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`
   - `CLIENT_URL` (Set this to your Vercel deployment URL).


### 5.2. Frontend on Vercel
1. Create a new project on Vercel pointing to the `client/` directory.
2. Set the Environment Variable:
   - `VITE_API_URL`: Your Render backend API endpoint URL (e.g. `https://your-app-api.onrender.com/api`).
3. Deploy the project. Vercel will build Vite static assets (`dist/`) and serve them.

Deploy Link: https://crm-nine-neon.vercel.app/

---

## 6. Loom Walkthrough Video
https://drive.google.com/file/d/1LkDC6pPANjYM_vc7ZjZRo6d-uqU3k4g9/view?usp=sharing


