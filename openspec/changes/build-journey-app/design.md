## Context

The Journey Travel Time Analyzer requires a robust full-stack architecture to handle user inputs, process multiple external API requests, and display the resulting data seamlessly. We need a frontend to capture and present data efficiently, and a backend to manage API key secrecy, batch Google Directions API requests, and handle local storage of user presets securely.

## Goals / Non-Goals

**Goals:**
- Provide a responsive and intuitive user interface for journey analysis.
- Offload intensive API request batching to the backend to avoid frontend rate-limits.
- Persist presets with referential integrity (e.g. updating a saved location updates all linked presets).
- Containerize the solution for easy local deployment via Docker.

**Non-Goals:**
- Production deployment infrastructure (Kubernetes, AWS, etc.). This is targeted for local Docker use.
- Real-time live traffic updates pushed via WebSockets (it relies on discrete user queries).

## Decisions

- **Frontend Framework**: Vue.js with Shadcn-Vue and Tailwind CSS. Rationale: Vue offers excellent reactivity for complex form states. Shadcn-Vue provides unstyled, accessible components that integrate perfectly with Tailwind.
- **Backend Framework**: NestJS. Rationale: Strongly typed, scalable Node.js framework that perfectly complements Vue.js + TypeScript.
- **Database**: SQLite with Prisma. Rationale: Lightweight, file-based database ideal for local deployments without needing an external DB container. Prisma provides type-safe ORM capabilities.
- **Routing**: Google Directions API is chosen over alternatives due to its comprehensive historical and predictive traffic flow accuracy, which is paramount for the core features (Best Guess, Optimistic, Pessimistic durations).
- **Preset Referential Integrity**: Saved Locations and Custom Time Pairs are stored as distinct entities. Form presets store foreign keys to these entities, not hardcoded strings.

## Risks / Trade-offs

- [API Rate Limiting] → The backend will batch and throttle requests to the Google Directions API to avoid hitting per-second quota limits during wide interval searches.
- [Database Concurrency] → SQLite has limited write concurrency, but since this is designed primarily as a local or single-tenant application, it is acceptable.
