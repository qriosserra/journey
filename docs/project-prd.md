# Product Requirements Document (PRD)

## Project: Journey Travel Time Analyzer

---

## 1. Document Control & Overview
* **Document Title:** Product Requirements Document (PRD) - Journey Travel Time Analyzer
* **Status:** Draft (Pending Technical Stack Finalization)
* **Author:** Antigravity (AI Assistant) & User
* **Date:** June 25, 2026

### 1.1 Project Purpose
The **Journey Travel Time Analyzer** is a web-based application designed to help users analyze travel times between two points over a specified time window with granular intervals. By querying the Google Directions API for multiple slots and under various traffic models (optimistic, best guess, pessimistic), the tool provides a comprehensive outlook on trip durations. It allows users to optimize departure/arrival planning, compare alternative routes, and save presets for routine journeys.

---

## 2. User Personas & Use Cases
* **Daily Commuter:** Wants to know the absolute best and worst-case travel times in the morning (6:00 - 10:00) and evening (15:00 - 19:00) windows to decide when to leave.
* **Logistics Planner / Driver:** Needs to evaluate alternative routes and determine which route offers the most reliable arrival time under pessimistic traffic conditions.
* **Frequent Traveler:** Wants to save standard destinations (e.g., "Home", "Office", "Airport") and reuse them in preset travel queries.

---

## 3. Functional Requirements

### 3.1 The Search Form
The form is the primary interface for inputting journey parameters and querying the system.

#### 3.1.1 Location Inputs (Departure & Destination)
* **Layout:** The **Departure** input field must be positioned vertically on top of the **Destination** input field.
* **Type:** Dropdown selectors where users can either select from saved/suggested places or enter free-text values.
* **Clear Action:** A "Clear" button (`X`) must appear inside/alongside each input field, but **only** when the field is not empty. Clicking it clears the field.
* **Swap Action:** A button must be provided to swap the values of the Departure and Destination fields.
* **Suggestions:** Saved places (associated with user-defined labels, e.g., "Home") must be suggested in the dropdown list when the user interacts with the selector.

#### 3.1.2 Basic Settings
* **Trip Timing Toggle:** A toggle button to choose between **"Depart at"** and **"Arrive at"**.
* **Start Time & End Time:** Inputs to define the analysis window (e.g., starting at 08:00 and ending at 10:00).
* **Default/Saved Time Pairs:**
  * The system must allow users to save pairs of start and end times with a custom label (e.g., "Lunch Shift" -> 11:30 to 13:30).
  * The following default time pairs must be built-in and available out-of-the-box:
    * **Morning:** 06:00 - 10:00
    * **Evening:** 15:00 - 19:00

#### 3.1.3 Advanced Settings Section
* **Visibility:** Hidden by default.
* **Toggle:** A button to collapse/expand the Advanced Settings section.
* **Collapsed Summary:** When the Advanced Settings section is hidden, a brief, readable summary of the selected advanced parameters must be displayed (e.g., *"15m interval, Pessimistic (longest), Alternatives: Enabled (shortest)"*).
* **Fields & Parameters:**
  1. **Interval (minutes):** A numeric input defining the granularity of the time-slot queries. Default is **15** minutes.
  2. **Target Traffic Model:** Dropdown selector with options:
     * *Optimistic*
     * *Best Guess*
     * *Pessimistic* (Default)
  3. **Selected Traffic Model Duration:** Dropdown selector with options:
     * *Shortest*
     * *Longest* (Default)
  4. **Alternative Routes Toggle:** Options to choose between **Enabled** (Default) or **Disabled**.
  5. **Selected Alternative Route Duration:** (Only relevant when alternative routes are enabled) Dropdown selector with options:
     * *Shortest* (Default)
     * *Longest*

#### 3.1.4 Advanced Routing Selection Logic
When **Alternative Routes** is set to **Enabled**, the system queries multiple potential routes from the Google Directions API.
* The application must programmatically filter and select the specific route that satisfies both the **Selected alternative route duration** and the **Target traffic model** / **Selected traffic model duration** constraints.
* *Example Scenario:* If the user selects the **Longest pessimistic traffic model duration** and the **Shortest alternative route duration**:
  * For each time slot, the Google Directions API returns multiple alternative routes.
  * For each route, the API provides durations under optimistic, best guess, and pessimistic traffic.
  * The application identifies the route that has the *shortest* duration under the *longest pessimistic* traffic model constraints.
  * This guarantees that the user takes the optimal route option, but the reported duration represents the absolute maximum time they will need if traffic is at its worst (densest) according to Google's data.

