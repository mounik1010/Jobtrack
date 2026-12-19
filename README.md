# JobTrack — MERN Job Application Tracker

JobTrack is a single-page personal job application tracking dashboard built with the MERN stack (**MongoDB, Express.js, React.js, Node.js**). It helps job seekers record applications, monitor progress across hiring stages, inspect complete chronological status histories, analyze pipeline statistics, and export records to CSV.

---

## Problem Statement

Job seekers applying across multiple companies, portals, and internships often rely on scattered spreadsheets or notes that make it difficult to track compensation details, recall when an application moved between stages, or quickly inspect overall conversion rates. JobTrack solves this with a focused, single-dashboard web application backed by MongoDB that centralizes every application and automatically records a timestamped audit trail whenever an application's status changes.

---

## Features

- **Single-Page SaaS Dashboard**: Clean, responsive layout without multi-page clutter.
- **Dynamic Dashboard Statistics**: Real-time KPI cards (*Total Applications*, *Interviews*, *Offers*, *Rejections*) and a Recharts pipeline breakdown chart calculated dynamically from MongoDB.
- **Add & Edit Applications**: Modal form with INR (`₹`) currency support, package type selection (`Annual (LPA)`, `Monthly`, `One-time`, `Not specified`), optional job posting URL, and notes, with full client-side and server-side validation.
- **Automatic Status History Timeline**: Automatically logs the initial status on creation and records `{ previousStatus, newStatus, changedAt }` in MongoDB whenever status changes (without creating duplicate entries if status is unchanged), displayed in a chronological vertical timeline modal.
- **Combined Search, Filter & Sorting**:
  - Instant search by company name or job role.
  - Status filters (*All Applications*, *Applied*, *Assessment*, *Interview*, *Offer*, *Rejected*, *On Hold*).
  - Sorting by application date (*Newest First*, *Oldest First*) and normalized INR package (*Highest to Lowest*, *Lowest to Highest*), placing applications without a specified package at the end.
- **Export to CSV**: Exports **all** stored applications (regardless of active search/filter) into a properly escaped `jobtrack_applications.csv` file.
- **Safe Deletion**: Confirmation dialog before permanently removing an application and its embedded status history from MongoDB.

---

## Technology Stack

**Frontend**
- React.js (Vite)
- Tailwind CSS
- Axios
- Lucide React
- Recharts

**Backend**
- Node.js
- Express.js
- Mongoose

**Database**
- MongoDB

---

## Application Architecture

```text
JobTrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   ├── ApplicationModal.jsx
│   │   │   ├── ApplicationTable.jsx
│   │   │   ├── DeleteConfirmModal.jsx
│   │   │   ├── Filters.jsx
│   │   │   ├── HistoryModal.jsx
│   │   │   ├── Navbar.jsx
│   │   │   ├── SearchBar.jsx
│   │   │   └── StatsCards.jsx
│   │   ├── services/
│   │   │   └── api.js
│   │   ├── utils/
│   │   │   └── formatters.js
│   │   ├── App.jsx
│   │   ├── main.jsx
│   │   └── index.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── server/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   └── applicationController.js
│   ├── middleware/
│   │   └── errorMiddleware.js
│   ├── models/
│   │   └── Application.js
│   ├── routes/
│   │   └── applicationRoutes.js
│   ├── tests/
│   │   └── api.test.js
│   ├── server.js
│   └── package.json
├── .env.example
├── .gitignore
└── README.md
```

---

## MongoDB Schema Overview

Each document in the `applications` collection follows this Mongoose schema (`server/models/Application.js`):

```javascript
{
  companyName: String,       // Required, max 120 chars
  jobRole: String,           // Required, max 120 chars
  package: Number,           // Non-negative INR amount, or null when "Not specified"
  packageType: String,       // 'Annual (LPA)' | 'Monthly' | 'One-time' | 'Not specified'
  appliedDate: Date,         // Required
  jobLink: String,           // Optional valid http/https URL
  status: String,            // 'Applied' | 'Assessment' | 'Interview' | 'Offer' | 'Rejected' | 'On Hold'
  notes: String,             // Optional, max 2000 chars
  statusHistory: [
    {
      previousStatus: String, // null for initial creation
      newStatus: String,      // Target status
      changedAt: Date         // Timestamp of change
    }
  ],
  createdAt: Date,           // Managed by Mongoose timestamps
  updatedAt: Date            // Managed by Mongoose timestamps
}
```

---

## API Endpoint Documentation

Base URL: `http://localhost:5000/api`

| Method | Endpoint | Purpose | Status Codes |
|---|---|---|---|
| `GET` | `/health` | Check server & MongoDB connection state | `200` |
| `POST` | `/applications` | Create a new application and initialize `statusHistory` | `201`, `400` |
| `GET` | `/applications` | List applications (supports optional `search`, `status`, `sortBy`, `order` query params) | `200`, `400` |
| `GET` | `/applications/stats` | Get dynamic counts by status from MongoDB | `200` |
| `GET` | `/applications/:id` | Fetch a single application by ID | `200`, `400`, `404` |
| `PUT` | `/applications/:id` | Update application details and append `statusHistory` if status changed | `200`, `400`, `404` |
| `DELETE` | `/applications/:id` | Delete an application and its embedded `statusHistory` | `200`, `400`, `404` |

