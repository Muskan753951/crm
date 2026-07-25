# LeadDesk Mini - CRM Application

A professional, production-ready lead capture and administrative CRM application built using the MERN stack.

---

## Project Structure

This project uses a modular folder organization inside the `CRM/` workspace:

```
CRM/
├── client/                  # Frontend SPA (React + Vite + Tailwind CSS) [To Be Built]
├── server/                  # Backend REST API (Node.js + Express + MongoDB Atlas)
│   ├── config/              # Configuration files (Database connections)
│   ├── controllers/         # Business logic handlers
│   ├── middleware/          # Security, Auth, and Error handling middleware
│   ├── models/              # Mongoose DB schemas
│   ├── routes/              # Express API route mapping
│   ├── utils/               # Helper utilities and seeding scripts
│   ├── validations/         # Request validation logic using express-validator
│   ├── app.js               # Express application settings
│   ├── server.js            # Server entrypoint
│   └── package.json         # Backend dependencies
├── .gitignore               # Ignored version control paths
├── README.md                # Project documentation
└── implementation_plan.md   # Architectural design specification
```

---

## Backend Getting Started Guide

### Prerequisites
*   [Node.js](https://nodejs.org) (v18 or higher recommended)
*   [MongoDB](https://www.mongodb.com) (Local server or MongoDB Atlas cluster URI)

### 1. Installation
Navigate to the `server/` directory and install the required dependencies:
```bash
cd server
npm install
```

### 2. Environment Variables Configuration
Copy the `.env.example` blueprint into a new `.env` file inside the `server/` directory:
```bash
cp .env.example .env
```
Open `server/.env` and update the following settings:
*   `PORT`: Port to host the Express service on (default: `5000`).
*   `MONGO_URI`: Replace with your actual **MongoDB Atlas connection string**.
*   `JWT_SECRET`: Input a long cryptographic random key to secure user JWT sessions.
*   `CLIENT_URL`: The origin URL of the client frontend (default: `http://localhost:5173`).
*   `ADMIN_EMAIL` & `ADMIN_PASSWORD`: Credentials for seeding the first admin user.

### 3. Database Seeding
Initialize the database with the initial administrator account by running the seed script:
```bash
npm run seed
```
This reads the `ADMIN_EMAIL` and `ADMIN_PASSWORD` from your `.env` file and creates a new admin user inside MongoDB Atlas (or updates the password if the user already exists).

### 4. Running the Server
Start the development server with hot-reloading:
```bash
npm run dev
```
For production environments, run:
```bash
npm start
```

The REST API will be active and listening at: `http://localhost:5000`

---

## API Endpoints Catalog

### Authentication Module (`/api/auth`)
*   `POST /api/auth/login`: Signs in an admin user. Sets HTTP-Only secure cookies and returns the session payload.
*   `GET /api/auth/me` [Private]: Verifies user token and returns active administrator info.
*   `POST /api/auth/logout`: Invalidates the authentication cookie.

### Lead Capture Module (`/api/leads`)
*   `POST /api/leads` [Public]: Captures name, email, budget, and message. Validates and escapes inputs.
*   `GET /api/leads` [Private]: Returns paginated leads. Supports keyword `search` and filter by `status`.
*   `PUT /api/leads/:id/status` [Private]: Updates lead status dynamically (`New` / `Contacted` / `Closed`).

---

## Security Highlights
*   **HttpOnly Cookies**: Prevents client-side script access to authentication tokens, rendering XSS token theft impossible.
*   **API Rate Limiting**: Mitigates DDoS and brute force credential attacks on endpoints.
*   **Helmet Headers**: Mounts standard security headers to cover clickjacking and scripting threats.
*   **NoSQL Injection Filters**: Uses `express-mongo-sanitize` to strip prohibited characters.
*   **XSS Protection**: Uses HTML escaping on all text inputs.
