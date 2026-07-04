## ADDED Requirements

### Requirement: Results Display
The system SHALL present analyzed time slots and route durations in a scrollable table.

#### Scenario: Wrapping duration columns
- **WHEN** the user toggles the duration columns to "wrap"
- **THEN** the Optimistic, Best guess, and Pessimistic sub-columns merge into a single column displaying only the target traffic model duration, and the header renames to match (e.g., "Pessimistic duration")

#### Scenario: Expanding unselected alternative routes
- **WHEN** alternative routes are enabled and the user clicks the expand toggle on a table row
- **THEN** unselected alternative routes for that time slot are revealed as secondary rows

### Requirement: External Maps Integration
The system SHALL allow users to view calculated routes in Google Maps.

#### Scenario: Navigating to Google Maps
- **WHEN** the user clicks on the summary value of a route in the results table
- **THEN** a new browser tab opens linking directly to the corresponding route on Google Maps
