## Why

The Journey Travel Time Analyzer is needed to help users analyze travel times between two points over a specified time window with granular intervals. By querying the Google Directions API for multiple slots under various traffic models, this tool allows users to optimize departure/arrival planning, compare alternative routes, and save presets for routine journeys. It addresses the lack of detailed, multi-slot travel time prediction tools available to commuters and logistics planners.

## What Changes

This change introduces a completely new containerized web application containing:
- A responsive Vue.js frontend powered by Tailwind CSS and Shadcn-Vue.
- A robust NestJS backend to handle API integrations and logic.
- An SQLite database managed with Prisma ORM for saving presets and preferences.
- Search form interface with advanced routing and interval selection logic.
- Results table view with travel time models (optimistic, best guess, pessimistic) and Google Maps hyperlinks.
- User preset management with referential integrity.
- Built-in multi-language (EN/FR) and dark mode theme switching.

## Capabilities

### New Capabilities
- `journey-search`: The search form interface, handling basic and advanced settings (intervals, traffic models, alternative routes).
- `journey-results`: The results presentation, including highlighted optimal values, scrollable duration tables, and Google Maps integration.
- `journey-presets`: Preset management for locations, custom time pairs, and full search form states with referential integrity.
- `journey-i18n-theming`: Core support for internationalization (EN/FR) and persistent Light/Dark mode switching.

### Modified Capabilities
- None

## Impact

- **New Repository/Application Base**: Establishes a new application architecture using Docker, Vue.js, NestJS, and SQLite.
- **External APIs**: Will heavily query the Google Directions API, requiring batched request handling and potential rate-limit management.
