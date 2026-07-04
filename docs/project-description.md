Develop a web application that allows users to calculate the journey time between 2 places based on various settings, using the Google Directions API. The application must query the API for every time slot between the start and end times, using the specified time interval.

# Form

## Search

The search form must include a **Departure** and **Destination** field, with the departure field on top of the destination field. These fields must be drop-down selectors where users can enter values freely. These fields must and have a clear button that does not appear when empty. Swapping the Departure and Destination values must be possible using a button. It must be possible to save places with a label in order to have saved places suggested in the drop-down selectors.

## Settings

The application must have several search settings:

- Toggle button: Arrive at / Depart at
- Start time
- End time

It must be possible to save pairs of start and end times with a label. The **Morning** (6:00 - 10:00) and **Evening** (15:00 - 19:00) time pairs must be available by default.

### Advanced settings

The settings must have an “Advanced settings” sub-section that is hidden by default. This section display must be togglable using a button. When this section is hidden, a brief written summary of the selected settings in this section must appear.

- I**nterval** (minutes)**:** 15 (default)
- **Target traffic model:** Optimistic / Best guess / Pessimistic (default)
    - **Selected traffic model duration:** Shortest / Longest (default)
- **Alternative routes:** Enabled (default) / Disabled
    - **Selected alternative route duration:** Shortest (default) / Longest

When the **Alternative routes** setting is enabled, the application must select the route that matches the **Selected alternative route duration** and **Target traffic model** settings. The **Target traffic model** and **Alternative routes** settings, and their sub-settings are meant so if the **Longest pessimistic traffic model duration** and **Shortest alternative route duration** settings combo is set. This guarantees that, while you take the optimal route, the selected duration is the maximum time you’ll need to travel in the specified time window if the traffic is at its densest according to the Google Directions API.

# Results

## Selected value

The selected value based on the settings must be highlighted. Clicking on it must copy the value to clipboard.

## Table

All results must appear in a table. The columns must be able to be filtered using a button. By default, . The table must be scrollable in order to avoid vertically enlarging the page and having a scrollbar for the application. The duration sub-columns must be able to be wrapped into a single column using a toggle button. While wrapped, this column must display the targeted traffic model duration value, and therefore, renaming the column in this format: “<Target traffic model> duration”. When the **Alternative routes** setting is enabled, only the selected routes (depending on the **Selected alternative route duration** setting) must appear in the table. Each row must group together the other alternative routes that were not selected. These groups must be able to be unwrapped using a toggle button. All results must have a link of the route to Google Maps. The link must open by clicking on the summary value in the table.

- Departure time / Arrival time
- Summary
- Durations
    - Optimistic
    - Best guess
    - Pessimistic

# Saved presets

Every form’s input must be savable with a label into presets using a button. Having the Departure or the Destination field empty must not trigger an error for saving a preset. If a saved value (place or time pair for example) is used when saving a preset, the preset must not save the plain value, but something like an ID of the saved value. So if a saved value is edited afterward, the preset will restore the new saved value and not the one before it has been edited.

# Requirements

The application’s interface must be modern and adhere to UX / UI design principles.

## Technical requirements

The application must run on Docker.

- **Frontend:** Vue.js, Tailwind CSS and an UI components library.
- **Backend:**
- **Database:**