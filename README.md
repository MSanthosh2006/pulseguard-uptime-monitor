# PulseGuard — API Uptime Monitor & Incident Portal

PulseGuard is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application for monitoring HTTP/HTTPS endpoints, measuring response latency, and automatically tracking service incidents and postmortem notes.

## Features

- **JWT Authentication:** Secure user registration, login, and protected API routes using `bcryptjs` and `jsonwebtoken`.
- **Service Monitoring CRUD:** Add, edit, pause/resume, and delete monitored API endpoints with customizable check intervals and expected HTTP status codes.
- **Automated & On-Demand Health Checks:** Background scheduler (`node-cron`) pings active services every minute, plus a manual **Check Now** button for instant verification.
- **Auto-Incident Lifecycle:** Automatically opens an `OPEN` incident when a monitored service fails (timeout, network error, or unexpected status code) and automatically resolves it with downtime duration once the service recovers.
- **Latency & Uptime Analytics:** Calculates overall uptime percentage per service and plots response-time trends (`ms`) using Recharts.
- **Incident Postmortem Notes:** Filterable incident log (`All`, `Open`, `Resolved`) where engineers can document root causes and resolution notes.
- **Validation & Error Handling:** Strict request validation using `zod` and centralized Express error-handling middleware.

## Tech Stack

- **Frontend:** React.js (Vite), React Router, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, node-cron, Zod, Helmet, Morgan
- **Database:** MongoDB with Mongoose ODM
- **Testing:** Jest & Supertest

## Application Architecture

```text
pulseguard/
├── server/
│   ├── src/
│   │   ├── config/          # MongoDB connection
│   │   ├── models/          # User, Service, PingLog, Incident schemas
│   │   ├── controllers/     # Route business logic
│   │   ├── routes/          # Express route definitions
│   │   ├── middleware/      # JWT auth, Zod validation, centralized error handler
│   │   ├── services/        # Ping engine & node-cron scheduler
│   │   ├── app.js           # Express app setup
│   │   └── server.js        # Entry point (DB + HTTP server + cron)
│   └── tests/               # API integration tests
└── client/
    └── src/
        ├── api/             # Axios instance with JWT interceptor
        ├── context/         # AuthContext
        ├── components/      # Navbar, StatusBadge, LatencyChart, ServiceModal
        └── pages/           # Login, Register, Dashboard, ServiceDetail, Incidents
```

## Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (Local MongoDB Community Server or MongoDB Atlas Free M0 cluster)

### 1. Clone the repository
```bash
git clone <your-public-github-repo-url>
cd pulseguard
```

### 2. Configure and install the Backend
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env` if needed (default connects to local MongoDB at `mongodb://127.0.0.1:27017/pulseguard`).

### 3. Configure and install the Frontend
```bash
cd ../client
npm install
```

## Running the Application

Open two terminals:

**Terminal 1 — Start Backend (Port 5000):**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend (Port 5173):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running Tests
```bash
cd server
npm test
```

## Screenshots / Demo

> Add 2–4 screenshots of your running Dashboard, Service Detail Latency Chart, and Incidents page (or a link to a short 1–2 minute demo video) before submitting.

- `[Screenshot 1: Dashboard with monitored services]`
- `[Screenshot 2: Service Detail latency chart & ping logs]`
- `[Screenshot 3: Incidents & postmortem notes]`

## AI Development Experience (Code0 VS Code Extension)

> **Action required before submission:** Use the **Code0 VS Code Extension** (`frigga.code0`) during your development, testing, debugging, and refactoring, then replace the placeholders below with 3–5 specific activities you actually performed and verified.

1. **[Activity 1 — e.g., Refactoring Ping Timeout & Error Handling]**
   - **How Code0 helped:** `[Describe what you asked Code0 to assist with]`
   - **Independent verification:** `[Describe how you tested/checked the code yourself]`
   - **Final outcome:** `[Describe the result]`

2. **[Activity 2 — e.g., Adding Request Validation / Edge Cases]**
   - **How Code0 helped:** `[Describe what you asked Code0 to assist with]`
   - **Independent verification:** `[Describe how you tested/checked the code yourself]`
   - **Final outcome:** `[Describe the result]`

3. **[Activity 3 — e.g., Debugging Frontend State or Chart Rendering]**
   - **How Code0 helped:** `[Describe what you asked Code0 to assist with]`
   - **Independent verification:** `[Describe how you tested/checked the code yourself]`
   - **Final outcome:** `[Describe the result]`

4. **[Activity 4 — e.g., Expanding Jest/Supertest API Tests]**
   - **How Code0 helped:** `[Describe what you asked Code0 to assist with]`
   - **Independent verification:** `[Describe how you tested/checked the code yourself]`
   - **Final outcome:** `[Describe the result]`

## Known Limitations

- Background monitoring runs in-process via `node-cron`; for horizontal scaling across multiple servers, a distributed job queue (e.g., BullMQ + Redis) would be needed.
- Email/Slack webhook notifications on incident creation are not yet implemented.
- Ping logs are not automatically pruned by TTL index yet (can be added with a Mongoose TTL index on `checkedAt`).