### Example `POST /api/applications` Request Body

```json
{
  "companyName": "Google",
  "jobRole": "Software Engineer Intern",
  "package": 12,
  "packageType": "Annual (LPA)",
  "appliedDate": "2026-12-10",
  "jobLink": "https://careers.google.com/jobs/123",
  "status": "Applied",
  "notes": "Applied via careers portal"
}
```

---

## Installation Instructions

### Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB**: Either a local MongoDB Community Server running on `mongodb://127.0.0.1:27017` or a [MongoDB Atlas](https://www.mongodb.com/atlas) cluster URI.

### 1. Install Backend Dependencies

```bash
cd JobTrack/server
npm install
```

### 2. Install Frontend Dependencies

```bash
cd JobTrack/client
npm install
```

---

## Environment Configuration

1. Copy `.env.example` into `JobTrack/server/.env` (or `JobTrack/.env`):

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
```

2. Replace `your_mongodb_connection_string` with your local MongoDB URI (e.g., `mongodb://127.0.0.1:27017/jobtrack`) or your MongoDB Atlas connection string.
3. Never commit `.env` files (already excluded via `.gitignore`).

---

## Running the Application

Start the backend server (from `JobTrack/server`):

```bash
npm run dev
# or for production:
npm start
```

Start the frontend development server (from `JobTrack/client` in a separate terminal):

```bash
npm run dev
```

Open `http://localhost:5173` in your browser. Vite proxies `/api/*` requests to `http://localhost:5000`.

---

## Deploying to GitHub Pages (Deploy from a Branch)

GitHub Pages hosts **static frontend files only** (`client/dist`), so the Express backend (`server/`) must be hosted separately (for example on Render, Railway, or Fly.io) and connected to MongoDB Atlas.

1. **Deploy the backend (`JobTrack/server`)** with `MONGO_URI` (and optionally `CLIENT_ORIGIN=https://<your-username>.github.io`) configured in your host's environment variables.
2. **Set the backend API URL for the frontend build** in `JobTrack/client/.env`:
   ```env
   VITE_API_URL=https://<your-backend-host>/api
   ```
3. **Build and publish the `gh-pages` branch** (from `JobTrack/client`):
   ```bash
   npm run deploy
   ```
   This builds `client/dist` with relative asset paths (`base: './'`) and pushes the compiled static bundle to the `gh-pages` branch.
4. **Enable GitHub Pages from the branch**:
   - Open your GitHub repository -> **Settings** -> **Pages** -> **Build and deployment** -> **Source** -> select **Deploy from a branch**.
   - Under **Branch**, choose **`gh-pages`** and **`/ (root)`**, then click **Save**.

---

## Screenshots
Application screenshots demonstrating the JobTrack interface and its features are available in the Screenshots folder.

Please refer to this folder for the dashboard, add application and status info views.

---

## Testing Instructions

### Automated API & Database Integration Tests

Run the backend test suite (uses `mongodb-memory-server` to test against a real in-memory MongoDB engine without touching your local database):

```bash
cd JobTrack/server
npm test
```

### Frontend Production Build Check

```bash
cd JobTrack/client
npm run build
```

### Manual End-to-End Verification Checklist

1. Add a new application and confirm it appears in the table and increments Total Applications.
2. Edit company/role/package without changing status and verify no duplicate history entry is added.
3. Change an application's status (e.g., `Applied` -> `Assessment` -> `Interview` -> `Offer`) and inspect **History** to verify chronological entries.
4. Refresh the page and confirm all records, statistics, and history persist in MongoDB.
5. Test searching by company name and job role alongside status filters and date/package sorting.
6. Verify applications with `Not specified` package remain at the end for both package sort directions.
7. Click **Export CSV** while a filter is active and verify `jobtrack_applications.csv` includes all applications.
8. Delete an application via the confirmation modal and verify stats update immediately.

---

## Known Limitations

- Single-user MVP without authentication or multi-user data isolation.
- Package sorting normalizes `Annual (LPA)` (`* 100,000`), `Monthly` (`* 12`), and `One-time` (`* 1`) into INR values for cross-type comparison; custom currencies beyond INR are not included in this version.
- Pagination is not implemented; all applications load into the dashboard table directly, which is ideal for personal job searches (hundreds of records) rather than tens of thousands of rows.

---

## Code0 AI-Assisted Development Log

Code0 was used to assist with development and debugging tasks during the development of JobTrack.

### 1. Project Structure
- **Code0 helped:** Review the frontend and backend structure.
- **Verified:** Checked the files and understood how the components and APIs interact.

### 2. Backend API
- **Code0 helped:** Review API routes, validation, and error handling.
- **Verified:** Tested the create, update, fetch, and delete operations.

### 3. MongoDB and Status History
- **Code0 helped:** Review the database schema and status history logic.
- **Verified:** Checked database records after changing application statuses.

### 4. Frontend Testing
- **Code0 helped:** Review search, filters, sorting, and dashboard functionality.
- **Verified:** Tested these features with different application records.

All suggestions from Code0 were reviewed before use, and the final functionality was tested independently.

Identify architectural issues and suggest improvements without changing existing code.
