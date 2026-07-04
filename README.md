
# Journey - Travel Time Analyzer

![Journey Travel Time Analyzer](img/image.png)

**Journey** is a web-based application designed to help users analyze travel times between two points over a specified time window with granular intervals. By querying the Google Directions API for multiple slots, the tool provides a comprehensive outlook on trip durations under various traffic models (optimistic, best guess, pessimistic). It allows users to optimize departure and arrival planning, compare alternative routes, and save presets for routine journeys.

## ✨ Features

- **Granular Travel Time Analysis:** Calculate journey times for every time slot between a start and end time.
- **Traffic Models:** Evaluate route durations under optimistic, best guess, and pessimistic traffic conditions.
- **Alternative Routes:** Automatically select the best alternative route based on preferred duration and traffic model.
- **Custom Presets:** Save locations and time pairs (e.g., "Morning Commute").
- **Dynamic Table View:** View results in a scrollable, filterable table with direct links to Google Maps for each route.
- **Internationalization & Theming:** Support for English (EN) and French (FR), along with Light and Dark modes.

## 🛠 Tech Stack

- **Frontend:** Vue 3 (Composition API), Vite, Tailwind CSS, Shadcn-Vue, vue-i18n
- **Backend:** NestJS (TypeScript)
- **Database & ORM:** SQLite managed with Prisma ORM
- **Infrastructure:** Docker & Docker Compose

## 🚀 Quick Start

Ensure you have [Node.js](https://nodejs.org/) (v18+) and npm installed.

### 1. Environment Setup

Create a `.env` file in the root directory based on the `.env.example`:

```bash
cp .env.example .env
```

Add your Google Maps API key to the `.env` file.

### 2. Start the Backend

Open a terminal and navigate to the `backend` directory:

```bash
cd backend
npm install
npx prisma generate
npx prisma db push
npm run start:dev
```
The backend server will run on `http://localhost:3000`.

### 3. Start the Frontend

Open a **new** terminal window and navigate to the `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```
The application will be accessible at `http://localhost:5173`.

### 4. Running with Docker

Alternatively, you can run the entire stack using Docker Compose:

```bash
docker-compose up --build
```
The frontend will be available at `http://localhost:8080` and the backend at `http://localhost:3000`.

## 📚 Documentation

All comprehensive documentation for this project is stored in the `docs` directory. 
Please see the [Documentation Table of Contents](file:///c:/dev/journey/docs/TOC.md) to explore the product requirements, system architecture, and getting started guides in more depth.
