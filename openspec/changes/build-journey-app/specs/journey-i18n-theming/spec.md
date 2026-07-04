## ADDED Requirements

### Requirement: Multi-language Support
The system SHALL support English (EN) and French (FR) languages, persisting the choice.

#### Scenario: Switching to French
- **WHEN** the user selects French (FR) from the language switcher
- **THEN** all interface text, clock formats (e.g., 24h), and units update dynamically to French equivalents
- **THEN** the selected locale is persisted on the client-side for future sessions

### Requirement: Dark Mode Theming
The system SHALL provide a dark mode toggle and persist the theme preference.

#### Scenario: Respecting system preference initially
- **WHEN** the user opens the application for the first time with their OS set to dark mode
- **THEN** the application automatically renders using the dark theme

#### Scenario: Toggling application theme
- **WHEN** the user clicks the theme toggle button
- **THEN** the interface switches immediately between light and dark modes, and the choice is persisted on the client-side
