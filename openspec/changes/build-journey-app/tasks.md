## 1. Project Initialization & Setup

- [x] 1.1 Scaffold the NestJS backend application within the repository.
- [x] 1.2 Scaffold the Vue.js frontend application (with Tailwind CSS and Shadcn-Vue).
- [x] 1.3 Setup Prisma and initialize the SQLite database.
- [x] 1.4 Create the Dockerfile and docker-compose.yml for local containerized deployment.

## 2. Backend Implementation

- [x] 2.1 Implement Prisma models for Saved Locations and Custom Time Pairs.
- [x] 2.2 Create NestJS service for interacting with Google Directions API.
- [x] 2.3 Implement batching logic to handle interval-based route querying without hitting API rate limits.
- [x] 2.4 Create API endpoints for preset management (saving/retrieving presets with referential integrity).

## 3. Frontend Implementation - Core UI

- [x] 3.1 Setup vue-i18n for English (EN) and French (FR) languages.
- [x] 3.2 Implement Theme Switcher (Light/Dark mode) with local storage persistence.
- [x] 3.3 Build the basic layout (Navigation, Header, Main Content Container).

## 4. Frontend Implementation - Search Form

- [x] 4.1 Implement Departure and Destination inputs (with Swap and Clear functionalities).
- [x] 4.2 Implement Time and Interval selection fields (Start Time, End Time, Interval toggle).
- [x] 4.3 Build the collapsible Advanced Settings section.
- [x] 4.4 Integrate backend API to fetch and display Saved Locations and Custom Time Pairs in dropdowns.

## 5. Frontend Implementation - Results & Presets

- [x] 5.1 Implement the Results Table component (scrollable, with wrap toggle for duration columns).
- [x] 5.2 Build logic to highlight the optimal travel time slot.
- [x] 5.3 Implement expanding rows for unselected alternative routes.
- [x] 5.4 Implement "Save Preset" functionality handling partial forms and preserving referential integrity.
- [x] 5.5 Integrate Google Maps hyperlinks into the results table.
