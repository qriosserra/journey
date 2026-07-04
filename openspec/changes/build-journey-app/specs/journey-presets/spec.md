## ADDED Requirements

### Requirement: Form State Presets
The system SHALL allow users to save the current search form state as a named preset.

#### Scenario: Saving a partial form state
- **WHEN** the user clicks "Save Preset" while the Departure or Destination fields are empty
- **THEN** the system successfully saves the preset without requiring all fields to be populated

### Requirement: Relational Preset Integrity
The system SHALL maintain relational integrity between presets and saved entities (locations, time pairs).

#### Scenario: Updating a referenced saved location
- **WHEN** a user modifies the coordinates/address of a saved location (e.g. "Work")
- **THEN** any saved form preset referencing that location automatically utilizes the updated coordinates in future queries
