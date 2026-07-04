## ADDED Requirements

### Requirement: Location Inputs
The system SHALL provide input fields for Departure and Destination locations.

#### Scenario: Swapping departure and destination
- **WHEN** the user clicks the "Swap" button
- **THEN** the values of the Departure and Destination fields are exchanged

#### Scenario: Clearing an input field
- **WHEN** an input field has text and the user clicks the "Clear" (X) button
- **THEN** the field is emptied and the "Clear" button is hidden

### Requirement: Advanced Settings Configuration
The system SHALL allow users to configure advanced routing logic including intervals and traffic models.

#### Scenario: Summarizing hidden advanced settings
- **WHEN** the advanced settings section is collapsed
- **THEN** the system displays a brief summary of the selected advanced parameters (e.g. interval, traffic model, alternative route settings)

#### Scenario: Filtering alternative routes by traffic model
- **WHEN** Alternative Routes are enabled, and the user selects the "Longest pessimistic traffic model" and "Shortest alternative route"
- **THEN** the system calculates routes and selects the one with the shortest duration under pessimistic traffic conditions