---

## 4. Results Display

### 4.1 Highlighted Selected Value
* The optimal travel time/slot calculated based on the settings must be highlighted prominently.
* Clicking on the highlighted value must copy the formatted travel duration to the user's clipboard.

### 4.2 Results Table
All analyzed slots and their corresponding route durations must be presented in a table.

* **Scrollable Container:** The table must be contained within a scrollable area. This prevents the table from expanding the parent page height indefinitely, keeping the entire application viewable without causing global page scrolling.
* **Column Filters:** Users must be able to filter which columns are displayed in the table via a filter menu/button.
* **Duration Columns Wrapping:**
  * By default, the table shows sub-columns for **Optimistic**, **Best guess**, and **Pessimistic** durations.
  * A toggle button must be provided to wrap/merge these sub-columns into a single column.
  * While wrapped, this column displays the targeted traffic model duration value only, and the column header must dynamically rename to **"<Target traffic model> duration"** (e.g., *"Pessimistic duration"*).
* **Alternative Routes Representation:**
  * When **Alternative Routes** is **Enabled**, only the selected routes (matching the **Selected alternative route duration** criteria) are shown as the main row entry.
  * All other unselected alternative routes for that time slot must be grouped together in the same row.
  * A toggle button on each row must allow the user to unwrap/expand these secondary routes to view their details.
* **Google Maps Linking:**
  * Every row must provide a direct hyperlink to the corresponding route on Google Maps.
  * This link must trigger when the user clicks on the route's **summary value** in the table, opening Google Maps in a new tab.

---

## 5. Preset & Customization Management

### 5.1 Form Presets
* Users can save the entire form state (all inputs and settings) as a named preset using a "Save Preset" button.
* **Validation Relaxations:** An empty **Departure** or **Destination** field must **not** block saving a preset (i.e. saving partial search setups is fully supported).

### 5.2 Relational Presets (Referential Integrity)
* When saving a preset that contains a saved location (e.g., a place labeled "Work") or a saved custom time pair (e.g., "My Commute"), the system must **not** store the plain text/coordinate values directly inside the preset.
* Instead, the preset must reference the **ID** of the saved place or time pair.
* **Dynamic Updates:** If a user edits a saved location (e.g., changes the address of "Work") or updates a saved time pair, any preset referencing that location or time pair must automatically load the updated coordinates/values.

### 5.3 Multi-Language Support (Internationalization)
* **Supported Languages:** The application must support **English (EN)** and **French (FR)**, with English serving as the default language.
* **Language Switcher:** A highly visible and accessible language selector (e.g., dropdown, flag selector, or toggle) must be present in the main navigation or header.
* **State Persistence:** The selected locale must be persisted on the client-side (e.g., via `localStorage` or cookie) to maintain the user's preference across browser sessions.
* **Date & Time Localization:** Clock formats (12h/24h) and units of measurement (e.g., "min", "h", or translation of "Optimistic/Pessimistic") must update dynamically based on the selected language.

---

## 6. Technical & System Requirements

### 6.1 Architectural Requirements
* The application must be containerized and run locally via **Docker**.
* The application must fetch routing data by making batch/successive requests to the **Google Directions API** for every discrete time slot in the user-specified range, respecting the chosen **Interval** setting.

### 6.2 Technical Stack
The application uses the following technology stack:

* **Containerization:** Docker (supporting both frontend and backend development/production containers)
* **Frontend:** Vue.js (using TypeScript), Tailwind CSS, **Shadcn-Vue** (Radix Vue based, styled with Tailwind CSS) for components, and **vue-i18n** for internationalization
* **Backend:** **NestJS** (TypeScript)
* **Database & ORM:** **SQLite** database managed with **Prisma ORM** (providing full type safety and automated migrations)

---

## 7. UX/UI & Design Principles
* **Modern Interface:** Sleek, premium look with responsive layouts, visual feedback for states, hover triggers, and transitions.
* **Dark Mode Support:**
  * The application must support both **Light** and **Dark** color themes.
  * A theme toggle button (e.g., Sun/Moon icon) must be easily accessible in the navigation bar/header.
  * The selected theme preference must be persisted on the client-side (e.g., via `localStorage`) to prevent screen flashing on subsequent page reloads.
  * The interface must dynamically respect system theme preferences if no user preference is saved.
* **Interactive Summary States:** Providing clear summaries for collapsed options to avoid interface clutter while preserving information density.
* **Granular Time Navigation:** Easy-to-use time ranges and toggle selectors.
