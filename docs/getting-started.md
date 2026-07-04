# Journey — Travel Time Analyzer

Journey is a web application that allows users to analyze travel times between multiple locations, configure dynamic presets, and save custom locations and time pairs. 

This project is organized into two main parts:
- **Frontend**: A Vue 3 application built with Vite and styled with Tailwind CSS.
- **Backend**: A NestJS server backed by a SQLite database using Prisma ORM.

## Requirements
- Node.js (v18 or higher recommended)
- npm (Node Package Manager)

## Quick Start Guide

You will need two terminal windows to run both the frontend and the backend simultaneously.

### 1. Starting the Backend Server

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
```

Install the dependencies:
```bash
npm install
```

Generate the Prisma client and push the schema to the SQLite database:
```bash
npx prisma generate
npx prisma db push
```

Start the development server:
```bash
npm run start:dev
```
The backend server will start and typically listens on `http://localhost:3000`. It runs in watch mode, so it will automatically reload if you make changes to the source code.

### 2. Starting the Frontend Application

Open a **new** terminal window and navigate to the `frontend` directory:

```bash
cd frontend
```

Install the dependencies:
```bash
npm install
```

Start the Vite development server:
```bash
npm run dev
```
The frontend application will start and typically listens on `http://localhost:5173`. Open this URL in your browser to access the Journey application.

## Technologies Used

### Frontend
- **Framework**: Vue 3 (Composition API)
- **Tooling**: Vite
- **Styling**: Tailwind CSS, Tailwind Merge, Class Variance Authority
- **Icons**: Lucide Vue
- **Components**: Reka UI (Headless UI components)

### Backend
- **Framework**: NestJS
- **Database**: SQLite
- **ORM**: Prisma
- **Validation**: class-validator, class-transformer
