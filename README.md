# MindMemos

**Peer-Support Mental Health Journaling App**

## Project Overview

MindMemos is a peer-support mental health journaling application that enables users to:
- Write and share public journal entries about their experiences
- Read others' posts and learn from shared experiences
- Participate in topic-based chat rooms for real-time conversations
- Search for related posts and discussions
- Upvote helpful posts through a token system

**Important Disclaimer**: This app is for peer support only and is NOT a substitute for professional mental health care.

## Tech Stack

- **Frontend**: Angular (TypeScript), Angular Animations, Motion One
- **Backend**: Node.js with Express
- **Database**: **AWS DynamoDB** (using AWS SDK v3)
- **Real-Time Communication**: Socket.IO
- **Tooling**: npm, Git/GitHub

## Project Structure

```
mindmemos/
├── client/          # Angular application
├── server/          # Node.js + Express + DynamoDB backend
└── README.md        # This file
```

## Setup Instructions

### Prerequisites
- Node.js (v16 or higher)
- npm (v8 or higher)
- AWS Account with DynamoDB access (or DynamoDB Local for development)
- AWS credentials configured (via IAM role or environment variables)

### Backend Setup
1. Navigate to `server/` directory
2. Install dependencies: `npm install`
3. Copy `.env.example` to `.env` and configure:
   - `AWS_REGION` (e.g., `us-east-1`)
   - `JWT_SECRET` (for authentication)
   - `DYNAMODB_ENDPOINT` (optional, for DynamoDB Local: `http://localhost:8000`)
4. Ensure AWS credentials are configured (IAM role or `AWS_ACCESS_KEY_ID`/`AWS_SECRET_ACCESS_KEY`)
5. Start the server: `npm run dev`

### Frontend Setup
1. Navigate to `client/` directory
2. Install dependencies: `npm install`
3. Start the development server: `ng serve`
4. Open browser to `http://localhost:4200`


