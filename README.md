# PrepTrack – Placement Preparation Tracker

## 1. Project Description

PrepTrack is a full-stack MERN web application designed to help students organize their placement preparation and job application activities in one place.

It provides tools to track coding practice, monitor daily goals, revise previously solved problems, analyze performance, prepare for mock tests, and manage placement drives and off-campus job applications.

The main objective of PrepTrack is to provide a centralized platform that helps students monitor their preparation progress and manage their placement journey efficiently.

## 2. Features and Functionality

### 1. User Authentication
- User registration and login.
- Secure password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Profile management.
- Change password and delete account.

### 2. Dashboard
- Overview of placement preparation progress.
- Daily coding goal tracker.
- Daily solving streak tracker.
- Total solved problems.
- Difficulty-wise and status-wise statistics.
- Topic-wise progress analysis.
- Weak-topic suggestions.

### 3. Coding Problem Management
- Add, view, edit, and delete coding problems.
- Track problem title, platform, link, topic, difficulty, status, and notes.
- Filter and organize coding problems.
- Export problem records as CSV.

### 4. Smart Revision System
- Identify problems due for revision.
- Review previously solved problems.
- Track revision history.
- Manage revision reminders.

### 5. Milestones and Badges
- First 50 Problems achievement.
- 7-Day Streak achievement.
- First Mock Above 80% achievement.
- Progress indicators for each milestone.
- Earned badge tracking.

### 6. Mock Test Management
- Record mock test details.
- Track test scores and performance.
- View mock test history.
- Edit and delete test records.
- Analyze mock test performance.

### 7. Company Drive Management
- Track company placement drives.
- Manage application and drive details.
- Monitor deadlines.
- Display deadline status.
- Maintain interview round notes.

### 8. Off-campus Job Application Tracker
- Record off-campus job applications.
- Track company and job role details.
- Update application status.
- Manage application records.
- Monitor job application progress.

### 9. Profile Management
- Update profile information.
- Change account password.
- Delete account.

## 3. Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Icons | Lucide React |
| Development Tools | Visual Studio Code, Postman, Git, Code0 |

## 4. Application Architecture

PrepTrack follows a three-layer client-server architecture using the MERN stack.

- **Presentation Layer:** React.js provides the user interface and application features.
- **Application Layer:** Node.js and Express.js handle API requests, business logic, authentication, and validation.
- **Data Layer:** MongoDB stores user accounts, coding problems, revision records, mock tests, company drives, and job applications.

Axios is used for communication between the frontend and backend. Mongoose handles database operations.

### Architecture Diagram

![PrepTrack Application Architecture](screenshots/Architecture.png)

## 5. Project Structure

PrepTrack/
│
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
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


## 6. Installation and Setup

### Prerequisites

- Node.js and npm
- MongoDB or MongoDB Atlas account
- Visual Studio Code
- Git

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
JWT_SECRET=your_secret_key
```

Start the backend server using the script configured in `backend/package.json`:

```bash
npm start
```

### Step 3: Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

### Application URLs

Frontend:

```text
http://localhost:3000
```

Backend:

```text
http://localhost:5000
```

## 7. Screenshots and Demonstration

The following screenshots showcase the user interface and major functionalities of PrepTrack.

### 7.1 User Authentication

**Login Page**

![Login Page](Screenshots/Login.png)

**Registration Page**

![Registration Page](Screenshots/Registration.png)

### 7.2 Dashboard

The dashboard provides an overview of placement preparation, coding progress, daily goals, streaks, and achievements.

![Dashboard Overview](Screenshots/Dashboard1.png)

![Dashboard Statistics](Screenshots/Dashboard2.png)

![Dashboard Progress](Screenshots/Dashboard3.png)

![Dashboard Achievements](Screenshots/Dashboard4.png)

### 7.3 Coding Problem Management

Manage coding problems, track solving status, and organize preparation activities.

![Coding Problems](Screenshots/Problem.png)

### 7.4 Smart Revision System

Review previously solved problems and manage revision activities.

![Revision Tracker](Screenshots/Revision.png)

### 7.5 Mock Test Management

Record mock test performance and monitor test history.

![Mock Test Management](Screenshots/Mock1.png)

![Mock Test History](Screenshots/Mock2.png)

### 7.6 Company Drive Management

Manage placement drives, application details, and interview preparation.

![Company Drives](Screenshots/Drive.png)

### 7.7 Analytics and Performance Tracking

Analyze coding performance and monitor overall placement preparation progress.

![Analytics Overview](Screenshots/Analytics1.png)

![Analytics Details](Screenshots/Analytics2.png)

## 8. AI Development Experience – Code0

## AI Development Experience – Code0

Code0 was used during the development of PrepTrack to assist with understanding the project structure, reviewing the existing implementation, and identifying potential improvements.

It supported development activities involving project analysis, bug identification, security review, UI/UX evaluation, and performance optimization.

The suggestions provided by Code0 were evaluated against the existing codebase. I reviewed the proposed changes, checked their impact on existing functionality, and independently verified the relevant implementations before accepting changes.

Code0 served as a development assistant, while the final implementation decisions, testing, and validation were carried out as part of the development process.

## 9. Code0 – AI-Assisted Development Activities

The following prompts were used to get AI assistance while reviewing and improving the PrepTrack application.

### 1. Complete Project Review
**Prompt:** Act as a senior full-stack developer and review the complete PrepTrack project, including the React frontend, Node.js and Express.js backend, and MongoDB database.

Areas covered:
- Project architecture and folder structure.
- Frontend and backend integration.
- API endpoints and functionality.
- Authentication and authorization.
- Database schemas and relationships.
- Error handling, code quality, and security vulnerabilities.

### 2. Complete Bug Audit
**Prompt:** Perform a complete bug audit of the PrepTrack application and identify root causes and possible fixes.

Areas covered:
- React rendering errors.
- API failures and state management.
- Authentication problems.
- Database errors.
- Date and time calculations.
- Revision scheduling.
- Goal tracking and analytics.
- Responsive design issues.

### 3. Security Audit
**Prompt:** Perform a security audit of the PrepTrack application and classify vulnerabilities according to severity.

Areas covered:
- JWT authentication and token handling.
- Password hashing.
- Protected routes and authorization.
- User data isolation.
- Input validation.
- MongoDB injection vulnerabilities.
- API security.
- Environment variable handling.
- Sensitive information exposure.

### 4. UI/UX Review
**Prompt:** Review the complete PrepTrack frontend as a professional UI/UX designer and recommend improvements for a modern SaaS application.

Areas covered:
- Dashboard and sidebar navigation.
- Coding problems and goal tracker.
- Revision tracker and analytics.
- Profile page, forms, and buttons.
- Loading and empty states.
- Mobile responsiveness.

**Design constraint:** Maintain the existing purple-only color theme without introducing other accent colors.

### 5. Performance Optimization
**Prompt:** Analyze PrepTrack performance and identify bottlenecks without changing existing functionality.

Areas covered:
- React component rendering.
- Unnecessary API requests.
- Backend response times.
- MongoDB query optimization.
- Pagination and caching opportunities.
- Large component structures.

## 10. Application Workflow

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

## Security

- Passwords are hashed before storage using bcrypt.
- JWT authentication protects private API routes.
- User-specific records are associated with authenticated accounts.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Advanced placement analytics.
- More personalized preparation recommendations.
- Additional achievement milestones.
- Improved notification and reminder functionality.

## Author

**Bharathi S**

GitHub: [Bharathi200420](https://github.com/Bharathi200420)