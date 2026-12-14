# PrepTrack – Placement Preparation Tracker

PrepTrack is a full-stack MERN web application designed to help students organize their placement preparation and job application activities in one place.

It provides tools to track coding practice, monitor daily goals, revise previously solved problems, analyze performance, prepare for mock tests, and manage placement drives and off-campus job applications.

The main objective of PrepTrack is to provide a centralized platform that helps students monitor their preparation progress and manage their placement journey efficiently.

---

## 1. Features and Functionality

### 1.1 User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Profile management.
- Change password and delete account.

### 1.2 Dashboard
- Overview of placement preparation progress.
- Daily coding goal tracker.
- Daily solving streak tracker.
- Total solved problems.
- Difficulty-wise and status-wise statistics.
- Topic-wise progress analysis.
- Weak-topic suggestions.

### 1.3 Coding Problem Management
- Add, view, edit, and delete coding problems.
- Track problem title, platform, link, topic, difficulty, status, and notes.
- Filter and organize coding problems.
- Export problem records as CSV.

### 1.4 Smart Revision System
- Identify problems due for revision.
- Review previously solved problems.
- Track revision history.
- Manage revision reminders.

### 1.5 Milestones and Badges
- First 50 Problems achievement.
- 7-Day Streak achievement.
- First Mock Above 80% achievement.
- Progress indicators for each milestone.
- Earned badge tracking.

### 1.6 Mock Test Management
- Record mock test details.
- Track test scores and performance.
- View mock test history.
- Edit and delete test records.
- Analyze mock test performance.

### 1.7 Company Drive Management
- Track company placement drives.
- Manage application and drive details.
- Monitor deadlines.
- Display deadline status.
- Maintain interview round notes.

### 1.8 Off-campus Job Application Tracker
- Record off-campus job applications.
- Track company and job role details.
- Update application status.
- Manage application records.
- Monitor job application progress.

### 1.9 Profile Management
- Update profile information.
- Change account password.
- Delete account.

---

## 2. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Icons | Lucide React |
| Development Tools | Visual Studio Code, Postman, Git, Code0 |

---

## 3. Application Architecture

PrepTrack follows a three-layer client-server architecture using the MERN stack.

- **Presentation Layer:** React.js provides the user interface and application features.
- **Application Layer:** Node.js and Express.js handle API requests, business logic, authentication, and validation.
- **Data Layer:** MongoDB stores user accounts, coding problems, revision records, mock tests, company drives, and job applications.

Axios is used for communication between the frontend and backend. Mongoose handles database operations.

### Architecture Diagram

![Login Page](Screenshots/Architecture.png)

---

## 4. Project Structure

```text
PrepTrack/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── test/
│   ├── utils/
│   ├── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── styles/
│   │   ├── services/
│   │   ├── App.js
│   │   └── index.js
│   └── package.json
│
├── Screenshots/
│   ├── Analytics1.png
│   ├── Analytics2.png
│   ├── Dashboard1.png
│   ├── Dashboard2.png
│   ├── Dashboard3.png
│   ├── Dashboard4.png
│   ├── Drive.png
│   ├── Login.png
│   ├── Mock1.png
│   ├── Mock2.png
│   ├── Problem.png
│   ├── Registration.png
│   └── Revision.png
│
├── .gitignore
└── README.md
```

---

## 5. Installation and Setup

### Prerequisites

- Node.js and npm.
- MongoDB or MongoDB Atlas account.
- Visual Studio Code.
- Git.

### Step 1: Clone the Repository

```bash
git clone https://github.com/Bharathi200420/PrepTrack.git
cd PrepTrack
```

