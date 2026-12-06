
# StudyTwin 🎓

### AI-Powered Personalized Learning Platform

StudyTwin is an AI-powered personalized learning platform designed to make learning smarter, more organized, and more effective. It aims to provide students with an intelligent learning environment through personalized study assistance, subject management, digital notes, interactive quizzes, task planning, and performance tracking.

## 🚀 Key Features

- **User Authentication:** Secure student registration and login.
- **AI Learning Assistant:** AI-powered academic assistance.
- **Learning Dashboard:** Manage and monitor learning activities.
- **Subject Management:** Organize subjects and learning progress.
- **Digital Notes:** Create and manage study notes.
- **Interactive Quizzes:** Practice and evaluate knowledge.
- **Task Planner:** Organize academic tasks and deadlines.
- **Performance Analytics:** Track learning progress and performance.

## 🛠️ Technology Stack

### Frontend
- React.js
- Vite
- JavaScript
- CSS3

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)
- bcrypt

### AI Integration
- Google Gemini API

## 📁 Project Structure

```text
StudyTwin/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   └── server.js
│   └── package.json
│
├── frontend/
│   ├── public/
│   ├── src/
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/yachanasingh0528-boop/StudyTwin.git
cd StudyTwin
```

### 2. Setup Backend

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5001
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
GEMINI_API_KEY=your_gemini_api_key
```

Start backend:

```bash
npm run dev
```

### 3. Setup Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open in browser:

http://localhost:5173

## 🔐 Environment Variables

Never upload your `.env` files, database credentials, API keys, or JWT secrets to GitHub.

Use your own credentials in local environment files.

## 🎯 Project Objective

The main objective of StudyTwin is to create a personalized and intelligent learning ecosystem that helps students improve their academic productivity, organize study activities, and make learning more engaging and accessible.

## 🔮 Future Scope

- Advanced AI-powered personalized learning recommendations.
- Adaptive learning based on student performance.
- Android application integration.
- Enhanced learning analytics.
- Personalized study plans.

## 👩‍💻 Development Status

StudyTwin is currently under development as a full-stack learning platform, with web application development being prioritized before Android application integration.

---

**StudyTwin – Learn Smarter, Grow Better!**
