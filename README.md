# Mental Health Tracking Application

A MERN stack application for tracking mental health and providing AI-powered support conversations.

## Features

- User authentication (register/login)
- Daily mood tracking (happy/sad/normal)
- AI-powered chat support for users feeling sad
- Automatic email notifications to parents/guardians
  - When user feels sad 3+ times in a week
  - When concerning words are detected in chat
- Visual mood history tracking (similar to GitHub/LeetCode contribution graph)

## Tech Stack

- **Frontend**: React, TailwindCSS, React Router
- **Backend**: Node.js, Express.js
- **Database**: MongoDB
- **AI**: Google Gemini AI
- **Authentication**: JWT
- **Email**: Nodemailer

## Setup Instructions

### Prerequisites

- Node.js
- MongoDB
- Google AI API Key
- Gmail account (for sending notifications)

### Environment Variables

Create `.env` file in the server directory with the following variables:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
GOOGLE_AI_KEY=your_google_ai_api_key
EMAIL_USER=your_gmail_address
EMAIL_PASS=your_gmail_app_password
```

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   # Install server dependencies
   cd server
   npm install

   # Install client dependencies
   cd ../client
   npm install
   ```

3. Start the development servers:
   ```bash
   # Start backend server
   cd server
   npm run dev

   # Start frontend server in a new terminal
   cd client
   npm run dev
   ```

4. Access the application at `http://localhost:5173`

## Usage

1. Register an account with your email and parent's email
2. Log in to your account
3. Track your daily mood by selecting an emotion
4. If feeling sad, engage with the AI chat support
5. View your mood history in the calendar view

## Security Features

- Password hashing
- JWT authentication
- Protected routes
- Secure email notifications