### Step 2: Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=generate_a_random_secret_at_least_32_characters_long
FRONTEND_URL=http://localhost:3000
```

Start the backend server using the script configured in `backend/package.json`:

```bash
npm start
```

### Step 3: Frontend Setup

Open another terminal in the project folder:

```bash
cd frontend
npm install
npm start
```

For a non-local backend, create `frontend/.env` and set:

```env
REACT_APP_API_URL=https://your-api-host.example/api
```

### Application URLs

**Frontend:**
```text
http://localhost:3000
```

**Backend:**
```text
http://localhost:5000
```

### Tests

Run the frontend production build and tests from the project root:

```bash
cd frontend
npm run build
npm test -- --watchAll=false
```

Run backend API and security utility tests:

```bash
cd backend
npm test
```

For deployments, set `REACT_APP_API_URL` in the frontend environment and set
`FRONTEND_URL` to the allowed frontend origin(s) in the backend environment.
Production session cookies require HTTPS.

---

## 6. Screenshots and Demonstration

The following screenshots showcase the user interface and major functionalities of PrepTrack.

### 6.1 User Authentication

**Login Page**

![Login Page](Screenshots/Login.png)

**Registration Page**

![Registration Page](Screenshots/Registration.png)

### 6.2 Dashboard

The dashboard provides an overview of placement preparation, coding progress, daily goals, streaks, and achievements.

![Dashboard Overview](Screenshots/Dashboard1.png)

![Dashboard Statistics](Screenshots/Dashboard2.png)

![Dashboard Progress](Screenshots/Dashboard3.png)

![Dashboard Achievements](Screenshots/Dashboard4.png)

### 6.3 Coding Problem Management

Manage coding problems, track solving status, and organize preparation activities.

![Coding Problems](Screenshots/Problem.png)

### 6.4 Smart Revision System

Review previously solved problems and manage revision activities.

![Revision Tracker](Screenshots/Revision.png)

### 6.5 Mock Test Management

Record mock test performance and monitor test history.

![Mock Test Management](Screenshots/Mock1.png)

![Mock Test History](Screenshots/Mock2.png)

### 6.6 Company Drive Management

Manage placement drives, application details, and interview preparation.

![Company Drives](Screenshots/Drive.png)

### 6.7 Analytics and Performance Tracking

Analyze coding performance and monitor overall placement preparation progress.

![Analytics Overview](Screenshots/Analytics1.png)

![Analytics Details](Screenshots/Analytics2.png)

---

## 7. AI Development Experience – Code0

Code0 was used during the development of PrepTrack to assist with understanding the project structure, reviewing the existing implementation, and identifying potential improvements.

It supported development activities involving project analysis, bug identification, security review, UI/UX evaluation, and performance optimization.

The suggestions provided by Code0 were evaluated against the existing codebase. I reviewed the proposed changes, checked their impact on existing functionality, and independently verified the relevant implementations before accepting changes.

Code0 served as a development assistant, while the final implementation decisions, testing, and validation were carried out as part of the development process.

---

## 8. Code0 – AI-Assisted Development Activities

The following prompts were used to get AI assistance while reviewing and improving the PrepTrack application.

### 8.1 Security and Reliability Improvements
- Used Code0 to identify and address security, authentication, validation, database, frontend reliability, and testing issues.
- Reviewed the proposed implementation plan.
- Independently verified code changes and tested existing functionality.

### 8.2 Complete Bug Audit

**Prompt:** Perform a complete bug audit of the PrepTrack application and identify root causes and possible fixes.

**Areas covered:**
- React rendering errors.
- API failures and state management.
- Authentication problems.
- Date and time calculations.
- Revision scheduling.
- Goal tracking and analytics.

### 8.3 Analytics Navigation Flickering Fix

**Prompt:** Investigate and fix the screen blinking issue when navigating from the Analytics page to other pages.

**Areas covered:**
- React Router navigation.
- Unnecessary component re-renders and remounting.
- Authentication checks and loading states.
- API requests during navigation.
- Shared layout components such as sidebar and navbar.
- Smooth navigation between application pages.

**Outcome:** Improved navigation stability while preserving existing application features and the purple-only UI theme.

### 8.4 UI/UX Review

**Prompt:** Review the complete PrepTrack frontend as a professional UI/UX designer and recommend improvements for a modern SaaS application.

**Areas covered:**
- Dashboard and sidebar navigation.
- Coding problems and goal tracker.
- Revision tracker and analytics.
- Profile page, forms, and buttons.
- Loading and empty states.
- Mobile responsiveness.

**Design constraint:** Maintain the existing purple-only color theme without introducing other accent colors.

### 8.5 Performance Optimization

**Prompt:** Analyze PrepTrack performance and identify bottlenecks without changing existing functionality.

**Areas covered:**
- React component rendering.
- Unnecessary API requests.
- Backend response times.
- MongoDB query optimization.
- Pagination and caching opportunities.
- Large component structures.

---

## 9. Application Workflow

1. Register a new account or log in.
2. Set a daily coding goal.
3. Add coding problems from different platforms.
4. Update problem-solving status.
5. Track daily solving streaks.
6. Review problems using revision reminders.
7. Take mock tests and record scores.
8. Monitor milestones and achievements.
9. Manage company placement drives.
10. Track off-campus job applications.
11. Analyze preparation progress through the dashboard.

---

## 10. Security

- Passwords are hashed before storage using bcrypt.
- Private API routes use short-lived JWTs in HttpOnly session cookies.
- Passwords must contain at least 12 characters and fit within bcrypt's 72-byte input limit.
- Login requests are rate limited, and logout/password changes invalidate existing sessions.
- CORS is restricted to the configured frontend origin(s); production cookies require HTTPS.
- User-specific records are associated with authenticated accounts.
- Environment variables are used for sensitive configuration.

---

## 11. Future Enhancements

- Advanced placement analytics.
- More personalized preparation recommendations.
- Additional achievement milestones.
- Improved notification and reminder functionality.

---

## Author

**Bharathi S**

GitHub: [Bharathi200420](https://github.com/Bharathi200420)

Project Repository: [PrepTrack](https://github.com/Bharathi200420/PrepTrack)