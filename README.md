# PulseGuard — API Uptime Monitor & Incident Portal

PulseGuard is a full-stack **MERN** (MongoDB, Express.js, React.js, Node.js) web application for monitoring HTTP/HTTPS endpoints, measuring response latency, and automatically tracking service outages and postmortem notes.

## Features & Functionality

- **JWT Authentication:** Secure user registration, login, and protected API routes using `bcryptjs` and `jsonwebtoken`.
- **Service Monitoring CRUD:** Add, pause/resume, and delete monitored API endpoints with configurable HTTP methods (`GET`/`HEAD`), check intervals, and expected status codes.
- **Dashboard Search & Status Filtering:** Quickly filter monitored services by name, URL, or live status (`ALL`, `UP`, `DOWN`).
- **Automated & On-Demand Health Checks:** Background scheduler (`node-cron`) pings active services on their configured intervals, alongside a **Check** button for immediate verification.
- **Automated Incident Lifecycle:** Automatically creates an `OPEN` incident when a service fails (timeout, network error, or unexpected HTTP status) and automatically resolves it with downtime duration once the service recovers.
- **Latency & Uptime Analytics:** Computes overall uptime percentage per service and plots response-time trends (`ms`) with Recharts alongside recent ping logs.
- **Incident Postmortem Notes:** Filterable incident log (`ALL`, `OPEN`, `RESOLVED`) where users can document root causes, save notes, and resolve incidents.
- **Validation & Error Handling:** Strict request validation with `zod` (including hostname validation) and centralized Express error-handling middleware.

## Technologies Used

- **Frontend:** React.js (Vite), React Router, Axios, Recharts, Lucide Icons
- **Backend:** Node.js, Express.js, node-cron, Zod, Helmet, Morgan, bcryptjs, jsonwebtoken
- **Database:** MongoDB with Mongoose ODM
- **Testing:** Jest & Supertest
- **AI Tool:** Code0 VS Code Extension (`frigga.code0`)

## Application Architecture

```text
pulseguard/
├── screenshots/             # Application screenshots for documentation
├── server/
│   ├── src/
│   │   ├── config/          # MongoDB connection setup
│   │   ├── models/          # User, Service, PingLog, Incident Mongoose schemas
│   │   ├── controllers/     # Auth, Service, and Incident business logic
│   │   ├── routes/          # Express route definitions + Zod schemas
│   │   ├── middleware/      # JWT auth, request validation, centralized error handler
│   │   ├── services/        # Ping engine & node-cron background scheduler
│   │   ├── app.js           # Express app configuration
│   │   └── server.js        # Entry point (DB connection + scheduler + HTTP server)
│   ├── tests/               # Jest + Supertest API integration tests
│   └── .env.example         # Environment variable template
└── client/
    └── src/
        ├── api/             # Axios instance with JWT interceptor
        ├── context/         # AuthContext for session persistence
        ├── components/      # Navbar, StatusBadge, LatencyChart, ServiceModal
        └── pages/           # Login, Register, Dashboard, ServiceDetail, Incidents
```

## Setup & Installation

### Prerequisites
- Node.js v18+
- MongoDB (Local MongoDB Community Server or MongoDB Atlas Free M0 cluster)

### 1. Clone the repository
```bash
git clone https://github.com/MSanthosh2006/pulseguard-uptime-monitor.git
cd pulseguard-uptime-monitor
```

### 2. Install & configure the Backend
```bash
cd server
npm install
cp .env.example .env
```

Update `server/.env` if needed (default connects to local MongoDB on port `27017` and runs the API on port `5001`):
```env
PORT=5001
MONGO_URI=mongodb://127.0.0.1:27017/pulseguard
JWT_SECRET=change_this_to_a_long_random_secret
CLIENT_URL=http://localhost:5173
```

### 3. Install the Frontend
```bash
cd ../client
npm install
```

## Running the Application

Open two terminals from the project root:

**Terminal 1 — Start Backend (Port 5001):**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend (Port 5173):**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser, create an account, and start adding endpoints to monitor.

### Running Tests
```bash
cd server
npm test
```
Runs 8 automated Jest + Supertest checks covering health status, validation errors (`400`), JWT authentication enforcement (`401`), and unknown routes (`404`).

## Screenshots

### Monitoring Dashboard
[./screenshots/dashboard.png]

### Service Latency Chart & Ping Logs
[./screenshots/service-detail.png]

### Incidents & Postmortem Notes
[./screenshots/incidents.png]


## AI Development Experience (Code0 VS Code Extension)

I used the **Code0 VS Code Extension (`frigga.code0`)** during debugging, feature implementation, and testing, independently verifying every change locally:

1. **Fixing Double-Protocol URL Input Bug & Tightening Backend Validation**
   - **How Code0 helped:** Updated the initial `url` state in `client/src/components/ServiceModal.jsx` from `'https://'` to `''` with whitespace trimming so pasted URLs no longer became `https://https://...`, and strengthened `httpUrlSchema` in `server/src/routes/serviceRoutes.js` using `new URL()` hostname checks.
   - **Independent verification:** Tested submitting malformed URLs (`https://https://example.com`) to confirm a `400 Validation failed` response, and verified valid URLs (`https://jsonplaceholder.typicode.com/posts/1`) registered and reported `UP`.
   - **Final outcome:** Eliminated accidental `ENOTFOUND https` false outages across both frontend and backend.

2. **Adding Dashboard Search & Status Filtering**
   - **How Code0 helped:** Implemented case-insensitive search (by service name or URL) and `ALL` / `UP` / `DOWN` status filter controls in `client/src/pages/DashboardPage.jsx` matching the existing UI styles.
   - **Independent verification:** Tested filtering across healthy and failing services in the browser, including empty-match states, without triggering redundant API requests.
   - **Final outcome:** Improved dashboard usability when tracking multiple services.

3. **Implementing Pause / Resume Monitoring Toggle**
   - **How Code0 helped:** Added a per-service Pause/Resume button in `DashboardPage.jsx` calling `PUT /api/services/:id` with `{ isActive: !svc.isActive }` and rendering a `(Paused)` indicator.
   - **Independent verification:** Paused a service, reloaded the browser to confirm persistence in MongoDB, and resumed it to verify clean state updates.
   - **Final outcome:** Users can temporarily pause checks during maintenance without deleting a service or losing ping history.

4. **Expanding Automated API Integration Tests**
   - **How Code0 helped:** Added 3 new Jest + Supertest cases in `server/tests/api.test.js` covering invalid login payloads (`400`), malformed JWT Bearer tokens (`401`), and unauthenticated incident updates (`401`).
   - **Independent verification:** Ran `npm test` in `server/` and verified all 8 tests pass (`8 passed, 8 total`).
   - **Final outcome:** Stronger automated coverage for validation and auth middleware regressions.

## Known Limitations

- Background monitoring runs in-process via `node-cron`; scaling horizontally across multiple server instances would require a distributed job queue (e.g., BullMQ + Redis).
- External alert notifications (email, Slack, or webhooks) on incident creation are not yet implemented.
- Ping logs do not yet have an automatic MongoDB TTL retention policy to prune older records.
