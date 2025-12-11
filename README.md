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

## Grading Rubric Mapping

### 1. Rubric Submission (5 points)
- This README documents how each rubric item is satisfied

### 2. Frameworks and Technologies (30 points)

#### Frontend Framework — Angular (10 points)
- **Location**: `client/` directory
- **Implementation**: 
  - Full Angular SPA with routing (`client/src/app/app-routing.module.ts`)
  - Components (`client/src/app/` with feature modules)
  - Services (`client/src/app/core/services/`)
  - Guards (`client/src/app/core/guards/auth.guard.ts`)

#### Backend — Express with Node.js (10 points)
- **Location**: `server/` directory
- **Implementation**:
  - Express REST API (`server/src/routes/`)
  - Auth endpoints (`server/src/routes/auth.routes.ts`)
  - Posts endpoints (`server/src/routes/post.routes.ts`)
  - Chat endpoints (`server/src/routes/chat.routes.ts`)

#### Database — AWS DynamoDB (10 points)
- **Location**: `server/src/repositories/` and `server/src/config/dynamo.ts`
- **Implementation**:
  - DynamoDB tables: `MindMemosUsers`, `MindMemosPosts`, `MindMemosChatRooms`, `MindMemosMessages`
  - Repository functions using AWS SDK v3 (`@aws-sdk/client-dynamodb`, `@aws-sdk/lib-dynamodb`)
  - DynamoDB client configuration (`server/src/config/dynamo.ts`)

### 3. Functionality (35 points)

#### a. User Authentication (10 points)
- **Backend**: `server/src/routes/auth.routes.ts`, `server/src/controllers/auth.controller.ts`, `server/src/repositories/userRepo.ts`
- **Frontend**: `client/src/app/auth/`, `client/src/app/core/services/auth.service.ts`
- **Features**:
  - Login with form validation (5 points)
  - Logout with session management (5 points)
  - Password hashing with bcrypt
  - JWT-based authentication
  - Auth guard for protected routes
  - User data stored in DynamoDB `MindMemosUsers` table

#### b. Posting (CRUD & Visibility) (10 points)
- **Backend**: `server/src/routes/post.routes.ts`, `server/src/controllers/post.controller.ts`, `server/src/repositories/postRepo.ts`
- **Frontend**: `client/src/app/posts/`
- **Features**:
  - Create, Read, Update, Delete posts
  - Public feed visible to all authenticated users
  - Post includes: author, timestamp, tags, content, upvote count
  - Posts stored in DynamoDB `MindMemosPosts` table

#### c. Chat Room (5 points)
- **Backend**: `server/src/socket/chatSocket.ts`, `server/src/repositories/chatRepo.ts`, `server/src/repositories/messageRepo.ts`, Socket.IO integration
- **Frontend**: `client/src/app/chat/`
- **Features**:
  - Real-time topic-based chat rooms
  - Join room, message history, real-time messaging
  - Room list display
  - Chat rooms and messages stored in DynamoDB `MindMemosChatRooms` and `MindMemosMessages` tables

#### d. Search & Discovery (5 points)
- **Backend**: `GET /api/posts/search?q=...` endpoint
- **Frontend**: `client/src/app/posts/search/`
- **Features**:
  - Keyword and tag search
  - Search results page

#### e. Community Impact — Upvotes/Tokens (5 points)
- **Backend**: `POST /api/posts/:id/upvote` endpoint
- **Frontend**: Upvote button in post components
- **Features**:
  - Upvote posts (once per user per post)
  - Token system for post authors
  - Display tokens/upvotes per post

### 4. Creative Portion (20 points)
- **Feature**: Guided Journaling Prompts
- **Location**: `client/src/app/creative/guided-journaling/`
- **Implementation**:
  - Pre-defined journaling templates (panic attack log, mood check-in, etc.)
  - Form-based guided entries
  - Integration with posts feed

### 5. Best Practices (5 points)
- Code quality: ESLint, Prettier configuration
- Clean service and component architecture
- HTML validation: Templates pass validation
- **Location**: Configuration files in root and respective directories

### 6. Styling (5 points)
- **Responsive Design**: Mobile and desktop viewports
- **Angular Animations**: Route transitions (`client/src/app/app.component.ts`)
- **Motion One**: Button interactions, list animations
- **Location**: `client/src/styles/`, component styles

## Development

### Running the Application
- Backend: `cd server && npm run dev` (runs on port 3000)
- Frontend: `cd client && ng serve` (runs on port 4200)

### Environment Variables

Create `server/.env` with:
```
PORT=3000
AWS_REGION=us-east-1
JWT_SECRET=your_secret_key_here
FRONTEND_URL=http://localhost:4200
DYNAMODB_ENDPOINT=http://localhost:8000  # Optional, for DynamoDB Local
```

For production, AWS credentials should be configured via IAM role or environment variables:
- `AWS_ACCESS_KEY_ID` (optional if using IAM role)
- `AWS_SECRET_ACCESS_KEY` (optional if using IAM role)

## Contributors

- Mehak Sharma (ID: 530436)

## License

This project is created for CSE330 Creative Project.



