# PrepTrack – Placement Preparation Tracker

PrepTrack is a full-stack web application designed to help students organize their placement preparation and job activities in one place.

It provides tools to track coding practice, monitor daily goals, revise previously solved problems, analyze performance, prepare for mock tests, and manage job applications.

## Features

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

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React.js, JavaScript, HTML, CSS |
| Backend | Node.js, Express.js |
| Database | MongoDB |
| Authentication | JWT, bcrypt |
| API Communication | Axios |
| Icons | Lucide React |
| Development Tools | Visual Studio Code, Postman, Git |

## Project Structure

```text
PrepTrack1/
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
└── README.md
```

*The structure above is an overview; adjust folder names to match the actual project.*

## Installation and Setup

### Prerequisites
- Node.js and npm
- MongoDB or MongoDB Atlas account
- Visual Studio Code

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd PrepTrack1
```

### 2. Backend Setup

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

Start the backend server:

```bash
npm start
```

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm start
```

The React application will run at:

```text
http://localhost:3000
```

The backend API will run at:

```text
http://localhost:5000
```

*Use the actual backend start script configured in your `package.json`.*

## Application Workflow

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

- Passwords are hashed before storage.
- JWT authentication protects private API routes.
- User-specific records are associated with authenticated accounts.
- Environment variables are used for sensitive configuration.

## Future Enhancements

- Advanced placement analytics.
- More personalized preparation recommendations.
- Additional achievement milestones.
- Improved notification and reminder functionality.

## Author

**Bharathi S.**

