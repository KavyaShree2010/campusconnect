# Events

## Definition
An event represents a campus activity created by a faculty coordinator.

## Required Fields
- id
- Title
- Description
- Date & Time
- Venue
- Department / Club
- Tags
- Image

## Lifecycle
- Published
- Completed

## Rules
- Only faculty can create events
- Students can only view published events
- Events must have a valid future date when created

## Navigation Flow
- Events are displayed as cards in the student dashboard
- Clicking an event card must navigate to `/events/[id]`
- Each event must have a dedicated detail page

## Event Detail Page
Must include:
- Title
- Description
- Date & Time
- Venue
- Tags
- Register button